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
import {
  getStoredActiveProfileId,
  loadStudioBehaviors,
  loadStudioProfiles,
  saveStudioBehaviors,
  saveStudioProfiles,
  setStoredActiveProfileId,
  type StudioBehaviorConfig,
  type StudioProfile,
} from 'src/utils/studio-profiles';
import type {
  StudioComboSlot,
  StudioDebounceMode,
  StudioTapDanceSlot,
} from 'src/utils/keyboard-api';
import type {RgbTuple} from 'src/utils/qk61-led-map';

const STUDIO_KEYCAP_THEME = {
  alpha: {c: '#1E232E', t: '#F3F4F6'},
  mod: {c: '#161A23', t: '#9CA3AF'},
  accent: {c: '#262E3F', t: '#F3F4F6'},
};

// TODO: why are these settings mixed? Is it because we only want some of them cached? SHould we rename to "CachedSettings"?
type SettingsState = Settings & {
  isTestMatrixEnabled: boolean;
  allowGlobalHotKeys: boolean;
  layerHighlightEnabled: boolean;
  studio: StudioMetadata;
  behaviors: StudioBehaviorConfig;
  profiles: StudioProfile[];
  activeProfileId: string | null;
};

const initialState: SettingsState = {
  ...getSettings(),
  isTestMatrixEnabled: false,
  allowGlobalHotKeys: false,
  layerHighlightEnabled: false,
  studio: loadStudioMetadata(),
  behaviors: loadStudioBehaviors(),
  profiles: loadStudioProfiles(),
  activeProfileId: getStoredActiveProfileId(),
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
    setLayerHighlightEnabled: (state, action: PayloadAction<boolean>) => {
      state.layerHighlightEnabled = action.payload;
    },
    setBehaviorTiming: (
      state,
      action: PayloadAction<{
        tappingTermMs?: number;
        comboTermMs?: number;
        debounceMode?: StudioDebounceMode;
        debounceMs?: number;
      }>,
    ) => {
      if (action.payload.tappingTermMs !== undefined) {
        state.behaviors.tappingTermMs = Math.max(
          80,
          Math.min(500, Math.round(action.payload.tappingTermMs)),
        );
      }
      if (action.payload.comboTermMs !== undefined) {
        state.behaviors.comboTermMs = Math.max(
          20,
          Math.min(120, Math.round(action.payload.comboTermMs)),
        );
      }
      if (action.payload.debounceMode !== undefined) {
        state.behaviors.debounceMode =
          action.payload.debounceMode === 1 ? 1 : 0;
      }
      if (action.payload.debounceMs !== undefined) {
        state.behaviors.debounceMs = Math.max(
          1,
          Math.min(25, Math.round(action.payload.debounceMs)),
        );
      }
      saveStudioBehaviors(state.behaviors);
    },
    setTapDanceSlotLocal: (
      state,
      action: PayloadAction<StudioTapDanceSlot>,
    ) => {
      const idx = action.payload.slot;
      if (idx >= 0 && idx < state.behaviors.tapDanceSlots.length) {
        state.behaviors.tapDanceSlots[idx] = {...action.payload};
        saveStudioBehaviors(state.behaviors);
      }
    },
    setComboSlotLocal: (state, action: PayloadAction<StudioComboSlot>) => {
      const idx = action.payload.slot;
      if (idx >= 0 && idx < state.behaviors.comboSlots.length) {
        state.behaviors.comboSlots[idx] = {...action.payload};
        saveStudioBehaviors(state.behaviors);
      }
    },
    importBehaviorConfig: (
      state,
      action: PayloadAction<Partial<StudioBehaviorConfig>>,
    ) => {
      const inc = action.payload;
      if (typeof inc.tappingTermMs === 'number') {
        state.behaviors.tappingTermMs = Math.max(
          80,
          Math.min(500, Math.round(inc.tappingTermMs)),
        );
      }
      if (typeof inc.comboTermMs === 'number') {
        state.behaviors.comboTermMs = Math.max(
          20,
          Math.min(120, Math.round(inc.comboTermMs)),
        );
      }
      if (inc.debounceMode === 0 || inc.debounceMode === 1) {
        state.behaviors.debounceMode = inc.debounceMode;
      }
      if (typeof inc.debounceMs === 'number') {
        state.behaviors.debounceMs = Math.max(
          1,
          Math.min(25, Math.round(inc.debounceMs)),
        );
      }
      if (Array.isArray(inc.tapDanceSlots)) {
        state.behaviors.tapDanceSlots = state.behaviors.tapDanceSlots.map(
          (slotDef, i) => inc.tapDanceSlots?.[i] ?? slotDef,
        );
      }
      if (Array.isArray(inc.comboSlots)) {
        state.behaviors.comboSlots = state.behaviors.comboSlots.map(
          (slotDef, i) => inc.comboSlots?.[i] ?? slotDef,
        );
      }
      saveStudioBehaviors(state.behaviors);
    },
    upsertStudioProfile: (state, action: PayloadAction<StudioProfile>) => {
      const idx = state.profiles.findIndex((p) => p.id === action.payload.id);
      if (idx >= 0) {
        state.profiles[idx] = action.payload;
      } else {
        state.profiles.unshift(action.payload);
      }
      state.activeProfileId = action.payload.id;
      saveStudioProfiles(state.profiles);
      setStoredActiveProfileId(action.payload.id);
    },
    deleteStudioProfile: (state, action: PayloadAction<string>) => {
      state.profiles = state.profiles.filter((p) => p.id !== action.payload);
      if (state.activeProfileId === action.payload) {
        state.activeProfileId = null;
        setStoredActiveProfileId(null);
      }
      saveStudioProfiles(state.profiles);
    },
    renameStudioProfile: (
      state,
      action: PayloadAction<{id: string; name: string}>,
    ) => {
      const target = state.profiles.find((p) => p.id === action.payload.id);
      const next = action.payload.name.trim();
      if (target && next) {
        target.name = next;
        target.updatedAt = Date.now();
        saveStudioProfiles(state.profiles);
      }
    },
    setActiveProfileId: (state, action: PayloadAction<string | null>) => {
      state.activeProfileId = action.payload;
      setStoredActiveProfileId(action.payload);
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
  setLayerHighlightEnabled,
  setBehaviorTiming,
  setTapDanceSlotLocal,
  setComboSlotLocal,
  importBehaviorConfig,
  upsertStudioProfile,
  deleteStudioProfile,
  renameStudioProfile,
  setActiveProfileId,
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
export const getRenderMode = (_state: RootState): '2D' | '3D' => '2D';
export const getThemeMode = (_state: RootState): 'light' | 'dark' => 'dark';
export const getThemeName = (state: RootState) => state.settings.themeName;
export const getSelectedTheme = createSelector(
  getThemeName,
  () => STUDIO_KEYCAP_THEME,
);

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
export const getLayerHighlightEnabled = (state: RootState) =>
  state.settings.layerHighlightEnabled;
export const getStudioBehaviors = (state: RootState) =>
  state.settings.behaviors;
export const getStudioProfiles = (state: RootState) =>
  state.settings.profiles;
export const getActiveProfileId = (state: RootState) =>
  state.settings.activeProfileId;
