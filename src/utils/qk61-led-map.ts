export type RgbTuple = [number, number, number];

export const QK61_KEY_LED_COUNT = 61;
export const QK61_LOGO_LED_INDICES = [61, 62, 63] as const;

export function clampByte(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(255, Math.round(val)));
}

export function rgbToHex([r, g, b]: RgbTuple): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): RgbTuple | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function getContrastTextColor([r, g, b]: RgbTuple): string {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? '#14151a' : '#f4f6fb';
}

export type PerKeyPresetId =
  | 'heart'
  | 'ukraine'
  | 'gamer'
  | 'coding'
  | 'dark';

export type PerKeyPreset = {
  id: PerKeyPresetId;
  name: string;
  previewColor: string;
  build: () => RgbTuple[];
};

const fillKeys = (base: RgbTuple): RgbTuple[] =>
  Array.from({length: QK61_KEY_LED_COUNT}, () => [...base] as RgbTuple);

const paintIndices = (
  leds: RgbTuple[],
  indices: number[],
  color: RgbTuple,
): RgbTuple[] => {
  indices.forEach((idx) => {
    if (idx >= 0 && idx < leds.length) {
      leds[idx] = [...color];
    }
  });
  return leds;
};

/**
 * Key indices match `src/config/cidoo-qk61-v2.raw.json` (0..60) and
 * `g_led_config` in `SRGBmods/EpomakerQMK/keyboards/cidoo/qk61/v2/v2.c`.
 * Row 0: 0..13   (Esc, 1..0, -, =, Bksp)
 * Row 1: 14..27  (Tab, Q..P, [, ], \)
 * Row 2: 28..40  (Caps, A..', Enter)
 * Row 3: 41..52  (LShift, Z../, RShift)
 * Row 4: 53..60  (LCtl, LWin, LAlt, Space, RAlt, MO(1), RApp, RCtl)
 */
export function buildHeartPattern(): RgbTuple[] {
  const off: RgbTuple = [0, 0, 0];
  const outerHeart: RgbTuple = [255, 24, 112];
  const innerGlow: RgbTuple = [255, 90, 170];

  const leds = fillKeys(off);
  // Outer pink heart silhouette (all non-heart keys stay off)
  paintIndices(
    leds,
    [
      4, 5, 8, 9, // Row 0 top lobes (keys 4, 5 & 8, 9; gap at 6, 7)
      17, 18, 22, 23, // Row 1 sides (E, R, I, O)
      31, 32, 35, 36, // Row 2 taper (D, F, J, K)
      45, 46, 47, // Row 3 point (V, B, N)
    ],
    outerHeart,
  );
  // Soft bright pink inner core (T, Y, U, G, H)
  paintIndices(leds, [19, 20, 21, 33, 34], innerGlow);
  return leds;
}

export function buildUkrainePattern(): RgbTuple[] {
  const blue: RgbTuple = [0, 116, 255];
  const gold: RgbTuple = [255, 206, 0];
  const leds = fillKeys(gold);
  for (let i = 0; i <= 27; i++) {
    leds[i] = [...blue];
  }
  return leds;
}

export function buildGamerPattern(): RgbTuple[] {
  const base: RgbTuple = [20, 24, 34];
  const wasd: RgbTuple = [0, 224, 255];
  const utility: RgbTuple = [255, 148, 36];
  const leds = fillKeys(base);
  // W (16), A (29), S (30), D (31)
  paintIndices(leds, [16, 29, 30, 31], wasd);
  // Esc (0), 1..4 (1..4), Shift (41), Space (56), LCtl (53)
  paintIndices(leds, [0, 1, 2, 3, 4, 41, 53, 56], utility);
  return leds;
}

export function buildCodingZonesPattern(): RgbTuple[] {
  const alphas: RgbTuple = [228, 216, 204];
  const mods: RgbTuple = [84, 158, 255];
  const accents: RgbTuple = [245, 158, 128];
  const leds = fillKeys(alphas);
  // Perimeter modifiers
  paintIndices(
    leds,
    [13, 14, 27, 28, 41, 52, 53, 54, 55, 57, 58, 59, 60],
    mods,
  );
  // Esc & Enter accents
  paintIndices(leds, [0, 40], accents);
  return leds;
}

export function buildDarkCanvas(): RgbTuple[] {
  return fillKeys([18, 20, 26]);
}

export const PER_KEY_PRESETS: PerKeyPreset[] = [
  {
    id: 'heart',
    name: 'Heart',
    previewColor: '#ff2676',
    build: buildHeartPattern,
  },
  {
    id: 'ukraine',
    name: 'UA Flag',
    previewColor: '#0074ff',
    build: buildUkrainePattern,
  },
  {
    id: 'gamer',
    name: 'WASD Gaming',
    previewColor: '#00e0ff',
    build: buildGamerPattern,
  },
  {
    id: 'coding',
    name: 'Alphas & Mods',
    previewColor: '#549eff',
    build: buildCodingZonesPattern,
  },
  {
    id: 'dark',
    name: 'Dark Canvas',
    previewColor: '#262936',
    build: buildDarkCanvas,
  },
];

export const BRUSH_SWATCHES: {label: string; rgb: RgbTuple}[] = [
  {label: 'Heart Pink', rgb: [255, 38, 118]},
  {label: 'Soft Rose', rgb: [255, 132, 188]},
  {label: 'Crimson', rgb: [235, 32, 48]},
  {label: 'Ice Cyan', rgb: [0, 224, 255]},
  {label: 'Royal Blue', rgb: [0, 116, 255]},
  {label: 'Amber Gold', rgb: [255, 196, 24]},
  {label: 'Emerald', rgb: [38, 224, 124]},
  {label: 'Pure White', rgb: [248, 250, 255]},
  {label: 'Deep Night', rgb: [24, 12, 42]},
  {label: 'Off', rgb: [0, 0, 0]},
];
