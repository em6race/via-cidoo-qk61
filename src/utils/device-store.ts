import {current} from '@reduxjs/toolkit';
import {
  DefinitionVersionMap,
  getTheme,
  KeyboardDictionary,
  ThemeDefinition,
} from '@the-via/reader';
import {TestKeyboardSoundsMode} from 'src/components/void/test-keyboard-sounds';
import {THEMES} from 'src/utils/themes';
import {Store} from '../shims/via-app-store';
import type {
  AuthorizedDevice,
  DefinitionIndex,
  Settings,
  VendorProductIdMap,
} from '../types/types';
import {
  CIDOO_QK61_V2_VIA_DEFINITION,
  CIDOO_QK61_V2_VPID,
} from 'src/config/cidoo-qk61-v2';

const builtInDefinitions = {
  [CIDOO_QK61_V2_VPID]: {
    v3: CIDOO_QK61_V2_VIA_DEFINITION,
  },
} as unknown as KeyboardDictionary;

const builtInSupportedIds: VendorProductIdMap = {
  [CIDOO_QK61_V2_VPID]: {
    v2: false,
    v3: true,
  },
};

let deviceStore: Store;
const defaultStoreData = {
  definitionIndex: {
    generatedAt: -1,
    hash: 'CIDOO_QK61_V2',
    version: '3.0.0',
    theme: getTheme(),
    accentColor: '#ad7070',
    supportedVendorProductIdMap: builtInSupportedIds,
  },
  definitions: builtInDefinitions,
  settings: {
    disableFastRemap: false,
    ShowSliderValuesMode: 'Slider Only' as const,
    renderMode: '2D' as const,
    themeMode: 'dark' as const,
    themeName: 'OLIVIA_DARK',
    hostKeyboardLayout: 'keymap_us',
    stageHeight: null as number | null,
    macroEditor: {
      smartOptimizeEnabled: true,
      recordDelaysEnabled: false,
      tapEnterAtEOMEnabled: false,
    },
    testKeyboardSoundsSettings: {
      isEnabled: true,
      volume: 100,
      waveform: 'sine' as const,
      mode: TestKeyboardSoundsMode.WickiHayden,
      transpose: 0,
    },
  },
};

function initDeviceStore() {
  deviceStore = new Store(defaultStoreData);
}

initDeviceStore();

export async function syncStore(): Promise<DefinitionIndex> {
  const index: DefinitionIndex = {
    generatedAt: Date.now(),
    hash: 'CIDOO_QK61_V2',
    version: '3.0.0',
    theme: getTheme(),
    supportedVendorProductIdMap: builtInSupportedIds,
  };
  deviceStore.set('definitionIndex', index);
  deviceStore.set('definitions', builtInDefinitions);
  return index;
}

export const getMissingDefinition = async <
  K extends keyof DefinitionVersionMap,
>(
  _device: AuthorizedDevice,
  version: K,
): Promise<[DefinitionVersionMap[K], K]> => {
  return [CIDOO_QK61_V2_VIA_DEFINITION as DefinitionVersionMap[K], version];
};

export const getSupportedIdsFromStore = (): VendorProductIdMap => builtInSupportedIds;

export const getDefinitionsFromStore = (): KeyboardDictionary => builtInDefinitions;

export const getThemeFromStore = (): ThemeDefinition =>
  THEMES[getThemeNameFromStore() as keyof typeof THEMES] ||
  deviceStore.get('definitionIndex')?.theme;

export const getThemeModeFromStore = (): 'dark' | 'light' => {
  return deviceStore.get('settings')?.themeMode;
};

export const getThemeNameFromStore = () => {
  return deviceStore.get('settings')?.themeName;
};

export const getSettings = (): Settings => deviceStore.get('settings');

export const setSettings = (settings: Settings) => {
  deviceStore.set('settings', current(settings));
};
