import {createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  commonMenus,
  isVIADefinitionV2,
  isVIADefinitionV3,
  isVIAMenu,
  DisplayLabel,
  VIAMenu,
} from '@the-via/reader';
import {evalExpr, parseExpr} from '@the-via/pelpi';
import {
  makeCustomMenu,
  makeCustomMenus,
} from 'src/components/panes/configure-panes/custom/menu-generator';
import {
  KeyboardAPI,
  type StudioBtEcoAction,
  type StudioComboSlot,
  type StudioDebounceMode,
  type StudioHardwareTelemetry,
  type StudioTapDanceSlot,
  UISyncCustomMenuCommandTarget,
  UISyncRequest,
  UISyncRequestType,
} from 'src/utils/keyboard-api';
import {isCustomMenuCommandContent} from 'src/utils/custom-menu';
import {
  collectRangeControls,
  decodeRangeValue,
  encodeRangeCommand,
  encodeRangeValue,
  resolveRangeChange,
} from 'src/utils/range-constraints';
import type {CommonMenusMap, ConnectedDevice} from '../types/types';
import {getSelectedDefinition} from './definitionsSlice';
import {
  getSelectedConnectedDevice,
  getSelectedDevicePath,
  getSelectedKeyboardAPI,
} from './devicesSlice';
import type {AppThunk, RootState} from './index';
import {getSelectedFirmwareVersion} from './firmwareSlice';
import {
  getPerKeyPattern,
  importBehaviorConfig,
  setBehaviorTiming,
  setComboSlotLocal,
  setTapDanceSlotLocal,
} from './settingsSlice';
import {isOfflineDevicePath, saveOfflineDraft} from 'src/utils/offline-studio';
import type {LightingScene} from 'src/utils/studio-metadata';
import type {RgbTuple} from 'src/utils/qk61-led-map';

type CustomMenuData = {
  [commandName: string]: number[] | number[][];
};
type CustomMenuDataMap = {[devicePath: string]: CustomMenuData};

type CustomRgbSupport = {
  checked: boolean;
  supported: boolean;
  totalLeds: number;
};

type MenusState = {
  customMenuDataMap: CustomMenuDataMap;
  commonMenusMap: CommonMenusMap;
  showKeyPainter: boolean;
  perKeyBrushColor: RgbTuple;
  perKeyStreamActive: boolean;
  customRgbSupportMap: Record<string, CustomRgbSupport>;
  studioTelemetryMap: Record<string, StudioHardwareTelemetry | null>;
};

type PendingCustomMenuSync = {
  isSyncing: boolean;
  syncAll: boolean;
  ids: Set<string>;
};

const pendingCustomMenuSyncs: Record<string, PendingCustomMenuSync> = {};

const initialState: MenusState = {
  customMenuDataMap: {},
  commonMenusMap: {},
  showKeyPainter: false,
  perKeyBrushColor: [255, 38, 118],
  perKeyStreamActive: false,
  customRgbSupportMap: {},
  studioTelemetryMap: {},
};

const menusSlice = createSlice({
  name: 'menus',
  initialState,
  reducers: {
    updateShowKeyPainter: (state, action: PayloadAction<boolean>) => {
      state.showKeyPainter = action.payload;
    },
    setPerKeyBrushColor: (state, action: PayloadAction<RgbTuple>) => {
      state.perKeyBrushColor = [...action.payload] as RgbTuple;
    },
    setPerKeyStreamActive: (state, action: PayloadAction<boolean>) => {
      state.perKeyStreamActive = action.payload;
    },
    setCustomRgbSupport: (
      state,
      action: PayloadAction<{devicePath: string} & CustomRgbSupport>,
    ) => {
      const {devicePath, ...info} = action.payload;
      state.customRgbSupportMap[devicePath] = info;
    },
    setStudioTelemetry: (
      state,
      action: PayloadAction<{
        devicePath: string;
        telemetry: StudioHardwareTelemetry | null;
      }>,
    ) => {
      const {devicePath, telemetry} = action.payload;
      state.studioTelemetryMap[devicePath] = telemetry;
    },
    updateSelectedCustomMenuData: (
      state,
      action: PayloadAction<{menuData: CustomMenuData; devicePath: string}>,
    ) => {
      const {devicePath, menuData} = action.payload;
      state.customMenuDataMap[devicePath] = menuData;
    },
    updateCommonMenus: (
      state,
      action: PayloadAction<{commonMenuMap: CommonMenusMap}>,
    ) => {
      const {commonMenuMap} = action.payload;
      state.commonMenusMap = commonMenuMap;
    },
    updateCustomMenuData: (state, action: PayloadAction<CustomMenuDataMap>) => {
      state.customMenuDataMap = {...state.customMenuDataMap, ...action.payload};
    },
  },
});

export const {
  updateShowKeyPainter,
  setPerKeyBrushColor,
  setPerKeyStreamActive,
  setCustomRgbSupport,
  setStudioTelemetry,
  updateSelectedCustomMenuData,
  updateCustomMenuData,
} = menusSlice.actions;

export default menusSlice.reducer;

export const fetchStudioTelemetry =
  (): AppThunk<Promise<StudioHardwareTelemetry | null>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return null;
    }
    try {
      const telemetry = await api.getStudioTelemetry();
      dispatch(setStudioTelemetry({devicePath: device.path, telemetry}));
      if (telemetry?.v3Supported) {
        dispatch(
          setBehaviorTiming({
            tappingTermMs: telemetry.tappingTermMs,
            comboTermMs: telemetry.comboTermMs,
            ...(telemetry.v4Supported
              ? {
                  debounceMode: telemetry.debounceMode,
                  debounceMs: telemetry.debounceMs,
                }
              : {}),
          }),
        );
      }
      return telemetry;
    } catch {
      dispatch(setStudioTelemetry({devicePath: device.path, telemetry: null}));
      return null;
    }
  };

export const loadStudioBehaviorsFromDevice =
  (): AppThunk<Promise<boolean>> => async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const telemetry = await api.getStudioTelemetry();
    if (!telemetry?.v3Supported) {
      return false;
    }
    const tdList: StudioTapDanceSlot[] = [];
    const comboList: StudioComboSlot[] = [];
    for (let i = 0; i < 8; i++) {
      const td = await api.getStudioTapDanceSlot(i);
      if (td) tdList.push(td);
      const combo = await api.getStudioComboSlot(i);
      if (combo) comboList.push(combo);
    }
    dispatch(
      importBehaviorConfig({
        tappingTermMs: telemetry.tappingTermMs,
        comboTermMs: telemetry.comboTermMs,
        ...(telemetry.v4Supported
          ? {
              debounceMode: telemetry.debounceMode,
              debounceMs: telemetry.debounceMs,
            }
          : {}),
        ...(tdList.length === 8 ? {tapDanceSlots: tdList} : {}),
        ...(comboList.length === 8 ? {comboSlots: comboList} : {}),
      }),
    );
    return true;
  };

export const syncBehaviorTimingToDevice =
  (tappingTermMs: number, comboTermMs: number): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    dispatch(setBehaviorTiming({tappingTermMs, comboTermMs}));
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const telemetry = getSelectedStudioTelemetry(state);
    if (!telemetry?.v3Supported) {
      return false;
    }
    await api.setStudioTiming(tappingTermMs, comboTermMs);
    await dispatch(fetchStudioTelemetry());
    return true;
  };

export const syncTapDanceSlotToDevice =
  (slotCfg: StudioTapDanceSlot): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    dispatch(setTapDanceSlotLocal(slotCfg));
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const telemetry = getSelectedStudioTelemetry(state);
    if (!telemetry?.v3Supported) {
      return false;
    }
    const ok = await api.setStudioTapDanceSlot(slotCfg);
    if (ok) await dispatch(fetchStudioTelemetry());
    return ok;
  };

export const syncComboSlotToDevice =
  (slotCfg: StudioComboSlot): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    dispatch(setComboSlotLocal(slotCfg));
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const telemetry = getSelectedStudioTelemetry(state);
    if (!telemetry?.v3Supported) {
      return false;
    }
    const ok = await api.setStudioComboSlot(slotCfg);
    if (ok) await dispatch(fetchStudioTelemetry());
    return ok;
  };

export const setStudioHardwareOption =
  (patch: {
    nkro?: boolean;
    winLock?: boolean;
    macMode?: boolean;
    rgbIdleMinutes?: number;
    snapTapEnabled?: boolean;
    snapTapAxes?: number;
    snapTapColor?: [number, number, number];
    debounceMode?: StudioDebounceMode;
    debounceMs?: number;
    fnHintEnabled?: boolean;
    btEcoThreshold?: number;
    btEcoAction?: StudioBtEcoAction;
  }): AppThunk<Promise<StudioHardwareTelemetry | null>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return null;
    }
    const current = getSelectedStudioTelemetry(state);
    if (patch.nkro !== undefined) {
      await api.setStudioNkro(patch.nkro);
    }
    if (patch.macMode !== undefined) {
      await api.setStudioMacWinMode(patch.macMode);
    }
    if (patch.winLock !== undefined) {
      await api.setStudioWinLock(patch.winLock);
    }
    if (patch.rgbIdleMinutes !== undefined) {
      await api.setStudioRgbIdleMinutes(patch.rgbIdleMinutes);
    }
    if (patch.snapTapColor !== undefined) {
      await api.setStudioSnapTapColor(patch.snapTapColor);
    }
    if (patch.snapTapEnabled !== undefined || patch.snapTapAxes !== undefined) {
      const nextEnabled =
        patch.snapTapEnabled !== undefined
          ? patch.snapTapEnabled
          : Boolean(current?.snapTapEnabled);
      await api.setStudioSnapTap(nextEnabled, patch.snapTapAxes);
    }
    if (patch.debounceMode !== undefined || patch.debounceMs !== undefined) {
      const nextMode =
        patch.debounceMode !== undefined
          ? patch.debounceMode
          : (current?.debounceMode ?? 0);
      const nextMs =
        patch.debounceMs !== undefined
          ? patch.debounceMs
          : (current?.debounceMs ?? 5);
      dispatch(setBehaviorTiming({debounceMode: nextMode, debounceMs: nextMs}));
      await api.setStudioDebounce(nextMode, nextMs);
    }
    if (patch.fnHintEnabled !== undefined) {
      await api.setStudioFnHint(patch.fnHintEnabled);
    }
    if (patch.btEcoThreshold !== undefined || patch.btEcoAction !== undefined) {
      const nextThresh =
        patch.btEcoThreshold !== undefined
          ? patch.btEcoThreshold
          : (current?.btEcoThreshold ?? 20);
      const nextAction =
        patch.btEcoAction !== undefined
          ? patch.btEcoAction
          : (current?.btEcoAction ?? 0);
      await api.setStudioBtEco(nextThresh, nextAction);
    }
    return dispatch(fetchStudioTelemetry());
  };

export const savePerKeyPatternToFlash =
  (pattern: RgbTuple[]): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const ok = await api.savePerKeyArtToFlash(pattern);
    if (ok) {
      dispatch(setPerKeyStreamActive(false));
      await dispatch(fetchStudioTelemetry());
    }
    return ok;
  };

export const toggleSavedFlashArtOnDevice =
  (enable: boolean): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    const ok = await api.toggleSavedPerKeyFlashArt(enable);
    if (ok) {
      dispatch(setPerKeyStreamActive(false));
      await dispatch(fetchStudioTelemetry());
      await dispatch(syncCustomMenuValues());
    }
    return ok;
  };

export const loadSavedFlashArtFromDevice =
  (): AppThunk<Promise<RgbTuple[] | null>> =>
  async (_, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return null;
    }
    return api.getSavedPerKeyArtFromFlash();
  };

export const stopLiveRgbStreamOnDevice =
  (): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    dispatch(setPerKeyStreamActive(false));
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return;
    }
    await api.stopLiveRgbStream();
    await dispatch(fetchStudioTelemetry());
    await dispatch(syncCustomMenuValues());
  };

export const triggerStudioBootloader =
  (): AppThunk<Promise<boolean>> =>
  async (_, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return false;
    }
    return api.enterStudioBootloader();
  };

export const updateCustomMenuValue =
  (command: string, ...rest: number[]): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    if (!connectedDevice) {
      return;
    }

    const menuData = getSelectedCustomMenuData(state);
    const commands = getCustomCommands(state);
    const data = {
      ...menuData,
      [command]: [...rest.slice(commands[command].length)],
    };
    const {path} = connectedDevice;
    dispatch(
      updateSelectedCustomMenuData({
        menuData: data,
        devicePath: path,
      }),
    );

    if (isOfflineDevicePath(path)) {
      saveOfflineDraft({menuData: data as Record<string, number[]>});
      return;
    }

    const api = getSelectedKeyboardAPI(state) as KeyboardAPI;
    api.setCustomMenuValue(...rest.slice(0));

    const channel = rest[0];
    api.commitCustomMenu(channel);
  };

export const updateCustomMenuRangeValue =
  (command: string, requestedValue: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state) as KeyboardAPI | undefined;
    const menuData = getSelectedCustomMenuData(state);
    const rangeControls = getCustomRangeControls(state);
    const control = rangeControls[command];
    const isOffline = connectedDevice
      ? isOfflineDevicePath(connectedDevice.path)
      : false;

    if (!connectedDevice || (!api && !isOffline) || !menuData || !control) {
      return;
    }

    const logicalValues = Object.entries(rangeControls).reduce<
      Record<string, number>
    >((values, [id, range]) => {
      const rawValue = menuData[id];
      if (Array.isArray(rawValue) && typeof rawValue[0] === 'number') {
        values[id] = decodeRangeValue(rawValue as number[], range.options[1]);
      }
      return values;
    }, {});
    const resolvedValues = resolveRangeChange(
      command,
      requestedValue,
      rangeControls,
      logicalValues,
    );
    const updates = Object.entries(resolvedValues).filter(
      ([id, value]) => logicalValues[id] !== value && rangeControls[id],
    );

    if (!updates.length) {
      return;
    }

    const updatedMenuData = {...menuData};
    updates.forEach(([id, value]) => {
      updatedMenuData[id] = encodeRangeValue(
        value,
        rangeControls[id].options[1],
      );
    });
    dispatch(
      updateSelectedCustomMenuData({
        menuData: updatedMenuData,
        devicePath: connectedDevice.path,
      }),
    );

    if (isOffline) {
      saveOfflineDraft({menuData: updatedMenuData as Record<string, number[]>});
      return;
    }

    if (!api) {
      return;
    }

    const channels = new Set<number>();
    for (const [id, value] of updates) {
      const command = encodeRangeCommand(
        rangeControls[id].content,
        value,
        rangeControls[id].options[1],
      );
      const channel = command[0];
      await api.setCustomMenuValue(...command);
      channels.add(channel);
    }
    for (const channel of channels) {
      await api.commitCustomMenu(channel);
    }
  };

export const applyCustomMenuMap =
  (menuData: CustomMenuData): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    if (!device) {
      return;
    }
    const existing = getSelectedCustomMenuData(state) || {};
    const merged = {
      ...existing,
      ...menuData,
    };
    dispatch(
      updateSelectedCustomMenuData({
        devicePath: device.path,
        menuData: merged,
      }),
    );

    if (isOfflineDevicePath(device.path)) {
      saveOfflineDraft({menuData: merged as Record<string, number[]>});
      return;
    }

    const api = getSelectedKeyboardAPI(state);
    const commands = getCustomCommands(state) as Record<string, number[]>;
    if (!api) {
      return;
    }

    const channels = new Set<number>();
    for (const [key, val] of Object.entries(menuData)) {
      const cmdPrefix = commands[key];
      if (!cmdPrefix || !Array.isArray(val)) continue;
      if (typeof val[0] !== 'number') continue;
      channels.add(cmdPrefix[0]);
      await api.setCustomMenuValue(...cmdPrefix, ...(val as number[]));
    }
    for (const channel of channels) {
      await api.commitCustomMenu(channel);
    }
  };

export const applyLightingScene =
  (scene: Pick<LightingScene, 'backlight' | 'logo'>): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    const menuData = getSelectedCustomMenuData(state) || {};
    const commands = getCustomCommands(state) as Record<string, number[]>;
    if (!connectedDevice) {
      return;
    }

    const nextEntries: Record<string, number[]> = {
      id_qmk_rgb_matrix_brightness: [scene.backlight.brightness],
      id_qmk_rgb_matrix_effect: [scene.backlight.effect],
      id_qmk_rgb_matrix_effect_speed: [scene.backlight.speed],
      id_qmk_rgb_matrix_color: [...scene.backlight.color],
      id_qmk_rgblight_brightness: [scene.logo.brightness],
      id_qmk_rgblight_effect: [scene.logo.effect],
      id_qmk_rgblight_effect_speed: [scene.logo.speed],
      id_qmk_rgblight_color: [...scene.logo.color],
    };

    const nextMenuData = {
      ...menuData,
      ...nextEntries,
    };

    dispatch(
      updateSelectedCustomMenuData({
        devicePath: connectedDevice.path,
        menuData: nextMenuData,
      }),
    );

    if (isOfflineDevicePath(connectedDevice.path)) {
      saveOfflineDraft({menuData: nextMenuData as Record<string, number[]>});
      return;
    }

    const api = getSelectedKeyboardAPI(state);
    if (!api) {
      return;
    }

    const channels = new Set<number>();
    for (const [key, val] of Object.entries(nextEntries)) {
      const cmdPrefix = commands[key];
      if (!cmdPrefix || !Array.isArray(val)) continue;
      channels.add(cmdPrefix[0]);
      await api.setCustomMenuValue(...cmdPrefix, ...val);
    }
    for (const channel of channels) {
      await api.commitCustomMenu(channel);
    }
  };

const readCustomMenuValues = async (
  api: KeyboardAPI,
  commands: Record<string, number[]>,
  ids?: string[],
): Promise<CustomMenuData> => {
  const idsToSync = (ids ?? Object.keys(commands)).filter((id) => commands[id]);
  const commandPromises = idsToSync.map((id) => ({
    id,
    promise: api.getCustomMenuValue(commands[id]),
  }));
  const results = await Promise.all(
    commandPromises.map(({promise}) => promise),
  );

  return commandPromises.reduce<CustomMenuData>(
    (res, {id}, idx) => ({
      ...res,
      [id]: results[idx].slice(1),
    }),
    {},
  );
};

const commandMatchesTarget = (
  command: number[],
  target: UISyncCustomMenuCommandTarget,
) => command[0] === target.channelId && command[1] === target.commandId;

const commandMatchesId = (command: number[], commandId: number) =>
  command[1] === commandId;

export const syncCustomMenuValues =
  (ids?: string[]): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const api = getSelectedKeyboardAPI(state) as KeyboardAPI | undefined;
    const connectedDevice = getSelectedConnectedDevice(state);
    const menuData = getSelectedCustomMenuData(state) || {};
    const commands = getCustomCommands(state) as Record<string, number[]>;

    if (!api || !connectedDevice || !commands) {
      return;
    }

    await api.waitForCommandQueueIdle();
    const syncedMenuData = await readCustomMenuValues(api, commands, ids);
    dispatch(
      updateSelectedCustomMenuData({
        devicePath: connectedDevice.path,
        menuData: {
          ...menuData,
          ...syncedMenuData,
        },
      }),
    );
  };

const enqueueCustomMenuSync = (devicePath: string, ids?: string[]) => {
  const pending = (pendingCustomMenuSyncs[devicePath] = pendingCustomMenuSyncs[
    devicePath
  ] || {
    isSyncing: false,
    syncAll: false,
    ids: new Set<string>(),
  });

  if (ids === undefined) {
    pending.syncAll = true;
    pending.ids.clear();
  } else if (!pending.syncAll) {
    ids.forEach((id) => pending.ids.add(id));
  }

  return pending;
};

const runPendingCustomMenuSyncs =
  (devicePath: string): AppThunk =>
  async (dispatch, getState) => {
    const pending = pendingCustomMenuSyncs[devicePath];
    if (!pending || pending.isSyncing) {
      return;
    }

    pending.isSyncing = true;
    try {
      while (pending.syncAll || pending.ids.size) {
        const ids = pending.syncAll ? undefined : Array.from(pending.ids);
        pending.syncAll = false;
        pending.ids.clear();

        await dispatch(syncCustomMenuValues(ids));

        const selectedDevice = getSelectedConnectedDevice(getState());
        if (!selectedDevice || selectedDevice.path !== devicePath) {
          pending.syncAll = false;
          pending.ids.clear();
          break;
        }
      }
    } finally {
      pending.isSyncing = false;
    }
  };

export const syncCustomMenuValuesFromRequest =
  (request: UISyncRequest): AppThunk =>
  async (dispatch, getState) => {
    const connectedDevice = getSelectedConnectedDevice(getState());
    if (!connectedDevice) {
      return;
    }

    if (request.type === UISyncRequestType.CUSTOM_MENU_ALL) {
      enqueueCustomMenuSync(connectedDevice.path);
      await dispatch(runPendingCustomMenuSyncs(connectedDevice.path));
      return;
    }

    const commands = getCustomCommands(getState()) as Record<string, number[]>;
    const ids =
      request.type === UISyncRequestType.CUSTOM_MENU_COMMANDS
        ? Object.entries(commands)
            .filter(([, command]) =>
              request.targets.some((target) =>
                commandMatchesTarget(command, target),
              ),
            )
            .map(([id]) => id)
        : Object.entries(commands)
            .filter(([, command]) =>
              request.commandIds.some((commandId) =>
                commandMatchesId(command, commandId),
              ),
            )
            .map(([id]) => id);

    if (ids.length) {
      enqueueCustomMenuSync(connectedDevice.path, ids);
      await dispatch(runPendingCustomMenuSyncs(connectedDevice.path));
    }
  };

// COMMON MENU IDENTIFIER RESOLVES INTO ACTUAL MODULE
type V3Menu = VIAMenu<DisplayLabel>;

const tryResolveCommonMenu = (id: V3Menu | string): V3Menu | V3Menu[] => {
  // Only convert to menu object if it is found in common menus, else return
  if (typeof id === 'string') {
    return commonMenus[id as keyof typeof commonMenus];
  }
  return id;
};

export const updateV3MenuData =
  (connectedDevice: ConnectedDevice): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const definition = getSelectedDefinition(state);
    const api =
      getSelectedKeyboardAPI(state) ?? new KeyboardAPI(connectedDevice.path);

    if (!isVIADefinitionV3(definition)) {
      throw new Error('V3 menus are only compatible with V3 VIA definitions.');
    }
    const menus = getV3Menus(state);
    const firmwareVersion = getSelectedFirmwareVersion(state);
    const commands = menus.flatMap((menu) =>
      extractCommands(menu, firmwareVersion),
    );
    const {protocol, path} = connectedDevice;

    if (commands.length !== 0 && protocol >= 11) {
      let props = {} as CustomMenuData;
      const commandPromises = commands.map(([name, channelId, ...command]) => ({
        command: name,
        promise: api.getCustomMenuValue([channelId].concat(command)),
      }));
      const commandPromisesRes = await Promise.all(
        commandPromises.map((c) => c.promise),
      );
      props = commandPromises.reduce(
        ({res, ref}, n, idx) => ({
          ref,
          res: {...res, [n.command]: ref[idx].slice(1)},
        }),
        {res: props, ref: commandPromisesRes},
      ).res;

      // Update to detect instance of color-palette control and an li on a key
      const maxLedIndex = Math.max(
        ...definition.layouts.keys.map((key) => key.li ?? -1),
      );
      console.debug(maxLedIndex, 'maxLedIndex');

      if (maxLedIndex >= 0) {
        // Ask for PerKeyRGBValues -- hardcoded to 62
        const perKeyRGB = await api.getPerKeyRGBMatrix(
          Array(maxLedIndex + 1)
            .fill(0)
            .map((_, i) => i),
        );
        props.__perKeyRGB = perKeyRGB;
      }

      dispatch(
        updateSelectedCustomMenuData({
          devicePath: path,
          menuData: {
            ...props,
            ...(firmwareVersion !== undefined && {
              id_firmware_version: [firmwareVersion],
            }),
          },
        }),
      );
      await dispatch(probeCustomRgbCapability());
    }
  };

export const probeCustomRgbCapability =
  (): AppThunk<Promise<CustomRgbSupport>> => async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return {checked: false, supported: false, totalLeds: 0};
    }
    const probe = await api.probeCustomRgbSupport();
    const result: CustomRgbSupport = {
      checked: true,
      supported: probe.supported,
      totalLeds: probe.totalLeds,
    };
    dispatch(setCustomRgbSupport({devicePath: device.path, ...result}));
    return result;
  };

export const streamPerKeyPatternToDevice =
  (patternOverride?: RgbTuple[]): AppThunk<
    Promise<{ok: boolean; reason: 'offline' | 'unsupported' | 'ok'}>
  > =>
  async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return {ok: false, reason: 'offline'};
    }
    let support = state.menus.customRgbSupportMap[device.path];
    if (!support || !support.checked) {
      support = await dispatch(probeCustomRgbCapability());
    }
    if (!support.supported) {
      dispatch(setPerKeyStreamActive(false));
      return {ok: false, reason: 'unsupported'};
    }
    const leds = patternOverride ?? getPerKeyPattern(state);
    await api.streamPerKeyRgb(leds);
    dispatch(setPerKeyStreamActive(true));
    return {ok: true, reason: 'ok'};
  };

export const stopPerKeyStreamOnDevice =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const state = getState();
    const device = getSelectedConnectedDevice(state);
    const api = getSelectedKeyboardAPI(state);
    dispatch(setPerKeyStreamActive(false));
    if (!device || isOfflineDevicePath(device.path) || !api) {
      return;
    }
    const support = state.menus.customRgbSupportMap[device.path];
    if (support?.supported) {
      await api.disableCustomRgbStream();
    }
  };

// Returns true if the showIf expression references only id_firmware_version
const isFirmwareOnlyExpr = (showIf: string): boolean => {
  try {
    const {state} = parseExpr(showIf);
    const keys = Object.keys(state);
    return (
      keys.length > 0 && keys.every((key) => key === 'id_firmware_version')
    );
  } catch {
    return false;
  }
};

// TODO: properly type the input and add proper type guards
const extractCommands = (
  menuOrControls: any,
  firmwareVersion?: number,
): any[] => {
  if (typeof menuOrControls === 'string') {
    return [];
  }
  // Prune firmware-gated branches early when firmware version is known
  if (
    firmwareVersion !== undefined &&
    'showIf' in menuOrControls &&
    typeof menuOrControls.showIf === 'string' &&
    isFirmwareOnlyExpr(menuOrControls.showIf) &&
    !evalExpr(menuOrControls.showIf, {id_firmware_version: [firmwareVersion]})
  ) {
    return [];
  }
  return 'type' in menuOrControls
    ? isCustomMenuCommandContent(menuOrControls.content)
      ? [menuOrControls.content]
      : []
    : 'content' in menuOrControls && typeof menuOrControls.content !== 'string'
      ? menuOrControls.content.flatMap((item: any) =>
          extractCommands(item, firmwareVersion),
        )
      : [];
};

export const getCommonMenusDataMap = (state: RootState) =>
  state.menus.commonMenusMap;

export const getShowKeyPainter = (state: RootState) =>
  state.menus.showKeyPainter;

export const getPerKeyBrushColor = (state: RootState) =>
  state.menus.perKeyBrushColor;

export const getPerKeyStreamActive = (state: RootState) =>
  state.menus.perKeyStreamActive;

export const getSelectedCustomRgbSupport = createSelector(
  (state: RootState) => state.menus.customRgbSupportMap,
  getSelectedDevicePath,
  (map, path) => (path ? map[path] : undefined),
);

export const getSelectedStudioTelemetry = createSelector(
  (state: RootState) => state.menus.studioTelemetryMap,
  getSelectedDevicePath,
  (map, path) => (path ? map[path] ?? null : null),
);

export const getCustomMenuDataMap = (state: RootState) =>
  state.menus.customMenuDataMap;

export const getSelectedCustomMenuData = createSelector(
  getCustomMenuDataMap,
  getSelectedDevicePath,
  (map, path) => path && map[path],
);

export const getV3Menus = createSelector(
  getSelectedDefinition,
  (definition) => {
    if (!definition || !isVIADefinitionV3(definition)) {
      return [];
    }

    // TODO: handle Common menus (built ins in here too?)
    return (definition.menus || [])
      .flatMap(tryResolveCommonMenu)
      .map((menu, idx) =>
        isVIAMenu(menu) ? compileMenu('custom_menu', 3, menu, idx) : menu,
      );
  },
);

export const getV3MenuComponents = createSelector(
  getSelectedDefinition,
  (definition) => {
    if (!definition || !isVIADefinitionV3(definition)) {
      return [];
    }

    // TODO: handle Common menus (built ins in here too?)
    return (definition.menus || [])
      .flatMap(tryResolveCommonMenu)
      .map((menu: any, idx) =>
        isVIAMenu(menu)
          ? makeCustomMenu(compileMenu('custom_menu', 3, menu, idx), idx)
          : menu,
      ) as ReturnType<typeof makeCustomMenus>;
  },
);

export const getCustomCommands = createSelector(
  getSelectedDefinition,
  getV3Menus,
  getSelectedFirmwareVersion,
  (definition, v3Menus, firmwareVersion) => {
    if (!definition) {
      return [];
    }
    const menus = isVIADefinitionV2(definition)
      ? definition.customMenus
      : v3Menus;

    if (menus === undefined) {
      return [];
    }

    return menus
      .flatMap((menu: any) => extractCommands(menu, firmwareVersion))
      .reduce((p, n) => {
        return {
          ...p,
          [n[0]]: n.slice(1),
        };
      }, {});
  },
);

export const getCustomRangeControls = createSelector(
  getSelectedDefinition,
  getV3Menus,
  (definition, v3Menus) => {
    if (!definition) {
      return {};
    }
    const menus = isVIADefinitionV2(definition)
      ? definition.customMenus || []
      : v3Menus;
    return collectRangeControls(menus);
  },
);

const compileMenu = (partial: string, depth = 0, val: any, idx: number) => {
  return depth === 0
    ? val
    : {
        ...val,
        _id: `${partial}_${idx}`,
        content:
          val.label !== undefined
            ? typeof val.content === 'string'
              ? val.content
              : val.content.map((contentVal: any, contentIdx: number) =>
                  compileMenu(
                    `${partial}_${contentIdx}`,
                    depth - 1,
                    contentVal,
                    idx,
                  ),
                )
            : val.content.map((contentVal: any, contentIdx: number) =>
                compileMenu(`${partial}_${contentIdx}`, depth, contentVal, idx),
              ),
      };
};
