import {
  keyboardDefinitionV3ToVIADefinitionV3,
  KeyboardDefinitionV3,
  VIADefinitionV3,
} from '@the-via/reader';
import rawDefinitionJson from './cidoo-qk61-v2.raw.json';

export const CIDOO_QK61_V2_VENDOR_ID = 0x36b0;
export const CIDOO_QK61_V2_PRODUCT_ID = 0x3035;
export const CIDOO_QK61_V2_VPID =
  CIDOO_QK61_V2_VENDOR_ID * 65536 + CIDOO_QK61_V2_PRODUCT_ID; // 917516341

export const CIDOO_QK61_V2_RAW_DEFINITION =
  rawDefinitionJson as unknown as KeyboardDefinitionV3;

export const CIDOO_QK61_V2_VIA_DEFINITION: VIADefinitionV3 =
  keyboardDefinitionV3ToVIADefinitionV3(CIDOO_QK61_V2_RAW_DEFINITION);

export const CIDOO_QK61_V2_JSON_FILENAME = 'CIDOO_QK61_V2.json';
export const CIDOO_QK61_V2_JSON_DOWNLOAD_PATH = '/firmware/CIDOO_QK61_V2.json';

export function isCidooQk61V2Vpid(vendorProductId?: number | null): boolean {
  return vendorProductId === CIDOO_QK61_V2_VPID;
}

export type Qk61CustomKeycodeDoc = {
  shortName: string;
  label: string;
  title: string;
  descriptionEn: string;
  descriptionUk: string;
  category: 'connectivity' | 'system' | 'lighting' | 'logo';
};

export const CIDOO_QK61_V2_CUSTOM_KEYCODES: Qk61CustomKeycodeDoc[] = [
  {
    shortName: 'MD_USB',
    label: 'USB',
    title: 'Set to USB working mode',
    descriptionEn: 'Switch active output channel to Wired USB-C.',
    descriptionUk: 'Перемкнути активний канал на дротовий USB-C.',
    category: 'connectivity',
  },
  {
    shortName: 'MD_24G',
    label: '2.4G',
    title: 'Set to 2.4G working mode',
    descriptionEn: 'Switch active output channel to 2.4GHz wireless dongle.',
    descriptionUk: 'Перемкнути активний канал на бездротовий 2.4GHz донгл.',
    category: 'connectivity',
  },
  {
    shortName: 'MD_BLE1',
    label: 'BLE1',
    title: 'Set to Bluetooth Channel 1 working mode',
    descriptionEn: 'Select Bluetooth profile 1 (CIDOO QK61-1).',
    descriptionUk: 'Вибрати профіль Bluetooth 1 (CIDOO QK61-1).',
    category: 'connectivity',
  },
  {
    shortName: 'MD_BLE2',
    label: 'BLE2',
    title: 'Set to Bluetooth Channel 2 working mode',
    descriptionEn: 'Select Bluetooth profile 2 (CIDOO QK61-2).',
    descriptionUk: 'Вибрати профіль Bluetooth 2 (CIDOO QK61-2).',
    category: 'connectivity',
  },
  {
    shortName: 'MD_BLE3',
    label: 'BLE3',
    title: 'Set to Bluetooth Channel 3 working mode',
    descriptionEn: 'Select Bluetooth profile 3 (CIDOO QK61-3).',
    descriptionUk: 'Вибрати профіль Bluetooth 3 (CIDOO QK61-3).',
    category: 'connectivity',
  },
  {
    shortName: 'QK_BAT',
    label: 'BAT',
    title: 'Querying Battery Status',
    descriptionEn:
      'Display battery level using the 1–0 number row LEDs (each key ≈ 10%).',
    descriptionUk:
      'Показати рівень заряду батареї на цифровому ряді 1–0 (кожна клавіша ≈ 10%).',
    category: 'system',
  },
  {
    shortName: 'QK_WLO',
    label: 'WLO',
    title: 'Lock WIN',
    descriptionEn: 'Lock or unlock the Windows key to prevent accidental presses.',
    descriptionUk: 'Заблокувати або розблокувати клавішу Windows.',
    category: 'system',
  },
  {
    shortName: 'SIX_N',
    label: 'SIX_N',
    title: 'Full-key six-key switch',
    descriptionEn: 'Toggle between NKRO (N-Key Rollover) and 6KRO.',
    descriptionUk: 'Перемкнути між NKRO (всі клавіші) та 6KRO (6 клавіш).',
    category: 'system',
  },
  {
    shortName: 'U_EE_CLR',
    label: 'U_EE_CLR',
    title: 'Customize the reset button',
    descriptionEn:
      'Clear saved EEPROM / reset QK61 keymap & settings to factory defaults.',
    descriptionUk:
      'Очистити EEPROM та скинути розкладку й налаштування до заводських.',
    category: 'system',
  },
  {
    shortName: 'RGB_RTOG',
    label: 'RTOG',
    title: 'Toggle led lighting on or off',
    descriptionEn: 'Turn the main per-key RGB matrix backlight on or off.',
    descriptionUk: 'Увімкнути або вимкнути основне RGB-підсвічування клавіш.',
    category: 'lighting',
  },
  {
    shortName: 'LG_TOG',
    label: 'LG_TOG',
    title: 'Toggle logo lighting on or off',
    descriptionEn: 'Turn the CIDOO logo accent LED strip on or off.',
    descriptionUk: 'Увімкнути або вимкнути декоративне підсвічування логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_MOD',
    label: 'LG_MO',
    title: 'Cycle through modes',
    descriptionEn: 'Next logo LED lighting effect.',
    descriptionUk: 'Наступний режим підсвічування логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_RMOD',
    label: 'LG_RM',
    title: 'Cycle through modes in reverse',
    descriptionEn: 'Previous logo LED lighting effect.',
    descriptionUk: 'Попередній режим підсвічування логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_HUI',
    label: 'LG_HUI',
    title: 'Logo Increase hue',
    descriptionEn: 'Shift logo LED hue forward.',
    descriptionUk: 'Збільшити відтінок (Hue) логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_HUD',
    label: 'LG_HUD',
    title: 'Logo Decrease hue',
    descriptionEn: 'Shift logo LED hue backward.',
    descriptionUk: 'Зменшити відтінок (Hue) логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_SAI',
    label: 'LG_SAI',
    title: 'Logo Increase saturation',
    descriptionEn: 'Increase logo LED color saturation.',
    descriptionUk: 'Збільшити насиченість кольору логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_SAD',
    label: 'LG_SAD',
    title: 'Logo Decrease saturation',
    descriptionEn: 'Decrease logo LED color saturation.',
    descriptionUk: 'Зменшити насиченість кольору логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_VAI',
    label: 'LG_VAI',
    title: 'Logo Increase brightness',
    descriptionEn: 'Increase logo LED brightness.',
    descriptionUk: 'Збільшити яскравість логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_VAD',
    label: 'LG_VAD',
    title: 'Logo Decrease brightness',
    descriptionEn: 'Decrease logo LED brightness.',
    descriptionUk: 'Зменшити яскравість логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_SPI',
    label: 'LG_SPI',
    title: 'Logo Increase effect speed',
    descriptionEn: 'Speed up logo LED animation.',
    descriptionUk: 'Прискорити анімацію підсвічування логотипу.',
    category: 'logo',
  },
  {
    shortName: 'LG_SPD',
    label: 'LG_SPD',
    title: 'Logo Decrease effect speed',
    descriptionEn: 'Slow down logo LED animation.',
    descriptionUk: 'Уповільнити анімацію підсвічування логотипу.',
    category: 'logo',
  },
];

export const CIDOO_QK61_V2_PROFILE = {
  model: 'CIDOO QK61 V2',
  layoutName: '60% ANSI (61 Keys)',
  vendorIdHex: '0x36B0',
  productIdHex: '0x3035',
  vendorProductId: CIDOO_QK61_V2_VPID,
  matrix: {rows: 6, cols: 16},
  keyCount: CIDOO_QK61_V2_VIA_DEFINITION.layouts.keys.length,
  customKeycodeCount: CIDOO_QK61_V2_CUSTOM_KEYCODES.length,
  lightingChannels: {
    logoEffects: 7,
    backlightEffects: 46,
    maxBrightness: 160,
  },
  officialDownloadsUrl: 'https://cidootech.com/pages/downloads',
  bluetoothDeviceNames: ['CIDOO QK61-1', 'CIDOO QK61-2', 'CIDOO QK61-3'],
  dfuStepsEn: [
    'Unplug the USB-C cable and switch the rear toggle to the middle (USB) position.',
    'Press and hold the ESC key.',
    'While holding ESC, plug the USB-C cable into your PC — the keyboard enters DFU bootloader mode.',
    'Flash only official CIDOO QK61 V2 firmware (.bin/.exe) from cidootech.com/pages/downloads or via QMK Toolbox.',
  ],
  dfuStepsUk: [
    'Від’єднайте кабель USB-C і переведіть перемикач ззаду у середнє положення (USB).',
    'Затисніть і утримуйте клавішу ESC.',
    'Утримуючи ESC, підключіть USB-C кабель до ПК — клавіатура перейде в режим завантажувача DFU.',
    'Прошивайте лише офіційну прошивку CIDOO QK61 V2 (.bin/.exe) з cidootech.com/pages/downloads або через QMK Toolbox.',
  ],
};
