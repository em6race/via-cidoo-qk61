// This is conceptually an extension of devicesSlice, but has been separated to remove circular module dependencies between deviceSlice and other slices that import from it

import {
  getDefinitionsFromStore,
  getSupportedIdsFromStore,
  syncStore,
} from '../utils/device-store';
import {getRecognisedDevices, getVendorProductId} from '../utils/hid-keyboards';
import {KeyboardAPI} from '../utils/keyboard-api';
import type {AppThunk} from './index';
import {
  reloadDefinitions,
  loadLayoutOptions,
  updateDefinitions,
  getDefinitions,
  loadStoredCustomDefinitions,
} from './definitionsSlice';
import {loadKeymapFromDevice, getSelectedRawLayers, saveKeymapSuccess, saveRawKeymapToDevice, setNumberOfLayers} from './keymapSlice';
import {updateLightingData} from './lightingSlice';
import {getExpressions, loadMacros, loadMacrosSuccess, saveMacros} from './macrosSlice';
import {getCustomCommands, getSelectedCustomMenuData, updateSelectedCustomMenuData, updateV3MenuData} from './menusSlice';
import {
  clearAllDevices,
  getConnectedDevices,
  getConnectedRealDevices,
  getForceAuthorize,
  getSelectedConnectedDevice,
  getSelectedDevicePath,
  getSupportedIds,
  selectDevice,
  markDeviceReady,
  setForceAuthorize,
  updateConnectedDevices,
  updateInvalidProtocolDevices,
  updateUnresolvedDefinitionDevices,
  updateSupportedIds,
} from './devicesSlice';
import {
  isOfflineDevicePath,
  loadOfflineDraft,
  OFFLINE_QK61_DEVICE,
  OFFLINE_QK61_DEVICE_PATH,
  rawLayersToStateLayers,
  saveOfflineDraft,
} from 'src/utils/offline-studio';
import {
  expressionToSequence,
  optimizedSequenceToRawSequence,
} from 'src/utils/macro-api/macro-api.common';
import type {
  AuthorizedDevice,
  AuthorizedDevices,
  ConnectedDevice,
  ConnectedDevices,
  Device,
  WebVIADevice,
} from 'src/types/types';
import {createRetry} from 'src/utils/retry';
import {extractDeviceInfo, logAppError} from './errorsSlice';
import {tryForgetDevice} from 'src/shims/node-hid';
import {isAuthorizedDeviceConnected} from 'src/utils/type-predicates';
import {loadFirmwareVersion, loadKeycodesVersion} from './firmwareSlice';
import {loadDefinitionName} from './definitionNameSlice';
import {KeycodesVersionProtocolError} from 'src/utils/keycodes-version';

const selectConnectedDeviceRetry = createRetry(8, 100);

export const activateOfflineStudio = (): AppThunk => async (dispatch, getState) => {
  const existing = getConnectedDevices(getState());
  const nextConnected = {
    ...existing,
    [OFFLINE_QK61_DEVICE_PATH]: OFFLINE_QK61_DEVICE,
  };
  dispatch(updateConnectedDevices(nextConnected));
  dispatch(selectDevice(OFFLINE_QK61_DEVICE));

  const draft = loadOfflineDraft();
  dispatch(setNumberOfLayers(draft.layers.length));
  dispatch(
    saveKeymapSuccess({
      layers: rawLayersToStateLayers(draft.layers),
      devicePath: OFFLINE_QK61_DEVICE_PATH,
      recordHistory: false,
    }),
  );

  const ast = draft.macros.map((expr) =>
    optimizedSequenceToRawSequence(expressionToSequence(expr)),
  );
  dispatch(
    loadMacrosSuccess({
      ast,
      macroBufferSize: 1024,
      macroCount: draft.macros.length,
    }),
  );

  dispatch(
    updateSelectedCustomMenuData({
      devicePath: OFFLINE_QK61_DEVICE_PATH,
      menuData: draft.menuData,
    }),
  );
  dispatch(markDeviceReady(OFFLINE_QK61_DEVICE_PATH));
};

export const saveConnectedDeviceToOfflineDraft =
  (): AppThunk<Promise<boolean>> => async (_dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    if (!device || isOfflineDevicePath(device.path)) {
      return false;
    }
    const rawLayers = getSelectedRawLayers(state);
    const expressions = getExpressions(state);
    const menuData = getSelectedCustomMenuData(state);

    saveOfflineDraft({
      layers: rawLayers.map((l) => [...l.keymap]),
      macros: [...expressions],
      menuData: menuData ? ({...menuData} as Record<string, number[]>) : undefined,
    });
    return true;
  };

export const syncOfflineDraftToUsbDevice =
  (targetPath?: string): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const state = getState();
    const realDevices = getConnectedRealDevices(state);
    const targetDevice = targetPath
      ? realDevices.find((d) => d.path === targetPath)
      : realDevices[0];
    if (!targetDevice) {
      return false;
    }

    const draft = loadOfflineDraft();
    dispatch(selectDevice(targetDevice));
    await dispatch(loadKeycodesVersion(targetDevice));
    await dispatch(saveRawKeymapToDevice(draft.layers, targetDevice, true));
    await dispatch(saveMacros(targetDevice, draft.macros));

    const commands = getCustomCommands(getState()) as Record<string, number[]>;
    const api = new KeyboardAPI(targetDevice.path);
    const channels = new Set<number>();
    for (const [key, val] of Object.entries(draft.menuData)) {
      const cmd = commands[key];
      if (!cmd || !Array.isArray(val)) continue;
      channels.add(cmd[0]);
      await api.setCustomMenuValue(...cmd, ...val);
    }
    for (const channel of channels) {
      await api.commitCustomMenu(channel);
    }

    await dispatch(updateV3MenuData(targetDevice));
    await dispatch(loadDefinitionName(targetDevice));
    await dispatch(loadFirmwareVersion(targetDevice));
    dispatch(markDeviceReady(targetDevice.path));
    return true;
  };

export const selectConnectedDeviceByPath =
  (path: string): AppThunk =>
  async (dispatch, getState) => {
    if (isOfflineDevicePath(path)) {
      await dispatch(activateOfflineStudio());
      return;
    }
    // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
    await dispatch(reloadConnectedDevices());
    const connectedDevice = getConnectedDevices(getState())[path];
    if (connectedDevice) {
      dispatch(selectConnectedDevice(connectedDevice));
    }
  };

// TODO: should we change these other thunks to use the selected device state instead of params?
// Maybe not? the nice this about this is we don't have to null check the device
const selectConnectedDevice =
  (connectedDevice: ConnectedDevice): AppThunk =>
  async (dispatch) => {
    const deviceInfo = extractDeviceInfo(connectedDevice);
    try {
      await dispatch(loadKeycodesVersion(connectedDevice));
      dispatch(selectDevice(connectedDevice));
      // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
      await dispatch(loadMacros(connectedDevice));
      await dispatch(loadLayoutOptions());

      const {protocol} = connectedDevice;
      try {
        if (protocol < 11) {
          // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
          await dispatch(updateLightingData(connectedDevice));
        } else if (protocol >= 11) {
          await dispatch(loadDefinitionName(connectedDevice));
          await dispatch(loadFirmwareVersion(connectedDevice));
          // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
          await dispatch(updateV3MenuData(connectedDevice));
        }
      } catch (e) {
        dispatch(
          logAppError({
            message: 'Loading lighting/menu data failed',
            deviceInfo,
          }),
        );
      }

      // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
      await dispatch(loadKeymapFromDevice(connectedDevice));
      dispatch(markDeviceReady(connectedDevice.path));
      selectConnectedDeviceRetry.clear();
    } catch (e) {
      if (e instanceof KeycodesVersionProtocolError) {
        selectConnectedDeviceRetry.clear();
        return;
      }
      if (selectConnectedDeviceRetry.retriesLeft()) {
        dispatch(
          logAppError({
            message: 'Loading device failed - retrying',
            deviceInfo,
          }),
        );
        selectConnectedDeviceRetry.retry(() => {
          dispatch(selectConnectedDevice(connectedDevice));
        });
      } else {
        dispatch(
          logAppError({
            message: 'All retries failed for attempting connection with device',
            deviceInfo,
          }),
        );
        console.log('Hard resetting device store:', e);
        dispatch(clearAllDevices());
      }
    }
  };

// This scans for potentially compatible devices, filter out the ones that have the correct protocol
// and then optionally will select the first one if the current selection is non-existent
export const reloadConnectedDevices =
  (): AppThunk => async (dispatch, getState) => {
    const state = getState();
    const selectedDevicePath = getSelectedDevicePath(state);
    const forceRequest = getForceAuthorize(state);

    // TODO: should we store in local storage for when offline?
    // Might be worth looking at whole store to work out which bits to store locally
    const supportedIds = getSupportedIds(state);

    const recognisedDevices = await getRecognisedDevices(
      supportedIds,
      forceRequest,
    );

    const protocolVersions = await Promise.all(
      recognisedDevices.map((device) =>
        new KeyboardAPI(device.path).getProtocolVersion(),
      ),
    );

    const recognisedDevicesWithBadProtocol = recognisedDevices.filter(
      (_, i) => protocolVersions[i] === -1,
    );

    if (recognisedDevicesWithBadProtocol.length) {
      // Should we exit early??
      recognisedDevicesWithBadProtocol.forEach((device: WebVIADevice) => {
        const deviceInfo = extractDeviceInfo(device);
        dispatch(
          logAppError({
            message: 'Received invalid protocol version from device',
            deviceInfo,
          }),
        );
      });
    }
    dispatch(
      updateInvalidProtocolDevices(
        recognisedDevicesWithBadProtocol.reduce<Record<string, Device>>(
          (devices, device) => {
            const {
              path,
              productId,
              vendorId,
              productName,
              interface: intf,
            } = device;
            devices[path] = {
              path,
              productId,
              vendorId,
              productName,
              interface: intf,
            };
            return devices;
          },
          {},
        ),
      ),
    );

    const authorizedDevices: AuthorizedDevice[] = recognisedDevices
      .filter((_, i) => protocolVersions[i] !== -1)
      .map((device, idx) => {
        const {path, productId, vendorId, productName} = device;
        const protocol = protocolVersions[idx];
        return {
          path,
          productId,
          vendorId,
          protocol,
          productName,
          hasResolvedDefinition: false,
          requiredDefinitionVersion: protocol >= 11 ? 'v3' : 'v2',
          vendorProductId: getVendorProductId(
            device.vendorId,
            device.productId,
          ),
        };
      });

    await dispatch(reloadDefinitions(authorizedDevices));

    const newDefinitions = getDefinitions(getState());
    const connectedDevices = authorizedDevices
      .filter((device, i) =>
        isAuthorizedDeviceConnected(device, newDefinitions),
      )
      .reduce<ConnectedDevices>((devices, device, idx) => {
        devices[device.path] = {
          ...device,
          hasResolvedDefinition: true,
        };
        return devices;
      }, {});

    const unresolvedDefinitionDevices = authorizedDevices
      .filter((device) => !isAuthorizedDeviceConnected(device, newDefinitions))
      .reduce<AuthorizedDevices>((devices, device) => {
        devices[device.path] = device;
        return devices;
      }, {});

    dispatch(updateUnresolvedDefinitionDevices(unresolvedDefinitionDevices));

    // Remove authorized devices that we could not find definitions for
    authorizedDevices
      .filter((device) => !isAuthorizedDeviceConnected(device, newDefinitions))
      .forEach(tryForgetDevice);

    const previousDevices = getConnectedDevices(getState());
    const keepOffline = Boolean(previousDevices[OFFLINE_QK61_DEVICE_PATH]);
    const mergedDevices: ConnectedDevices = keepOffline
      ? {
          ...connectedDevices,
          [OFFLINE_QK61_DEVICE_PATH]: OFFLINE_QK61_DEVICE,
        }
      : connectedDevices;

    const validDevicesArr = Object.entries(connectedDevices);
    validDevicesArr.forEach(([path, d]) => {
      console.info('Setting connected device:', d.protocol, path, d);
    });
    dispatch(updateConnectedDevices(mergedDevices));

    // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
    // If we haven't chosen a selected device yet and there is a valid device, try that
    if (
      (!selectedDevicePath || !mergedDevices[selectedDevicePath]) &&
      validDevicesArr.length > 0
    ) {
      const firstConnectedDevice = validDevicesArr[0][1];

      dispatch(selectConnectedDevice(firstConnectedDevice));
    } else if (validDevicesArr.length === 0 && !keepOffline) {
      dispatch(selectDevice(null));
      dispatch(setForceAuthorize(true));
    }
  };

export const loadSupportedIds = (): AppThunk => async (dispatch) => {
  await syncStore();
  dispatch(updateSupportedIds(getSupportedIdsFromStore()));
  // John you drongo, don't trust the compiler, dispatches are totes awaitable for async thunks
  await dispatch(updateDefinitions(getDefinitionsFromStore()));
  dispatch(loadStoredCustomDefinitions());
  dispatch(reloadConnectedDevices());
};
