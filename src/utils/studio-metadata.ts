import {
  buildHeartPattern,
  QK61_KEY_LED_COUNT,
  type RgbTuple,
} from './qk61-led-map';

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
  perKeyPattern: RgbTuple[];
};

const STORAGE_KEY = 'cidoo_qk61_studio_meta_v1';

export const DEFAULT_LAYER_NAMES: Record<number, string> = {
  0: 'Win Base',
  1: 'Mac Base',
  2: 'Win Fn',
  3: 'Mac Fn',
};

const DEFAULT_STUDIO_META: StudioMetadata = {
  layerNames: {...DEFAULT_LAYER_NAMES},
  macroMeta: {},
  lightingScenes: [],
  syncLogoWithBacklight: false,
  liveRgbPreviewEnabled: true,
  perKeyPattern: buildHeartPattern(),
};

function sanitizePerKeyPattern(raw: unknown): RgbTuple[] {
  if (!Array.isArray(raw) || raw.length !== QK61_KEY_LED_COUNT) {
    return buildHeartPattern();
  }
  return raw.map((item) => {
    if (
      Array.isArray(item) &&
      item.length >= 3 &&
      item.every((n) => typeof n === 'number' && Number.isFinite(n))
    ) {
      return [
        Math.max(0, Math.min(255, Math.round(item[0]))),
        Math.max(0, Math.min(255, Math.round(item[1]))),
        Math.max(0, Math.min(255, Math.round(item[2]))),
      ];
    }
    return [18, 20, 26];
  });
}

export function loadStudioMetadata(): StudioMetadata {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STUDIO_META,
        layerNames: {...DEFAULT_LAYER_NAMES},
        macroMeta: {},
        lightingScenes: [],
        perKeyPattern: buildHeartPattern(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudioMetadata>;
    const legacyNames =
      parsed.layerNames?.[0] === 'Base' &&
      parsed.layerNames?.[1] === 'Fn' &&
      parsed.layerNames?.[2] === 'Mac';
    return {
      layerNames: legacyNames
        ? {...DEFAULT_LAYER_NAMES}
        : {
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
      perKeyPattern: sanitizePerKeyPattern(parsed.perKeyPattern),
    };
  } catch {
    return {
      ...DEFAULT_STUDIO_META,
      layerNames: {...DEFAULT_LAYER_NAMES},
      macroMeta: {},
      lightingScenes: [],
      perKeyPattern: buildHeartPattern(),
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
