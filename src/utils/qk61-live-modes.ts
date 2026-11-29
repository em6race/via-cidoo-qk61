import {
  buildHeartPattern,
  QK61_KEY_LED_COUNT,
  type RgbTuple,
} from './qk61-led-map';

export type AudioPaletteId = 'heart' | 'neon' | 'ocean';
export type PomodoroPhase = 'idle' | 'focus' | 'break' | 'done';

/**
 * 12 horizontal columns bottom-to-top ([row4, row3, row2, row1, row0])
 * mapped to physical 0..60 QK61 V2 key LED indices.
 */
export const AUDIO_BAND_COLUMNS: readonly (readonly number[])[] = [
  [53, 41, 28, 14, 0], // Col 0: LCtrl, LShift, Caps, Tab, Esc
  [54, 42, 29, 15, 1], // Col 1: LWin, Z, A, Q, 1
  [55, 43, 30, 16, 2], // Col 2: LAlt, X, S, W, 2
  [56, 44, 31, 17, 3], // Col 3: Space, C, D, E, 3
  [56, 45, 32, 18, 4], // Col 4: Space, V, F, R, 4
  [56, 46, 33, 19, 5], // Col 5: Space, B, G, T, 5
  [56, 47, 34, 20, 6], // Col 6: Space, N, H, Y, 6
  [56, 48, 35, 21, 7], // Col 7: Space, M, J, U, 7
  [57, 49, 36, 22, 8], // Col 8: RAlt, ,, K, I, 8
  [58, 50, 37, 23, 9], // Col 9: App, ., L, O, 9
  [59, 51, 38, 24, 10], // Col 10: RCtrl, /, ;, P, 0
  [60, 52, 40, 26, 13], // Col 11: Fn, RShift, Enter, ], Bspc
];

const AUDIO_PALETTES: Record<
  AudioPaletteId,
  readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple, RgbTuple]
> = {
  heart: [
    [95, 10, 65],
    [170, 14, 92],
    [255, 16, 110],
    [255, 70, 145],
    [255, 185, 215],
  ],
  neon: [
    [0, 145, 210],
    [0, 220, 190],
    [130, 65, 255],
    [235, 30, 185],
    [255, 175, 230],
  ],
  ocean: [
    [0, 75, 165],
    [0, 140, 235],
    [0, 215, 240],
    [95, 250, 220],
    [225, 255, 250],
  ],
};

/**
 * Converts 12 normalized energy levels (0..1) into a 61-key RGB frame.
 */
export function renderAudioSpectrumFrame(
  columnLevels01: readonly number[],
  palette: AudioPaletteId = 'heart',
): RgbTuple[] {
  const leds: RgbTuple[] = Array.from(
    {length: QK61_KEY_LED_COUNT},
    () => [0, 0, 0] as RgbTuple,
  );
  const colors = AUDIO_PALETTES[palette];

  for (let colIdx = 0; colIdx < AUDIO_BAND_COLUMNS.length; colIdx++) {
    const colKeys = AUDIO_BAND_COLUMNS[colIdx];
    const level = Math.max(0, Math.min(1, columnLevels01[colIdx] ?? 0));
    const litRows = Math.round(level * colKeys.length);

    for (let row = 0; row < litRows; row++) {
      const keyIdx = colKeys[row];
      if (keyIdx !== undefined) {
        // Spacebar (56) sits below multiple center columns; keep highest lit tier
        const nextColor = colors[row];
        const prev = leds[keyIdx];
        leds[keyIdx] = [
          Math.max(prev[0], nextColor[0]),
          Math.max(prev[1], nextColor[1]),
          Math.max(prev[2], nextColor[2]),
        ];
      }
    }
  }

  return leds;
}

/**
 * Extracts 12 smoothed band energy levels (0..1) from an AnalyserNode frequency buffer.
 */
export function extractAudioBandLevels(
  freqData: Uint8Array,
  previousLevels: number[],
): number[] {
  const bands = AUDIO_BAND_COLUMNS.length;
  const maxBin = Math.min(freqData.length, Math.max(24, Math.floor(freqData.length * 0.65)));
  const out = new Array<number>(bands).fill(0);

  for (let b = 0; b < bands; b++) {
    const startRatio = Math.pow(b / bands, 1.35);
    const endRatio = Math.pow((b + 1) / bands, 1.35);
    const startBin = Math.max(1, Math.floor(startRatio * maxBin));
    const endBin = Math.max(startBin + 1, Math.floor(endRatio * maxBin));

    let peak = 0;
    for (let i = startBin; i < endBin && i < freqData.length; i++) {
      if (freqData[i] > peak) {
        peak = freqData[i];
      }
    }
    const rawLevel = peak > 18 ? Math.min(1, (peak - 18) / 185) : 0;
    const prev = previousLevels[b] ?? 0;
    // Fast attack, smooth exponential decay
    out[b] = rawLevel >= prev ? rawLevel : Math.max(rawLevel, prev * 0.72);
  }

  return out;
}

/**
 * Renders the 1..0 number row as a live focus/break bar, flashing the Heart when done.
 */
export function renderPomodoroFrame(
  remainingRatio01: number,
  phase: PomodoroPhase,
  elapsedMs: number,
): RgbTuple[] {
  if (phase === 'done') {
    const pulseOn = Math.floor(elapsedMs / 550) % 2 === 0;
    if (!pulseOn) {
      return buildHeartPattern().map(
        ([r, g, b]): RgbTuple =>
          r > 0 || g > 0 || b > 0 ? [85, 4, 32] : [0, 0, 0],
      );
    }
    return buildHeartPattern();
  }

  const leds: RgbTuple[] = Array.from(
    {length: QK61_KEY_LED_COUNT},
    () => [0, 0, 0] as RgbTuple,
  );
  const clamped = Math.max(0, Math.min(1, remainingRatio01));

  // Esc (0) acts as phase badge
  leds[0] =
    phase === 'focus'
      ? [30, 145, 255]
      : phase === 'break'
        ? [0, 235, 135]
        : [145, 110, 255];

  // Number row keys 1..0 sit at indices 1..10
  const totalSlots = 10;
  const activeCount = Math.ceil(clamped * totalSlots);

  for (let i = 0; i < activeCount; i++) {
    const keyIdx = 1 + i;
    if (phase === 'break') {
      leds[keyIdx] = [0, 230, 140];
    } else if (clamped > 0.5) {
      leds[keyIdx] = [30, 225, 130];
    } else if (clamped > 0.2) {
      leds[keyIdx] = [255, 175, 20];
    } else {
      leds[keyIdx] = [255, 25, 85];
    }
  }

  // Soft Esc/Space breathing dot during active focus
  if (phase === 'focus') {
    const breath = Math.floor(elapsedMs / 1000) % 2 === 0;
    leds[56] = breath ? [25, 65, 120] : [10, 30, 65];
  }

  return leds;
}
