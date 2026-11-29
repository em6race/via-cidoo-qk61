export type StudioMode = 'remap' | 'rgb' | 'macros' | 'profiles' | 'tester';

export type RemapTab = 'actions' | 'holdTap' | 'tapDance' | 'combos' | 'response';
export type RgbTab = 'global' | 'perKey' | 'scenes';
export type UtilityDrawer = 'firmware' | 'manual' | null;

export const KEY_GROUPS = {
  wasd: [16, 29, 30, 31],
  numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  mods: [41, 52, 53, 54, 55, 57, 58, 59, 60],
  letters: [
    15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 29, 30, 31, 32, 33, 34, 35, 36, 37,
    42, 43, 44, 45, 46, 47, 48,
  ],
  all: Array.from({length: 61}, (_, i) => i),
} as const;
