import {createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {
  ConnectedDevice,
  DeviceLayerMap,
  Keymap,
  Layer,
} from '../types/types';
import type {AppThunk, RootState} from './index';
import {
  getDefinitions,
  getSelectedDefinition,
  getSelectedKeyDefinitions,
} from './definitionsSlice';
import {
  getSelectedConnectedDevice,
  getSelectedDevicePath,
  getSelectedKeyboardAPI,
  selectDevice,
} from './devicesSlice';
import {KeyboardAPI} from 'src/utils/keyboard-api';
import {
  createDefaultQk61Layers,
  isOfflineDevicePath,
  saveOfflineDraft,
} from 'src/utils/offline-studio';

const MAX_KEYMAP_HISTORY = 30;

type KeymapHistory = {
  past: Layer[][];
  future: Layer[][];
};

const cloneLayers = (layers: Layer[]): Layer[] =>
  layers.map((layer) => ({
    isLoaded: layer.isLoaded,
    keymap: [...layer.keymap],
  }));

const recordHistorySnapshot = (
  historyMap: Record<string, KeymapHistory>,
  devicePath: string,
  layers?: Layer[],
) => {
  if (!layers || layers.length === 0) {
    return;
  }
  const entry = historyMap[devicePath] || {past: [], future: []};
  entry.past = [...entry.past.slice(-(MAX_KEYMAP_HISTORY - 1)), cloneLayers(layers)];
  entry.future = [];
  historyMap[devicePath] = entry;
};

type KeymapState = {
  rawDeviceMap: DeviceLayerMap;
  historyMap: Record<string, KeymapHistory>;
  numberOfLayers: number;
  selectedLayerIndex: number;
  selectedKey: number | null;
  selectedKeys: number[];
  isListening: boolean;
  configureKeyboardIsSelectable: boolean;
  selectedPaletteColor: [number, number];
};

const initialState: KeymapState = {
  rawDeviceMap: {},
  historyMap: {},
  numberOfLayers: 4,
  selectedLayerIndex: 0,
  selectedKey: null,
  selectedKeys: [],
  isListening: false,
  configureKeyboardIsSelectable: false,
  selectedPaletteColor: [0, 0],
};

const keymapSlice = createSlice({
  name: 'keymap',
  initialState,
  reducers: {
    setSelectedPaletteColor: (
      state,
      action: PayloadAction<[number, number]>,
    ) => {
      state.selectedPaletteColor = action.payload;
    },
    setNumberOfLayers: (state, action: PayloadAction<number>) => {
      state.numberOfLayers = action.payload;
    },
    setConfigureKeyboardIsSelectable: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      state.configureKeyboardIsSelectable = action.payload;
    },
    // Writes a single layer to the device layer map
    loadLayerSuccess: (
      state,
      action: PayloadAction<{
        layerIndex: number;
        keymap: Keymap;
        devicePath: string;
      }>,
    ) => {
      const {layerIndex, keymap, devicePath} = action.payload;
      state.rawDeviceMap[devicePath] =
        state.rawDeviceMap[devicePath] ||
        Array(state.numberOfLayers).fill({
          keymap: [],
          isLoaded: false,
        });
      state.rawDeviceMap[devicePath][layerIndex] = {
        keymap,
        isLoaded: true,
      };
    },
    setLayer: (state, action: PayloadAction<number>) => {
      state.selectedLayerIndex = action.payload;
      state.isListening = false;
    },
    clearSelectedKey: (state) => {
      state.selectedKey = null;
      state.selectedKeys = [];
      state.isListening = false;
    },
    updateSelectedKey: (state, action: PayloadAction<number | null>) => {
      const idx = action.payload;
      state.selectedKey = idx;
      state.selectedKeys = idx === null ? [] : [idx];
      if (idx === null) {
        state.isListening = false;
      }
    },
    setKeySelection: (
      state,
      action: PayloadAction<{
        keys: number[];
        primary?: number | null;
        listening?: boolean;
      }>,
    ) => {
      const unique = Array.from(new Set(action.payload.keys)).filter(
        (n) => Number.isInteger(n) && n >= 0,
      );
      state.selectedKeys = unique;
      state.selectedKey =
        action.payload.primary !== undefined
          ? action.payload.primary
          : unique.length > 0
            ? unique[unique.length - 1]
            : null;
      if (action.payload.listening !== undefined) {
        state.isListening = action.payload.listening && unique.length > 0;
      } else if (unique.length === 0) {
        state.isListening = false;
      }
    },
    toggleSelectedKey: (state, action: PayloadAction<number>) => {
      const idx = action.payload;
      const exists = state.selectedKeys.includes(idx);
      const next = exists
        ? state.selectedKeys.filter((k) => k !== idx)
        : [...state.selectedKeys, idx];
      state.selectedKeys = next;
      state.selectedKey = next.length > 0 ? next[next.length - 1] : null;
      state.isListening = false;
    },
    setListening: (state, action: PayloadAction<boolean>) => {
      state.isListening = action.payload && state.selectedKeys.length > 0;
    },
    saveKeymapSuccess: (
      state,
      action: PayloadAction<{
        layers: Layer[];
        devicePath: string;
        recordHistory?: boolean;
      }>,
    ) => {
      const {layers, devicePath, recordHistory = false} = action.payload;
      if (recordHistory) {
        recordHistorySnapshot(
          state.historyMap,
          devicePath,
          state.rawDeviceMap[devicePath],
        );
      }
      state.rawDeviceMap[devicePath] = cloneLayers(layers);
    },
    setKey: (
      state,
      action: PayloadAction<{
        devicePath: string;
        keymapIndex: number;
        value: number;
        recordHistory?: boolean;
      }>,
    ) => {
      const {
        keymapIndex,
        value,
        devicePath,
        recordHistory = true,
      } = action.payload;
      const {selectedLayerIndex} = state;

      if (recordHistory) {
        recordHistorySnapshot(
          state.historyMap,
          devicePath,
          state.rawDeviceMap[devicePath],
        );
      }
      state.rawDeviceMap[devicePath][selectedLayerIndex].keymap[keymapIndex] =
        value;
    },
    applyUndoSnapshot: (state, action: PayloadAction<{devicePath: string}>) => {
      const {devicePath} = action.payload;
      const history = state.historyMap[devicePath];
      const current = state.rawDeviceMap[devicePath];
      if (!history || history.past.length === 0 || !current) {
        return;
      }
      const previous = history.past[history.past.length - 1];
      history.past = history.past.slice(0, -1);
      history.future = [...history.future, cloneLayers(current)];
      state.rawDeviceMap[devicePath] = cloneLayers(previous);
    },
    applyRedoSnapshot: (state, action: PayloadAction<{devicePath: string}>) => {
      const {devicePath} = action.payload;
      const history = state.historyMap[devicePath];
      const current = state.rawDeviceMap[devicePath];
      if (!history || history.future.length === 0 || !current) {
        return;
      }
      const next = history.future[history.future.length - 1];
      history.future = history.future.slice(0, -1);
      history.past = [...history.past, cloneLayers(current)];
      state.rawDeviceMap[devicePath] = cloneLayers(next);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(selectDevice, (state) => {
      state.selectedKey = null;
      state.selectedKeys = [];
      state.isListening = false;
    });
  },
});

export const {
  setNumberOfLayers,
  setLayer,
  loadLayerSuccess,
  clearSelectedKey,
  setKey,
  updateSelectedKey,
  setKeySelection,
  toggleSelectedKey,
  setListening,
  saveKeymapSuccess,
  setConfigureKeyboardIsSelectable,
  setSelectedPaletteColor,
  applyUndoSnapshot,
  applyRedoSnapshot,
} = keymapSlice.actions;

export default keymapSlice.reducer;

export const loadKeymapFromDevice =
  (connectedDevice: ConnectedDevice): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const {path, vendorProductId, requiredDefinitionVersion} = connectedDevice;
    const loadedLayers = state.keymap.rawDeviceMap[path];
    if (
      loadedLayers &&
      loadedLayers.length > 0 &&
      loadedLayers.every((layer) => layer.isLoaded)
    ) {
      return;
    }

    const api = getSelectedKeyboardAPI(state) ?? new KeyboardAPI(path);

    const numberOfLayers = await api.getLayerCount();
    dispatch(setNumberOfLayers(numberOfLayers));

    const {matrix} =
      getDefinitions(state)[vendorProductId][requiredDefinitionVersion];

    for (var layerIndex = 0; layerIndex < numberOfLayers; layerIndex++) {
      const keymap = await api.readRawMatrix(matrix, layerIndex);
      dispatch(loadLayerSuccess({layerIndex, keymap, devicePath: path}));
    }
  };

// TODO: why isn't this keymap of type Keymap i.e. number[]?
// TODO: should this be using the current selected device? not sure
export const saveRawKeymapToDevice =
  (
    keymap: number[][],
    connectedDevice: ConnectedDevice,
    recordHistory = true,
  ): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const {path} = connectedDevice;
    const definition = getSelectedDefinition(state);
    if (!path || !definition) {
      return;
    }

    const layers = keymap.map((layer) => ({
      keymap: [...layer],
      isLoaded: true,
    }));

    if (isOfflineDevicePath(path)) {
      saveOfflineDraft({layers: keymap.map((l) => [...l])});
      dispatch(saveKeymapSuccess({layers, devicePath: path, recordHistory}));
      return;
    }

    const api = getSelectedKeyboardAPI(state);
    if (!api) {
      return;
    }

    const {matrix} = definition;

    await api.writeRawMatrix(matrix, keymap);
    dispatch(saveKeymapSuccess({layers, devicePath: path, recordHistory}));
  };

export const updateKey =
  (keyIndex: number, value: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const keys = getSelectedKeyDefinitions(state);
    const connectedDevice = getSelectedConnectedDevice(state);
    const selectedDefinition = getSelectedDefinition(state);
    if (!connectedDevice || !keys || !selectedDefinition) {
      return;
    }

    const selectedLayerIndex = getSelectedLayerIndex(state);
    const {path} = connectedDevice;
    const {row, col} = keys[keyIndex];
    const {matrix} = selectedDefinition;
    const keymapIndex = row * matrix.cols + col;

    if (isOfflineDevicePath(path)) {
      dispatch(setKey({keymapIndex, value, devicePath: path}));
      const updatedLayers = getSelectedRawLayers(getState()).map((l) => [
        ...l.keymap,
      ]);
      saveOfflineDraft({layers: updatedLayers});
      return;
    }

    const api = getSelectedKeyboardAPI(state);
    if (!api) {
      return;
    }

    await api.setKey(selectedLayerIndex, row, col, value);
    dispatch(setKey({keymapIndex, value, devicePath: path}));
  };

export const updateKeysBatch =
  (keyIndices: number[], value: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const keys = getSelectedKeyDefinitions(state);
    const connectedDevice = getSelectedConnectedDevice(state);
    const selectedDefinition = getSelectedDefinition(state);
    const rawLayers = getSelectedRawLayers(state);
    const selectedLayerIndex = getSelectedLayerIndex(state);
    const unique = Array.from(new Set(keyIndices)).filter(
      (idx) => keys && idx >= 0 && idx < keys.length,
    );
    if (
      !connectedDevice ||
      !keys ||
      !selectedDefinition ||
      !rawLayers[selectedLayerIndex] ||
      unique.length === 0
    ) {
      return;
    }

    if (unique.length === 1) {
      await dispatch(updateKey(unique[0], value));
      return;
    }

    const {cols} = selectedDefinition.matrix;
    const nextLayer = [...rawLayers[selectedLayerIndex].keymap];
    unique.forEach((idx) => {
      const {row, col} = keys[idx];
      nextLayer[row * cols + col] = value;
    });

    const nextKeymap = rawLayers.map((layer, idx) =>
      idx === selectedLayerIndex ? nextLayer : [...layer.keymap],
    );
    await dispatch(saveRawKeymapToDevice(nextKeymap, connectedDevice, true));
  };

export const swapKeys =
  (firstKeyIndex: number, secondKeyIndex: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const keys = getSelectedKeyDefinitions(state);
    const connectedDevice = getSelectedConnectedDevice(state);
    const selectedDefinition = getSelectedDefinition(state);
    const rawLayers = getSelectedRawLayers(state);
    const selectedLayerIndex = getSelectedLayerIndex(state);
    if (
      !connectedDevice ||
      !keys ||
      !selectedDefinition ||
      !rawLayers[selectedLayerIndex] ||
      firstKeyIndex === secondKeyIndex
    ) {
      return;
    }

    const firstKey = keys[firstKeyIndex];
    const secondKey = keys[secondKeyIndex];
    if (!firstKey || !secondKey) return;

    const {cols} = selectedDefinition.matrix;
    const firstMatrixIdx = firstKey.row * cols + firstKey.col;
    const secondMatrixIdx = secondKey.row * cols + secondKey.col;

    const nextLayer = [...rawLayers[selectedLayerIndex].keymap];
    const firstVal = nextLayer[firstMatrixIdx];
    const secondVal = nextLayer[secondMatrixIdx];
    nextLayer[firstMatrixIdx] = secondVal;
    nextLayer[secondMatrixIdx] = firstVal;

    const nextKeymap = rawLayers.map((layer, idx) =>
      idx === selectedLayerIndex ? nextLayer : [...layer.keymap],
    );
    await dispatch(saveRawKeymapToDevice(nextKeymap, connectedDevice, true));
  };

export const undoKeymap = (): AppThunk => async (dispatch, getState) => {
  const state = getState();
  const connectedDevice = getSelectedConnectedDevice(state);
  const definition = getSelectedDefinition(state);
  if (!connectedDevice || !definition) {
    return;
  }
  const {path} = connectedDevice;
  const history = state.keymap.historyMap[path];
  if (!history || history.past.length === 0) {
    return;
  }

  dispatch(applyUndoSnapshot({devicePath: path}));
  const restoredRaw = getSelectedRawLayers(getState()).map((l) => [...l.keymap]);
  if (isOfflineDevicePath(path)) {
    saveOfflineDraft({layers: restoredRaw});
    return;
  }
  const api = getSelectedKeyboardAPI(getState());
  if (api) {
    await api.writeRawMatrix(definition.matrix, restoredRaw);
  }
};

export const redoKeymap = (): AppThunk => async (dispatch, getState) => {
  const state = getState();
  const connectedDevice = getSelectedConnectedDevice(state);
  const definition = getSelectedDefinition(state);
  if (!connectedDevice || !definition) {
    return;
  }
  const {path} = connectedDevice;
  const history = state.keymap.historyMap[path];
  if (!history || history.future.length === 0) {
    return;
  }

  dispatch(applyRedoSnapshot({devicePath: path}));
  const restoredRaw = getSelectedRawLayers(getState()).map((l) => [...l.keymap]);
  if (isOfflineDevicePath(path)) {
    saveOfflineDraft({layers: restoredRaw});
    return;
  }
  const api = getSelectedKeyboardAPI(getState());
  if (api) {
    await api.writeRawMatrix(definition.matrix, restoredRaw);
  }
};

export const copyLayerToCurrent =
  (sourceLayerIndex: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    const rawLayers = getSelectedRawLayers(state);
    const targetLayerIndex = getSelectedLayerIndex(state);
    if (
      !connectedDevice ||
      !rawLayers[sourceLayerIndex] ||
      !rawLayers[targetLayerIndex] ||
      sourceLayerIndex === targetLayerIndex
    ) {
      return;
    }

    const nextKeymap = rawLayers.map((layer, idx) =>
      idx === targetLayerIndex
        ? [...rawLayers[sourceLayerIndex].keymap]
        : [...layer.keymap],
    );
    await dispatch(saveRawKeymapToDevice(nextKeymap, connectedDevice, true));
  };

export const clearCurrentLayer =
  (fillCode: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    const rawLayers = getSelectedRawLayers(state);
    const targetLayerIndex = getSelectedLayerIndex(state);
    const keys = getSelectedKeyDefinitions(state);
    const definition = getSelectedDefinition(state);
    if (
      !connectedDevice ||
      !definition ||
      !rawLayers[targetLayerIndex]
    ) {
      return;
    }

    const {cols} = definition.matrix;
    const nextLayer = [...rawLayers[targetLayerIndex].keymap];
    keys.forEach(({row, col}) => {
      nextLayer[row * cols + col] = fillCode;
    });

    const nextKeymap = rawLayers.map((layer, idx) =>
      idx === targetLayerIndex ? nextLayer : [...layer.keymap],
    );
    await dispatch(saveRawKeymapToDevice(nextKeymap, connectedDevice, true));
  };

export const resetOfflineLayerToDefault =
  (layerIndex?: number): AppThunk =>
  async (dispatch, getState) => {
    const state = getState();
    const connectedDevice = getSelectedConnectedDevice(state);
    const rawLayers = getSelectedRawLayers(state);
    const targetLayerIndex = layerIndex ?? getSelectedLayerIndex(state);
    if (!connectedDevice || !isOfflineDevicePath(connectedDevice.path)) {
      return;
    }
    const defaults = createDefaultQk61Layers();
    if (!defaults[targetLayerIndex] || !rawLayers[targetLayerIndex]) {
      return;
    }
    const nextKeymap = rawLayers.map((layer, idx) =>
      idx === targetLayerIndex ? defaults[targetLayerIndex] : [...layer.keymap],
    );
    await dispatch(saveRawKeymapToDevice(nextKeymap, connectedDevice, true));
  };

export const getConfigureKeyboardIsSelectable = (state: RootState) =>
  state.keymap.configureKeyboardIsSelectable;
export const getSelectedKey = (state: RootState) => state.keymap.selectedKey;
export const getSelectedKeys = (state: RootState) => state.keymap.selectedKeys;
export const getIsListening = (state: RootState) => state.keymap.isListening;
export const getRawDeviceMap = (state: RootState) => state.keymap.rawDeviceMap;
export const getNumberOfLayers = (state: RootState) =>
  state.keymap.numberOfLayers;
export const getSelectedLayerIndex = (state: RootState) =>
  state.keymap.selectedLayerIndex;
export const getSelected256PaletteColor = (state: RootState) =>
  state.keymap.selectedPaletteColor;
export const getSelectedPaletteColor = createSelector(
  getSelected256PaletteColor,
  ([hue, sat]) => {
    return [(360 * hue) / 255, sat / 255] as [number, number];
  },
);

export const getSelectedRawLayers = createSelector(
  getRawDeviceMap,
  getSelectedDevicePath,
  (rawDeviceMap, devicePath) => (devicePath && rawDeviceMap[devicePath]) || [],
);

export const getLoadProgress = createSelector(
  getSelectedRawLayers,
  getNumberOfLayers,
  (layers, layerCount) =>
    layers && layers.filter((layer) => layer.isLoaded).length / layerCount,
);

export const getSelectedRawLayer = createSelector(
  getSelectedRawLayers,
  getSelectedLayerIndex,
  (deviceLayers, layerIndex) => deviceLayers && deviceLayers[layerIndex],
);

export const getSelectedKeymaps = createSelector(
  getSelectedKeyDefinitions,
  getSelectedDefinition,
  getSelectedRawLayers,
  (keys, definition, layers) => {
    if (definition && layers) {
      const rawKeymaps = layers.map((layer) => layer.keymap);
      const {
        matrix: {cols},
      } = definition;
      return rawKeymaps.map((keymap) =>
        keys.map(({row, col}) => keymap[row * cols + col]),
      );
    }
    return undefined;
  },
);

export const getSelectedKeymap = createSelector(
  getSelectedKeymaps,
  getSelectedLayerIndex,
  (deviceLayers, layerIndex) => deviceLayers && deviceLayers[layerIndex],
);

export const getKeymapHistoryMap = (state: RootState) => state.keymap.historyMap;

export const getUndoCount = createSelector(
  getKeymapHistoryMap,
  getSelectedDevicePath,
  (historyMap, path) => (path && historyMap[path]?.past.length) || 0,
);

export const getRedoCount = createSelector(
  getKeymapHistoryMap,
  getSelectedDevicePath,
  (historyMap, path) => (path && historyMap[path]?.future.length) || 0,
);
