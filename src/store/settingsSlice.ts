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
import {DefinitionVersion} from '@the-via/reader';
import {
  LightingScene,
  loadStudioMetadata,
  MacroMetaEntry,
  saveStudioMetadata,
  StudioMetadata,
} from 'src/utils/studio-metadata';

// TODO: why are these settings mixed? Is it because we only want some of them cached? SHould we rename to "CachedSettings"?
type SettingsState = Settings & {
  isTestMatrixEnabled: boolean;
  restartRequired: boolean;
  allowGlobalHotKeys: boolean;
  showDesignTabConfirmationNotice: boolean;
  studio: StudioMetadata;
};

const initialState: SettingsState = {
  ...getSettings(),
  isTestMatrixEnabled: false,
  restartRequired: false,
  allowGlobalHotKeys: false,
  showDesignTabConfirmationNotice: false,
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
    toggleCreatorMode: (state) => {
      toggleBool(state, 'showDesignTab');
    },
    toggleConsoleTab: (state) => {
      toggleBool(state, 'showConsoleTab');
    },
    setShowDesignTab: (state, action: PayloadAction<boolean>) => {
      state.showDesignTab = action.payload;
      setSettings(state);
    },
    setShowDesignTabConfirmationNotice: (state, action: PayloadAction<boolean>) => {
      state.showDesignTabConfirmationNotice = action.payload;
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
    updateDesignDefinitionVersion: (
      state,
      action: PayloadAction<DefinitionVersion>,
    ) => {
      state.designDefinitionVersion = action.payload;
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
  },
});

export const {
  toggleFastRemap,
  updateShowSliderValuesMode,
  toggleCreatorMode,
  toggleConsoleTab,
  setShowDesignTab,
  setTestMatrixEnabled,
  setShowDesignTabConfirmationNotice,
  setTestKeyboardSoundsSettings,
  setMacroEditorSettings,
  toggleThemeMode,
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  updateRenderMode,
  updateThemeName,
  updateDesignDefinitionVersion,
  updateHostKeyboardLayout,
  updateStageHeight,
  setLayerName,
  setMacroMeta,
  saveLightingScene,
  deleteLightingScene,
  setSyncLogoWithBacklight,
  setLiveRgbPreviewEnabled,
} = settingsSlice.actions;

export default settingsSlice.reducer;

export const getDesignDefinitionVersion = (state: RootState) =>
  state.settings.designDefinitionVersion;
export const getAllowGlobalHotKeys = (state: RootState) =>
  state.settings.allowGlobalHotKeys;
export const getDisableFastRemap = (state: RootState) =>
  state.settings.disableFastRemap;
export const getShowSliderValuesMode = (state: RootState) =>
  webGLIsAvailable ? state.settings.ShowSliderValuesMode : 'Slider Only';
export const getShowDesignTab = (state: RootState) =>
  state.settings.showDesignTab;
export const getShowConsoleTab = (state: RootState) =>
  state.settings.showConsoleTab;
export const getShowDesignTabConfirmationNotice = (state: RootState) =>
  state.settings.showDesignTabConfirmationNotice;
export const getRestartRequired = (state: RootState) =>
  state.settings.restartRequired;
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
