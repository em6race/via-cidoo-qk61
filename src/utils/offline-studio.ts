import {CIDOO_QK61_V2_PRODUCT_ID, CIDOO_QK61_V2_VENDOR_ID, CIDOO_QK61_V2_VIA_DEFINITION, CIDOO_QK61_V2_VPID} from 'src/config/cidoo-qk61-v2';
import type {ConnectedDevice, Layer} from 'src/types/types';
import {getByteForCode} from './key';
import v12BasicKeyToByte from './key-to-byte/v12';

export const OFFLINE_QK61_DEVICE_PATH = 'offline://cidoo-qk61-v2';

export function isOfflineDevicePath(path?: string | null): boolean {
  return path === OFFLINE_QK61_DEVICE_PATH;
}

export const OFFLINE_QK61_DEVICE: ConnectedDevice = {
  path: OFFLINE_QK61_DEVICE_PATH,
  vendorId: CIDOO_QK61_V2_VENDOR_ID,
  productId: CIDOO_QK61_V2_PRODUCT_ID,
  vendorProductId: CIDOO_QK61_V2_VPID,
  protocol: 12,
  requiredDefinitionVersion: 'v3',
  hasResolvedDefinition: true,
  productName: 'CIDOO QK61 V2 (Offline Draft)',
};

export type OfflineMenuData = Record<string, number[]>;

export type OfflineDraft = {
  layers: number[][];
  macros: string[];
  menuData: OfflineMenuData;
  updatedAt: number;
};

const OFFLINE_DRAFT_STORAGE_KEY = 'cidoo_qk61_offline_draft_v2';

// Keycodes mapped in order of CIDOO_QK61_V2_VIA_DEFINITION.layouts.keys (61 keys)
// Matches real CIDOO QK61 V2 hardware EEPROM layers: L0=Win, L1=Mac, L2=Win Fn, L3=Mac Fn
const LAYER_0_CODES = [
  // Row 0 (14 keys)
  'KC_GESC', 'KC_1', 'KC_2', 'KC_3', 'KC_4', 'KC_5', 'KC_6', 'KC_7', 'KC_8', 'KC_9', 'KC_0', 'KC_MINS', 'KC_EQL', 'KC_BSPC',
  // Row 1 (14 keys)
  'KC_TAB', 'KC_Q', 'KC_W', 'KC_E', 'KC_R', 'KC_T', 'KC_Y', 'KC_U', 'KC_I', 'KC_O', 'KC_P', 'KC_LBRC', 'KC_RBRC', 'KC_BSLS',
  // Row 2 (13 keys)
  'KC_CAPS', 'KC_A', 'KC_S', 'KC_D', 'KC_F', 'KC_G', 'KC_H', 'KC_J', 'KC_K', 'KC_L', 'KC_SCLN', 'KC_QUOT', 'KC_ENT',
  // Row 3 (12 keys)
  'KC_LSFT', 'KC_Z', 'KC_X', 'KC_C', 'KC_V', 'KC_B', 'KC_N', 'KC_M', 'KC_COMM', 'KC_DOT', 'KC_SLSH', 'KC_RSFT',
  // Row 4 (8 keys): LCtl, LWin, LAlt, Space, RAlt, RApp, RCtl, Fn (MO(2) last)
  'KC_LCTL', 'KC_LGUI', 'KC_LALT', 'KC_SPC', 'KC_RALT', 'KC_APP', 'KC_RCTL', 'MO(2)',
];

export const QK61_TEST_KEYCODES: number[] = LAYER_0_CODES.map((code) =>
  getByteForCode(code, v12BasicKeyToByte),
);

const LAYER_1_CODES = [
  // Mac Base Layer
  'KC_GESC', 'KC_1', 'KC_2', 'KC_3', 'KC_4', 'KC_5', 'KC_6', 'KC_7', 'KC_8', 'KC_9', 'KC_0', 'KC_MINS', 'KC_EQL', 'KC_BSPC',
  'KC_TAB', 'KC_Q', 'KC_W', 'KC_E', 'KC_R', 'KC_T', 'KC_Y', 'KC_U', 'KC_I', 'KC_O', 'KC_P', 'KC_LBRC', 'KC_RBRC', 'KC_BSLS',
  'KC_CAPS', 'KC_A', 'KC_S', 'KC_D', 'KC_F', 'KC_G', 'KC_H', 'KC_J', 'KC_K', 'KC_L', 'KC_SCLN', 'KC_QUOT', 'KC_ENT',
  'KC_LSFT', 'KC_Z', 'KC_X', 'KC_C', 'KC_V', 'KC_B', 'KC_N', 'KC_M', 'KC_COMM', 'KC_DOT', 'KC_SLSH', 'KC_RSFT',
  // Row 4: LCtl, LAlt, LGui, Space, RGui, RApp, RCtl, Fn (MO(3) last)
  'KC_LCTL', 'KC_LALT', 'KC_LGUI', 'KC_SPC', 'KC_RGUI', 'KC_APP', 'KC_RCTL', 'MO(3)',
];

const LAYER_2_CODES = [
  // Row 0: Win Fn Layer
  'KC_GRV', 'KC_F1', 'KC_F2', 'KC_F3', 'KC_F4', 'KC_F5', 'KC_F6', 'KC_F7', 'KC_F8', 'KC_F9', 'KC_F10', 'KC_F11', 'KC_F12', 'QK_CLEAR_EEPROM',
  // Row 1: BLE1..3, 2.4G, RGB Speed/Mode, FACEIT Snap Tap on Fn+P
  'KC_TAB', 'CUSTOM(1)', 'CUSTOM(2)', 'CUSTOM(3)', 'CUSTOM(0)', 'KC_PSCR', 'KC_SLCK', 'KC_PAUS', 'KC_I', 'KC_O', 'ST_SNAP', 'RGB_SPD', 'RGB_SPI', 'RGB_MOD',
  // Row 2: TO(0)=Win, TO(1)=Mac, RGB Hue
  'KC_CAPS', 'TO(0)', 'TO(1)', 'KC_D', 'KC_F', 'KC_INS', 'KC_HOME', 'KC_PGUP', 'KC_K', 'KC_L', 'RGB_HUD', 'RGB_HUI', 'KC_ENT',
  // Row 3: Logo/RGB controls, Arrows Up, Batt
  'KC_LSFT', 'CUSTOM(10)', 'CUSTOM(11)', 'RM_SATD', 'RM_SATU', 'KC_DEL', 'KC_END', 'KC_PGDN', 'RM_VALD', 'RM_VALU', 'KC_UP', 'CUSTOM(5)',
  // Row 4: WinLock, RGB Toggle, Left/Down/Right Arrows
  'KC_LCTL', 'CUSTOM(6)', 'KC_LALT', 'RM_TOGG', 'KC_LEFT', 'KC_DOWN', 'KC_RGHT', 'KC_NO',
];

const LAYER_3_CODES = [
  // Row 0: Mac Fn Layer
  'KC_GRV', 'KC_BRID', 'KC_BRIU', 'KC_MCTL', 'KC_LPAD', 'KC_5', 'KC_6', 'KC_MPRV', 'KC_MPLY', 'KC_MNXT', 'KC_MUTE', 'KC_VOLD', 'KC_VOLU', 'QK_CLEAR_EEPROM',
  // Row 1
  'KC_TAB', 'CUSTOM(1)', 'CUSTOM(2)', 'CUSTOM(3)', 'CUSTOM(0)', 'KC_PSCR', 'KC_SLCK', 'KC_PAUS', 'KC_I', 'KC_O', 'ST_SNAP', 'RGB_SPD', 'RGB_SPI', 'RGB_MOD',
  // Row 2
  'KC_CAPS', 'TO(0)', 'TO(1)', 'KC_D', 'KC_F', 'KC_INS', 'KC_HOME', 'KC_PGUP', 'KC_K', 'KC_PGUP', 'RGB_HUD', 'RGB_HUI', 'KC_ENT',
  // Row 3
  'KC_LSFT', 'CUSTOM(10)', 'CUSTOM(11)', 'RM_SATD', 'RM_SATU', 'KC_DEL', 'KC_END', 'KC_PGDN', 'RM_VALD', 'RM_VALU', 'KC_UP', 'CUSTOM(5)',
  // Row 4
  'KC_LCTL', 'KC_LALT', 'KC_LGUI', 'RM_TOGG', 'KC_LEFT', 'KC_DOWN', 'KC_RGHT', 'KC_NO',
];

function buildMatrixFromKeyList(codes: string[]): number[] {
  const {rows, cols} = CIDOO_QK61_V2_VIA_DEFINITION.matrix;
  const matrix = new Array(rows * cols).fill(0);
  CIDOO_QK61_V2_VIA_DEFINITION.layouts.keys.forEach((keyDef, idx) => {
    const codeStr = codes[idx] || 'KC_TRNS';
    const byte = getByteForCode(codeStr, v12BasicKeyToByte);
    matrix[keyDef.row * cols + keyDef.col] = byte;
  });
  return matrix;
}

export function createDefaultQk61Layers(): number[][] {
  return [
    buildMatrixFromKeyList(LAYER_0_CODES),
    buildMatrixFromKeyList(LAYER_1_CODES),
    buildMatrixFromKeyList(LAYER_2_CODES),
    buildMatrixFromKeyList(LAYER_3_CODES),
  ];
}

export const DEFAULT_OFFLINE_LIGHTING_DATA: OfflineMenuData = {
  id_qmk_rgblight_brightness: [128],
  id_qmk_rgblight_effect: [1],
  id_qmk_rgblight_effect_speed: [2],
  id_qmk_rgblight_color: [170, 210],
  id_qmk_rgb_matrix_brightness: [128],
  id_qmk_rgb_matrix_effect: [1],
  id_qmk_rgb_matrix_effect_speed: [128],
  id_qmk_rgb_matrix_color: [170, 210],
};

export function createDefaultOfflineDraft(): OfflineDraft {
  return {
    layers: createDefaultQk61Layers(),
    macros: Array(16).fill(''),
    menuData: {...DEFAULT_OFFLINE_LIGHTING_DATA},
    updatedAt: Date.now(),
  };
}

export function loadOfflineDraft(): OfflineDraft {
  try {
    const raw = localStorage.getItem(OFFLINE_DRAFT_STORAGE_KEY);
    if (!raw) {
      return createDefaultOfflineDraft();
    }
    const parsed = JSON.parse(raw) as Partial<OfflineDraft>;
    const expectedLen =
      CIDOO_QK61_V2_VIA_DEFINITION.matrix.rows *
      CIDOO_QK61_V2_VIA_DEFINITION.matrix.cols;
    const validLayers =
      Array.isArray(parsed.layers) &&
      parsed.layers.length === 4 &&
      parsed.layers.every((l) => Array.isArray(l) && l.length === expectedLen);

    return {
      layers: validLayers ? parsed.layers! : createDefaultQk61Layers(),
      macros:
        Array.isArray(parsed.macros) && parsed.macros.length === 16
          ? parsed.macros
          : Array(16).fill(''),
      menuData: {
        ...DEFAULT_OFFLINE_LIGHTING_DATA,
        ...(parsed.menuData || {}),
      },
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch {
    return createDefaultOfflineDraft();
  }
}

export function saveOfflineDraft(draft: Partial<OfflineDraft>): OfflineDraft {
  const current = loadOfflineDraft();
  const next: OfflineDraft = {
    layers: draft.layers ?? current.layers,
    macros: draft.macros ?? current.macros,
    menuData: draft.menuData ?? current.menuData,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(OFFLINE_DRAFT_STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.warn('Failed to persist offline QK61 V2 draft:', err);
  }
  return next;
}

export function resetOfflineDraft(): OfflineDraft {
  const fresh = createDefaultOfflineDraft();
  try {
    localStorage.setItem(OFFLINE_DRAFT_STORAGE_KEY, JSON.stringify(fresh));
  } catch (err) {
    console.warn('Failed to reset offline QK61 V2 draft:', err);
  }
  return fresh;
}

export function rawLayersToStateLayers(rawLayers: number[][]): Layer[] {
  return rawLayers.map((keymap) => ({
    keymap: [...keymap],
    isLoaded: true,
  }));
}
