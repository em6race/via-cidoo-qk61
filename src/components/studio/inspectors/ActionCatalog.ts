import {getByteForCode, getCodeForByte, getLabelForByte} from 'src/utils/key';
import {advancedStringToKeycode} from 'src/utils/advanced-keys';

export type ActionCategory =
  | 'all'
  | 'common'
  | 'media'
  | 'system'
  | 'layers'
  | 'shortcuts'
  | 'macros';

export type ActionTileDef = {
  code: string;
  label: string;
  sublabel?: string;
  category: Exclude<ActionCategory, 'all' | 'macros'>;
};

export const ACTION_CATALOG: ActionTileDef[] = [
  // Common / Standard non-alpha essentials & function keys
  {code: 'KC_ESC', label: 'Esc', category: 'common'},
  {code: 'KC_GRV', label: '` / ~', sublabel: 'Backtick', category: 'common'},
  {code: 'KC_GESC', label: 'Esc / ~', sublabel: 'Grave Esc', category: 'common'},
  {code: 'KC_BSPC', label: 'Backspace', category: 'common'},
  {code: 'KC_DEL', label: 'Delete', category: 'common'},
  {code: 'KC_INS', label: 'Insert', category: 'common'},
  {code: 'KC_PSCR', label: 'PrtScr', category: 'common'},
  {code: 'KC_HOME', label: 'Home', category: 'common'},
  {code: 'KC_END', label: 'End', category: 'common'},
  {code: 'KC_PGUP', label: 'Page Up', category: 'common'},
  {code: 'KC_PGDN', label: 'Page Down', category: 'common'},
  {code: 'KC_UP', label: 'Up ↑', category: 'common'},
  {code: 'KC_DOWN', label: 'Down ↓', category: 'common'},
  {code: 'KC_LEFT', label: 'Left ←', category: 'common'},
  {code: 'KC_RGHT', label: 'Right →', category: 'common'},
  ...Array.from({length: 12}, (_, i) => ({
    code: `KC_F${i + 1}`,
    label: `F${i + 1}`,
    category: 'common' as const,
  })),

  // Media
  {code: 'KC_MUTE', label: 'Mute', category: 'media'},
  {code: 'KC_VOLD', label: 'Vol -', category: 'media'},
  {code: 'KC_VOLU', label: 'Vol +', category: 'media'},
  {code: 'KC_MPLY', label: 'Play / Pause', category: 'media'},
  {code: 'KC_MPRV', label: 'Prev Track', category: 'media'},
  {code: 'KC_MNXT', label: 'Next Track', category: 'media'},
  {code: 'KC_MSTP', label: 'Stop', category: 'media'},
  {code: 'KC_BRID', label: 'Bright -', category: 'media'},
  {code: 'KC_BRIU', label: 'Bright +', category: 'media'},
  {code: 'KC_CALC', label: 'Calculator', category: 'media'},
  {code: 'KC_MYCM', label: 'Explorer', category: 'media'},
  {code: 'KC_MAIL', label: 'Mail', category: 'media'},

  // System & QK61
  {code: 'ST_SNAP', label: 'Snap Tap', sublabel: 'SOCD A/D W/S', category: 'system'},
  {code: 'CUSTOM(4)', label: 'USB Mode', sublabel: 'Wired', category: 'system'},
  {code: 'CUSTOM(0)', label: '2.4 GHz', sublabel: 'Dongle', category: 'system'},
  {code: 'CUSTOM(1)', label: 'BT 1', sublabel: 'Profile 1', category: 'system'},
  {code: 'CUSTOM(2)', label: 'BT 2', sublabel: 'Profile 2', category: 'system'},
  {code: 'CUSTOM(3)', label: 'BT 3', sublabel: 'Profile 3', category: 'system'},
  {code: 'CUSTOM(5)', label: 'Battery %', sublabel: 'Number LEDs', category: 'system'},
  {code: 'CUSTOM(6)', label: 'Win Lock', category: 'system'},
  {code: 'CUSTOM(7)', label: 'NKRO / 6KRO', category: 'system'},
  {code: 'RM_TOGG', label: 'RGB Toggle', category: 'system'},
  {code: 'RM_NEXT', label: 'RGB Next', category: 'system'},
  {code: 'CUSTOM(10)', label: 'Logo Toggle', category: 'system'},
  {code: 'CUSTOM(11)', label: 'Logo Mode', category: 'system'},
  {code: 'QK_CLEAR_EEPROM', label: 'Factory Reset', sublabel: 'Clear EEPROM', category: 'system'},

  // Layers
  {code: 'MO(1)', label: 'Hold L1', sublabel: 'MO(1)', category: 'layers'},
  {code: 'MO(2)', label: 'Fn · Hold L2', sublabel: 'MO(2)', category: 'layers'},
  {code: 'MO(3)', label: 'Fn · Hold L3', sublabel: 'MO(3)', category: 'layers'},
  {code: 'TO(0)', label: 'To L0', sublabel: 'Win Base', category: 'layers'},
  {code: 'TO(1)', label: 'To L1', sublabel: 'Mac Base', category: 'layers'},
  {code: 'TO(2)', label: 'To L2', sublabel: 'TO(2)', category: 'layers'},
  {code: 'TO(3)', label: 'To L3', sublabel: 'TO(3)', category: 'layers'},
  {code: 'TG(1)', label: 'Toggle L1', sublabel: 'TG(1)', category: 'layers'},
  {code: 'TG(2)', label: 'Toggle L2', sublabel: 'TG(2)', category: 'layers'},

  // Quick Shortcuts
  {code: 'LCTL(KC_C)', label: 'Ctrl + C', sublabel: 'Copy', category: 'shortcuts'},
  {code: 'LCTL(KC_V)', label: 'Ctrl + V', sublabel: 'Paste', category: 'shortcuts'},
  {code: 'LCTL(KC_X)', label: 'Ctrl + X', sublabel: 'Cut', category: 'shortcuts'},
  {code: 'LCTL(KC_Z)', label: 'Ctrl + Z', sublabel: 'Undo', category: 'shortcuts'},
  {code: 'LCTL(LSFT(KC_T))', label: 'Ctrl+Shift+T', sublabel: 'Reopen Tab', category: 'shortcuts'},
  {code: 'LALT(KC_TAB)', label: 'Alt + Tab', sublabel: 'Switch App', category: 'shortcuts'},
  {code: 'LALT(KC_F4)', label: 'Alt + F4', sublabel: 'Close Window', category: 'shortcuts'},
  {code: 'LGUI(KC_D)', label: 'Win + D', sublabel: 'Desktop', category: 'shortcuts'},
  {code: 'LGUI(LSFT(KC_S))', label: 'Win+Shift+S', sublabel: 'Screenshot', category: 'shortcuts'},
  {code: 'LCTL(LALT(KC_DEL))', label: 'Ctrl+Alt+Del', category: 'shortcuts'},
];

export const BEHAVIOR_KEY_OPTIONS: {label: string; code: string}[] = [
  {label: 'None (Disabled)', code: 'KC_NO'},
  {label: 'Esc', code: 'KC_ESC'},
  {label: 'Space', code: 'KC_SPC'},
  {label: 'Enter', code: 'KC_ENT'},
  {label: 'Tab', code: 'KC_TAB'},
  {label: 'Backspace', code: 'KC_BSPC'},
  {label: 'Delete', code: 'KC_DEL'},
  {label: 'Caps Lock', code: 'KC_CAPS'},
  {label: 'Grave (` / ~)', code: 'KC_GRV'},
  {label: 'Up ↑', code: 'KC_UP'},
  {label: 'Down ↓', code: 'KC_DOWN'},
  {label: 'Left ←', code: 'KC_LEFT'},
  {label: 'Right →', code: 'KC_RGHT'},
  {label: 'Home', code: 'KC_HOME'},
  {label: 'End', code: 'KC_END'},
  {label: 'Page Up', code: 'KC_PGUP'},
  {label: 'Page Down', code: 'KC_PGDN'},
  {label: 'Play / Pause', code: 'KC_MPLY'},
  {label: 'Mute', code: 'KC_MUTE'},
  {label: 'Vol -', code: 'KC_VOLD'},
  {label: 'Vol +', code: 'KC_VOLU'},
  {label: 'Fn · Layer 2 (MO(2))', code: 'MO(2)'},
  {label: 'Fn · Layer 3 (MO(3))', code: 'MO(3)'},
  {label: 'Switch Layer 0 (TO(0))', code: 'TO(0)'},
  {label: 'Switch Layer 1 (TO(1))', code: 'TO(1)'},
  {label: 'Snap Tap (ST_SNAP)', code: 'ST_SNAP'},
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c) => ({
    label: c,
    code: `KC_${c}`,
  })),
  ...'1234567890'.split('').map((d) => ({
    label: d,
    code: `KC_${d}`,
  })),
  ...Array.from({length: 12}, (_, i) => ({
    label: `F${i + 1}`,
    code: `KC_F${i + 1}`,
  })),
  {label: 'Ctrl + C', code: 'LCTL(KC_C)'},
  {label: 'Ctrl + V', code: 'LCTL(KC_V)'},
  {label: 'Win + Shift + S', code: 'LGUI(LSFT(KC_S))'},
];

export function resolveCodeToByte(
  codeStr: string,
  basicKeyToByte: Record<string, number>,
): number {
  try {
    const b = getByteForCode(codeStr, basicKeyToByte);
    if (b !== undefined) return b;
  } catch {
    // fallback to advanced string lookup
  }
  return advancedStringToKeycode(codeStr, basicKeyToByte) || 0;
}

export function formatByteShort(
  byte: number,
  basicKeyToByte: Record<string, number>,
  byteToKey: Record<number, string>,
): string {
  if (!byte) return 'KC_NO';
  if (byte === 0x0001) return 'KC_TRNS';
  if (byte === 0x7e40) return 'ST_SNAP';
  if (byte >= 0x7e41 && byte <= 0x7e48) return `TD${byte - 0x7e40}`;
  const lbl = getLabelForByte(byte, 700, basicKeyToByte, byteToKey);
  if (lbl) return lbl.replace(/\n/g, ' ');
  return getCodeForByte(byte, basicKeyToByte, byteToKey) || `0x${byte.toString(16)}`;
}
