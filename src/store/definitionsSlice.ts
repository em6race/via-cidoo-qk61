import {createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {AuthorizedDevice} from '../types/types';
import type {KeyboardDictionary, VIAKey} from '@the-via/reader';
import type {AppThunk, RootState} from './index';
import {getSelectedConnectedDevice} from './devicesSlice';
import {getMissingDefinition} from 'src/utils/device-store';
import {getBasicKeyDict} from 'src/utils/key-to-byte/dictionary-store';
import {getByteToKey} from 'src/utils/key';
import {isFulfilledPromise} from 'src/utils/type-predicates';
import {extractDeviceInfo, logAppError} from './errorsSlice';
import {getSelectedKeycodesVersion} from './firmwareSlice';
import {
  CIDOO_QK61_V2_VIA_DEFINITION,
  CIDOO_QK61_V2_VPID,
} from 'src/config/cidoo-qk61-v2';

type DefinitionsState = {
  definitions: KeyboardDictionary;
};

const initialState: DefinitionsState = {
  definitions: {
    [CIDOO_QK61_V2_VPID]: {
      v3: CIDOO_QK61_V2_VIA_DEFINITION,
    },
  } as unknown as KeyboardDictionary,
};

const definitionsSlice = createSlice({
  name: 'definitions',
  initialState,
  reducers: {
    updateDefinitions: (state, action: PayloadAction<KeyboardDictionary>) => {
      state.definitions = {...state.definitions, ...action.payload};
    },
  },
});

export const {updateDefinitions} = definitionsSlice.actions;

export default definitionsSlice.reducer;

export const getDefinitions = (state: RootState) =>
  state.definitions.definitions;

export const getSelectedDefinition = createSelector(
  getDefinitions,
  getSelectedConnectedDevice,
  (definitions, connectedDevice) =>
    connectedDevice &&
    definitions &&
    definitions[connectedDevice.vendorProductId] &&
    definitions[connectedDevice.vendorProductId][
      connectedDevice.requiredDefinitionVersion
    ],
);

export const getBasicKeyToByte = createSelector(
  getSelectedConnectedDevice,
  getSelectedKeycodesVersion,
  (connectedDevice, keycodesVersion) => {
    const basicKeyToByte = getBasicKeyDict(
      connectedDevice ? connectedDevice.protocol : 0,
      keycodesVersion,
    );
    return {basicKeyToByte, byteToKey: getByteToKey(basicKeyToByte)};
  },
);

export const getSelectedKeyDefinitions = createSelector(
  getSelectedDefinition,
  (definition): VIAKey[] => {
    if (definition) {
      return definition.layouts.keys;
    }
    return [];
  },
);

// Take a list of authorized devices and attempt to resolve any missing definitions
export const reloadDefinitions =
  (authorizedDevices: AuthorizedDevice[]): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const definitions = getDefinitions(state);
    const missingDevicesToFetchDefinitions = authorizedDevices.filter(
      ({vendorProductId, requiredDefinitionVersion}) => {
        return (
          !definitions ||
          !definitions[vendorProductId] ||
          !definitions[vendorProductId][requiredDefinitionVersion]
        );
      },
    );
    const missingDefinitionsSettledPromises = await Promise.allSettled(
      missingDevicesToFetchDefinitions.map((device) =>
        getMissingDefinition(device, device.requiredDefinitionVersion),
      ),
    );

    // Error Reporting
    missingDefinitionsSettledPromises.forEach((settledPromise, i) => {
      const device = missingDevicesToFetchDefinitions[i];
      if (settledPromise.status === 'rejected') {
        const deviceInfo = extractDeviceInfo(device);
        dispatch(
          logAppError({
            message: `Fetching ${device.requiredDefinitionVersion} definition failed`,
            deviceInfo,
          }),
        );
      }
    });

    const missingDefinitions = missingDefinitionsSettledPromises
      .filter(isFulfilledPromise)
      .map((res) => res.value);

    if (!missingDefinitions.length) {
      return;
    }

    dispatch(
      updateDefinitions(
        missingDefinitions.reduce<KeyboardDictionary>(
          (p, [definition, version]) => ({
            ...p,
            [definition.vendorProductId]: {
              ...p[definition.vendorProductId],
              [version]: definition,
            },
          }),
          definitions,
        ),
      ),
    );
  };
