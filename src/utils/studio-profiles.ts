import type {
  StudioComboSlot,
  StudioDebounceMode,
  StudioTapDanceSlot,
} from './keyboard-api';
import type {RgbTuple} from './qk61-led-map';
import type {LightingScene, MacroMetaEntry} from './studio-metadata';

export type StudioBehaviorConfig = {
  tappingTermMs: number;
  comboTermMs: number;
  debounceMode?: StudioDebounceMode;
  debounceMs?: number;
  tapDanceSlots: StudioTapDanceSlot[];
  comboSlots: StudioComboSlot[];
};

export type StudioProfile = {
  id: string;
  name: string;
  updatedAt: number;
  layers: number[][];
  macros: string[];
  lighting: Record<string, number[]>;
  layerNames: Record<number, string>;
  macroMeta: Record<number, MacroMetaEntry>;
  lightingScenes: LightingScene[];
  perKeyPattern: RgbTuple[];
  syncLogoWithBacklight: boolean;
  behaviors?: StudioBehaviorConfig;
};

const PROFILES_KEY = 'cidoo_qk61_studio_profiles_v1';
const ACTIVE_PROFILE_KEY = 'cidoo_qk61_active_profile_v1';
const BEHAVIORS_KEY = 'cidoo_qk61_studio_behaviors_v1';

export function createDefaultTapDanceSlots(): StudioTapDanceSlot[] {
  return Array.from({length: 8}, (_, slot) => ({
    slot,
    enabled: false,
    tap: 0,
    hold: 0,
    doubleTap: 0,
  }));
}

export function createDefaultComboSlots(): StudioComboSlot[] {
  return Array.from({length: 8}, (_, slot) => ({
    slot,
    enabled: false,
    keyA: 0,
    keyB: 0,
    output: 0,
  }));
}

export function createDefaultBehaviorConfig(): StudioBehaviorConfig {
  return {
    tappingTermMs: 200,
    comboTermMs: 45,
    debounceMode: 0,
    debounceMs: 5,
    tapDanceSlots: createDefaultTapDanceSlots(),
    comboSlots: createDefaultComboSlots(),
  };
}

export function loadStudioBehaviors(): StudioBehaviorConfig {
  try {
    const raw = localStorage.getItem(BEHAVIORS_KEY);
    if (!raw) return createDefaultBehaviorConfig();
    const parsed = JSON.parse(raw) as Partial<StudioBehaviorConfig>;
    const defaults = createDefaultBehaviorConfig();
    return {
      tappingTermMs:
        typeof parsed.tappingTermMs === 'number'
          ? Math.max(80, Math.min(500, Math.round(parsed.tappingTermMs)))
          : defaults.tappingTermMs,
      comboTermMs:
        typeof parsed.comboTermMs === 'number'
          ? Math.max(20, Math.min(120, Math.round(parsed.comboTermMs)))
          : defaults.comboTermMs,
      debounceMode: parsed.debounceMode === 1 ? 1 : 0,
      debounceMs:
        typeof parsed.debounceMs === 'number'
          ? Math.max(1, Math.min(25, Math.round(parsed.debounceMs)))
          : defaults.debounceMs,
      tapDanceSlots: defaults.tapDanceSlots.map((slotDef, i) => {
        const src = parsed.tapDanceSlots?.[i];
        return src
          ? {
              slot: i,
              enabled: Boolean(src.enabled),
              tap: Number(src.tap) || 0,
              hold: Number(src.hold) || 0,
              doubleTap: Number(src.doubleTap) || 0,
            }
          : slotDef;
      }),
      comboSlots: defaults.comboSlots.map((slotDef, i) => {
        const src = parsed.comboSlots?.[i];
        return src
          ? {
              slot: i,
              enabled: Boolean(src.enabled),
              keyA: Number(src.keyA) || 0,
              keyB: Number(src.keyB) || 0,
              output: Number(src.output) || 0,
            }
          : slotDef;
      }),
    };
  } catch {
    return createDefaultBehaviorConfig();
  }
}

export function saveStudioBehaviors(cfg: StudioBehaviorConfig): void {
  try {
    localStorage.setItem(BEHAVIORS_KEY, JSON.stringify(cfg));
  } catch (err) {
    console.warn('Failed to save behaviors config:', err);
  }
}

export function loadStudioProfiles(): StudioProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudioProfiles(profiles: StudioProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.warn('Failed to save studio profiles:', err);
  }
}

export function getStoredActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function setStoredActiveProfileId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}
