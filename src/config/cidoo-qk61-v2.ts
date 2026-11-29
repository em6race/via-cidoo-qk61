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
export const CIDOO_QK61_V2_CUSTOM_FW_FILENAME = 'FIRMWARE.BIN';
export const CIDOO_QK61_V2_CUSTOM_FW_DOWNLOAD_PATH =
  '/firmware/cidoo_qk61_v2_studio.bin';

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
  {
    shortName: 'ST_SNAP',
    label: 'SNAP',
    title: 'Toggle FACEIT Snap Tap (SOCD · Last Input Priority)',
    descriptionEn:
      'Studio v3/v4 keycode (default FN + P): toggles W/S & A/D Snap Tap (SOCD) and turns only the Logo/Side LED panel orange while active. Always boots OFF (Normal/Premier mode).',
    descriptionUk:
      'Кейкод Studio v3/v4 (за замовчуванням FN + P): перемикає Snap Tap (W/S і A/D, Last Input Priority) і підсвічує бічну Logo LED-панельку помаранчевим під час активності. Завжди стартує у звичайному режимі (OFF).',
    category: 'system',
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
  customFirmwareRepoPath: 'firmware/cidoo-qk61-v2-studio',
  bluetoothDeviceNames: ['CIDOO QK61-1', 'CIDOO QK61-2', 'CIDOO QK61-3'],
  dfuStepsEn: [
    'Switch the keyboard toggle to Wired (USB) and unplug the USB-C cable for 3–5 seconds.',
    'Press and hold the ESC key, then plug the USB-C cable back in for 2–3 seconds before releasing ESC.',
    'Your PC mounts the ES32FS026 bootloader (VID 0x03EB : PID 0x2045) as a small (~102 KB) USB flash drive.',
    'Copy the custom Per-Key RGB binary (or official factory restore .bin) onto the drive root named exactly FIRMWARE.BIN — the drive auto-ejects after ~3s and the keyboard reboots.',
  ],
  dfuStepsUk: [
    'Переведіть перемикач у дротовий режим (USB) та від’єднайте кабель USB-C на 3–5 секунд.',
    'Затисніть і утримуйте клавішу ESC, підключіть кабель USB-C назад і відпустіть ESC через 2–3 секунди.',
    'Комп’ютер змонтує завантажувач ES32FS026 (VID 0x03EB : PID 0x2045) як невеликий (~102 КБ) USB-накопичувач.',
    'Скопіюйте кастомну прошивку (або заводський відкат .bin) у корінь диска під назвою FIRMWARE.BIN — через ~3 с диск автоматично зникне, а клавіатура перезапуститься з новою прошивкою.',
  ],
};
