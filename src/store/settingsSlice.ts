import {createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {
  MacroEditorSettings,
  Settings,
  TestKeyboardSoundsSettings,
} from '../types/types';
import type {PropertiesOfType} from '../types/generic-types';
import {getSettings, setSettings} from '../utils/device-store';
import type {RootState} from '.';
import {THEMES} from 'src/utils/themes';
import {makeSRGBTheme} from 'src/utils/keyboard-rendering';
import {updateCSSVariables} from 'src/utils/color-math';
import {webGLIsAvailable} from 'src/utils/test-webgl';
import {
  DEFAULT_LAYER_NAMES,
  LightingScene,
  loadStudioMetadata,
  MacroMetaEntry,
  saveStudioMetadata,
  StudioMetadata,
} from 'src/utils/studio-metadata';
import type {RgbTuple} from 'src/utils/qk61-led-map';

// TODO: why are these settings mixed? Is it because we only want some of them cached? SHould we rename to "CachedSettings"?
type SettingsState = Settings & {
  isTestMatrixEnabled: boolean;
  allowGlobalHotKeys: boolean;
  studio: StudioMetadata;
};

const initialState: SettingsState = {
  ...getSettings(),
  isTestMatrixEnabled: false,
  allowGlobalHotKeys: false,
  studio: loadStudioMetadata(),
};

const toggleBool = (
  state: SettingsState,
  key: keyof PropertiesOfType<SettingsState, boolean>,
) => {
  state[key] = !state[key];
  setSettings(state);
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleFastRemap: (state) => {
      toggleBool(state, 'disableFastRemap');
    },
    updateShowSliderValuesMode: (
      state,
      action: PayloadAction<
        'Slider Only' | 'Slider & Show Value' | 'Slider & Input Field'
      >,
    ) => {
      state.ShowSliderValuesMode = action.payload;
      setSettings(state);
    },
    toggleThemeMode: (state) => {
      const newThemeMode = state.themeMode === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.themeMode = newThemeMode;
      state.themeMode = newThemeMode;
      updateCSSVariables(state.themeName as keyof typeof THEMES, newThemeMode);
      setSettings(state);
    },
    updateRenderMode: (state, action: PayloadAction<'3D' | '2D'>) => {
      state.renderMode = action.payload;
      setSettings(state);
    },
    updateThemeName: (state, action: PayloadAction<string>) => {
      state.themeName = action.payload;
      updateCSSVariables(
        state.themeName as keyof typeof THEMES,
        state.themeMode,
      );
      setSettings(state);
    },
    setTestMatrixEnabled: (state, action: PayloadAction<boolean>) => {
      state.isTestMatrixEnabled = action.payload;
    },
    setMacroEditorSettings: (
      state,
      action: PayloadAction<Partial<MacroEditorSettings>>,
    ) => {
      const macroEditor = {
        ...state.macroEditor,
        ...action.payload,
      };
      state.macroEditor = macroEditor;
      setSettings(state);
    },
    setTestKeyboardSoundsSettings: (
      state,
      action: PayloadAction<Partial<TestKeyboardSoundsSettings>>,
    ) => {
      const testKeyboardSoundsSettings = {
        ...state.testKeyboardSoundsSettings,
        ...action.payload,
      };
      state.testKeyboardSoundsSettings = testKeyboardSoundsSettings;
      setSettings(state);
    },
    disableGlobalHotKeys: (state) => {
      state.allowGlobalHotKeys = false;
    },
    enableGlobalHotKeys: (state) => {
      state.allowGlobalHotKeys = true;
    },
    updateHostKeyboardLayout: (state, action: PayloadAction<string>) => {
      state.hostKeyboardLayout = action.payload;
      setSettings(state);
    },
    updateStageHeight: (state, action: PayloadAction<number | null>) => {
      state.stageHeight = action.payload;
      setSettings(state);
    },
    setLayerName: (
      state,
      action: PayloadAction<{layerIndex: number; name: string}>,
    ) => {
      const {layerIndex, name} = action.payload;
      const trimmed = name.trim();
      if (trimmed) {
        state.studio.layerNames[layerIndex] = trimmed;
      } else {
        delete state.studio.layerNames[layerIndex];
      }
      saveStudioMetadata(state.studio);
    },
    setMacroMeta: (
      state,
      action: PayloadAction<{macroIndex: number; meta: MacroMetaEntry}>,
    ) => {
      const {macroIndex, meta} = action.payload;
      const trimmedName = meta.name.trim();
      const trimmedNote = meta.note?.trim();
      if (!trimmedName && !trimmedNote) {
        delete state.studio.macroMeta[macroIndex];
      } else {
        state.studio.macroMeta[macroIndex] = {
          name: trimmedName,
          ...(trimmedNote ? {note: trimmedNote} : {}),
        };
      }
      saveStudioMetadata(state.studio);
    },
    saveLightingScene: (state, action: PayloadAction<LightingScene>) => {
      const idx = state.studio.lightingScenes.findIndex(
        (s) => s.id === action.payload.id,
      );
      if (idx >= 0) {
        state.studio.lightingScenes[idx] = action.payload;
      } else {
        state.studio.lightingScenes.push(action.payload);
      }
      saveStudioMetadata(state.studio);
    },
    deleteLightingScene: (state, action: PayloadAction<string>) => {
      state.studio.lightingScenes = state.studio.lightingScenes.filter(
        (s) => s.id !== action.payload,
      );
      saveStudioMetadata(state.studio);
    },
    setSyncLogoWithBacklight: (state, action: PayloadAction<boolean>) => {
      state.studio.syncLogoWithBacklight = action.payload;
      saveStudioMetadata(state.studio);
    },
    setLiveRgbPreviewEnabled: (state, action: PayloadAction<boolean>) => {
      state.studio.liveRgbPreviewEnabled = action.payload;
      saveStudioMetadata(state.studio);
    },
    setPerKeyPattern: (state, action: PayloadAction<RgbTuple[]>) => {
      state.studio.perKeyPattern = action.payload.map((c) => [...c] as RgbTuple);
      saveStudioMetadata(state.studio);
    },
    setPerKeySingleKey: (
      state,
      action: PayloadAction<{index: number; color: RgbTuple}>,
    ) => {
      const {index, color} = action.payload;
      if (index >= 0 && index < state.studio.perKeyPattern.length) {
        state.studio.perKeyPattern[index] = [...color];
        saveStudioMetadata(state.studio);
      }
    },
    importStudioMetadata: (
      state,
      action: PayloadAction<Partial<StudioMetadata>>,
    ) => {
      const incoming = action.payload;
      if (incoming.layerNames) {
        state.studio.layerNames = {
          ...DEFAULT_LAYER_NAMES,
          ...incoming.layerNames,
        };
      }
      if (incoming.macroMeta) {
        state.studio.macroMeta = incoming.macroMeta;
      }
      if (Array.isArray(incoming.lightingScenes)) {
        state.studio.lightingScenes = incoming.lightingScenes;
      }
      if (Array.isArray(incoming.perKeyPattern)) {
        state.studio.perKeyPattern = incoming.perKeyPattern.map(
          (c) => [...c] as RgbTuple,
        );
      }
      saveStudioMetadata(state.studio);
    },
  },
});

export const {
  toggleFastRemap,
  updateShowSliderValuesMode,
  setTestMatrixEnabled,
  setTestKeyboardSoundsSettings,
  setMacroEditorSettings,
  toggleThemeMode,
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  updateRenderMode,
  updateThemeName,
  updateHostKeyboardLayout,
  updateStageHeight,
  setLayerName,
  setMacroMeta,
  saveLightingScene,
  deleteLightingScene,
  setSyncLogoWithBacklight,
  setLiveRgbPreviewEnabled,
  setPerKeyPattern,
  setPerKeySingleKey,
  importStudioMetadata,
} = settingsSlice.actions;

export default settingsSlice.reducer;

export const getDisableFastRemap = (state: RootState) =>
  state.settings.disableFastRemap;
export const getShowSliderValuesMode = (state: RootState) =>
  webGLIsAvailable ? state.settings.ShowSliderValuesMode : 'Slider Only';
export const getIsTestMatrixEnabled = (state: RootState) =>
  state.settings.isTestMatrixEnabled;
export const getMacroEditorSettings = (state: RootState) =>
  state.settings.macroEditor;
export const getTestKeyboardSoundsSettings = (state: RootState) =>
  state.settings.testKeyboardSoundsSettings;
export const getRenderMode = (state: RootState) =>
  webGLIsAvailable ? state.settings.renderMode : '2D';
export const getThemeMode = (state: RootState) => state.settings.themeMode;
export const getThemeName = (state: RootState) => state.settings.themeName;
export const getSelectedTheme = createSelector(getThemeName, (themeName) => {
  return THEMES[themeName as keyof typeof THEMES];
});

export const getSelectedSRGBTheme = createSelector(
  getSelectedTheme,
  (selectedTheme) => {
    return makeSRGBTheme(selectedTheme);
  },
);

export const getHostKeyboardLayout = (state: RootState) =>
  state.settings.hostKeyboardLayout;
export const getStageHeight = (state: RootState) =>
  state.settings.stageHeight ?? null;
export const getLayerNames = (state: RootState) =>
  state.settings.studio.layerNames;
export const getMacroMetaMap = (state: RootState) =>
  state.settings.studio.macroMeta;
export const getCustomLightingScenes = (state: RootState) =>
  state.settings.studio.lightingScenes;
export const getSyncLogoWithBacklight = (state: RootState) =>
  state.settings.studio.syncLogoWithBacklight;
export const getLiveRgbPreviewEnabled = (state: RootState) =>
  state.settings.studio.liveRgbPreviewEnabled;
export const getPerKeyPattern = (state: RootState) =>
  state.settings.studio.perKeyPattern;
