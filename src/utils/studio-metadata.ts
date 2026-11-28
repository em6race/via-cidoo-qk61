export type LightingScene = {
  id: string;
  name: string;
  builtIn?: boolean;
  backlight: {
    effect: number;
    brightness: number;
    speed: number;
    color: [number, number];
  };
  logo: {
    effect: number;
    brightness: number;
    speed: number;
    color: [number, number];
  };
};

export type MacroMetaEntry = {
  name: string;
  note?: string;
};

export type StudioMetadata = {
  layerNames: Record<number, string>;
  macroMeta: Record<number, MacroMetaEntry>;
  lightingScenes: LightingScene[];
  syncLogoWithBacklight: boolean;
  liveRgbPreviewEnabled: boolean;
};

const STORAGE_KEY = 'cidoo_qk61_studio_meta_v1';

export const DEFAULT_LAYER_NAMES: Record<number, string> = {
  0: 'Base',
  1: 'Fn',
  2: 'Mac',
  3: 'Custom',
};

const DEFAULT_STUDIO_META: StudioMetadata = {
  layerNames: {...DEFAULT_LAYER_NAMES},
  macroMeta: {},
  lightingScenes: [],
  syncLogoWithBacklight: false,
  liveRgbPreviewEnabled: true,
};

export function loadStudioMetadata(): StudioMetadata {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STUDIO_META,
        layerNames: {...DEFAULT_LAYER_NAMES},
        macroMeta: {},
        lightingScenes: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudioMetadata>;
    return {
      layerNames: {
        ...DEFAULT_LAYER_NAMES,
        ...(parsed.layerNames || {}),
      },
      macroMeta: parsed.macroMeta || {},
      lightingScenes: Array.isArray(parsed.lightingScenes)
        ? parsed.lightingScenes
        : [],
      syncLogoWithBacklight: Boolean(parsed.syncLogoWithBacklight),
      liveRgbPreviewEnabled:
        parsed.liveRgbPreviewEnabled === undefined
          ? true
          : Boolean(parsed.liveRgbPreviewEnabled),
    };
  } catch {
    return {
      ...DEFAULT_STUDIO_META,
      layerNames: {...DEFAULT_LAYER_NAMES},
      macroMeta: {},
      lightingScenes: [],
    };
  }
}

export function saveStudioMetadata(meta: StudioMetadata): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch (err) {
    console.warn('Failed to persist studio metadata:', err);
  }
}
