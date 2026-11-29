import type {Device, Keymap} from '../types/types';
import type {LightingValue, MatrixInfo} from '@the-via/reader';
import {initAndConnectDevice} from './usb-hid';
import {store} from 'src/store/index';
import {
  extractDeviceInfo,
  getErrorTimestamp,
  getMessageFromError,
  logAppError,
  logKeyboardAPIError,
} from 'src/store/errorsSlice';
import {KeyboardValue} from './keyboard-values';
export {KeyboardValue} from './keyboard-values';

// VIA Command IDs

const COMMAND_START = 0x00; // This is really a HID Report ID
const PER_KEY_RGB_CHANNEL_COMMAND = [0, 1];

enum APICommand {
  GET_PROTOCOL_VERSION = 0x01,
  GET_KEYBOARD_VALUE = 0x02,
  SET_KEYBOARD_VALUE = 0x03,
  DYNAMIC_KEYMAP_GET_KEYCODE = 0x04,
  DYNAMIC_KEYMAP_SET_KEYCODE = 0x05,
  //  DYNAMIC_KEYMAP_CLEAR_ALL = 0x06,
  CUSTOM_MENU_SET_VALUE = 0x07,
  CUSTOM_MENU_GET_VALUE = 0x08,
  CUSTOM_MENU_SAVE = 0x09,

  EEPROM_RESET = 0x0a,
  BOOTLOADER_JUMP = 0x0b,
  DYNAMIC_KEYMAP_MACRO_GET_COUNT = 0x0c,
  DYNAMIC_KEYMAP_MACRO_GET_BUFFER_SIZE = 0x0d,
  DYNAMIC_KEYMAP_MACRO_GET_BUFFER = 0x0e,
  DYNAMIC_KEYMAP_MACRO_SET_BUFFER = 0x0f,
  DYNAMIC_KEYMAP_MACRO_RESET = 0x10,
  DYNAMIC_KEYMAP_GET_LAYER_COUNT = 0x11,
  DYNAMIC_KEYMAP_GET_BUFFER = 0x12,
  DYNAMIC_KEYMAP_SET_BUFFER = 0x13,
  DYNAMIC_KEYMAP_GET_ENCODER = 0x14,
  DYNAMIC_KEYMAP_SET_ENCODER = 0x15,

  UI_SYNC_REQUEST = 0x16,

  // SignalRGB QMK Custom Raw HID protocol (for custom-flashed QK61 V2)
  SIGNALRGB_GET_QMK_VERSION = 0x21,
  SIGNALRGB_STREAM_RGB_DATA = 0x24,
  SIGNALRGB_SET_MODE_ENABLE = 0x25,
  SIGNALRGB_SET_MODE_DISABLE = 0x26,
  SIGNALRGB_GET_TOTAL_LEDS = 0x27,

  // DEPRECATED:
  BACKLIGHT_CONFIG_SET_VALUE = 0x07,
  BACKLIGHT_CONFIG_GET_VALUE = 0x08,
  BACKLIGHT_CONFIG_SAVE = 0x09,
}

const APICommandValueToName = Object.entries(APICommand).reduce(
  (acc: any, [key, value]) => ({...acc, [value]: key}),
  {} as Record<APICommand, string>,
);

export enum UISyncRequestType {
  CUSTOM_MENU_ALL = 0x00,
  CUSTOM_MENU_COMMANDS = 0x01,
  CUSTOM_MENU_COMMAND_IDS = 0x02,
}

export type UISyncCustomMenuCommandTarget = {
  channelId: number;
  commandId: number;
};

export type UISyncRequest =
  | {type: UISyncRequestType.CUSTOM_MENU_ALL}
  | {
      type: UISyncRequestType.CUSTOM_MENU_COMMANDS;
      targets: UISyncCustomMenuCommandTarget[];
    }
  | {
      type: UISyncRequestType.CUSTOM_MENU_COMMAND_IDS;
      commandIds: number[];
    };

const UI_SYNC_REQUEST_VERSION = 0x01;

const parseUISyncRequest = (buffer: Uint8Array): UISyncRequest | undefined => {
  const [command, version, type, count] = buffer;
  if (
    command !== APICommand.UI_SYNC_REQUEST ||
    version !== UI_SYNC_REQUEST_VERSION
  ) {
    return undefined;
  }

  if (type === UISyncRequestType.CUSTOM_MENU_ALL) {
    return {type};
  }

  if (type === UISyncRequestType.CUSTOM_MENU_COMMAND_IDS) {
    return {
      type,
      commandIds: Array.from(buffer.slice(4, 4 + count)),
    };
  }

  if (type !== UISyncRequestType.CUSTOM_MENU_COMMANDS) {
    return undefined;
  }

  const targets: UISyncCustomMenuCommandTarget[] = [];
  for (let targetIdx = 0; targetIdx < count; targetIdx++) {
    const offset = 4 + targetIdx * 2;
    const channelId = buffer[offset];
    const commandId = buffer[offset + 1];
    if (channelId === undefined || commandId === undefined) {
      break;
    }
    targets.push({channelId, commandId});
  }

  return {type, targets};
};

// RGB Backlight Value IDs
// const BACKLIGHT_USE_SPLIT_BACKSPACE = 0x01;
// const BACKLIGHT_USE_SPLIT_LEFT_SHIFT = 0x02;
// const BACKLIGHT_USE_SPLIT_RIGHT_SHIFT = 0x03;
// const BACKLIGHT_USE_7U_SPACEBAR = 0x04;
// const BACKLIGHT_USE_ISO_ENTER = 0x05;
// const BACKLIGHT_DISABLE_HHKB_BLOCKER_LEDS = 0x06;
// const BACKLIGHT_DISABLE_WHEN_USB_SUSPENDEd = 0x07;
// const BACKLIGHT_DISABLE_AFTER_TIMEOUT = 0x08;
const BACKLIGHT_BRIGHTNESS = 0x09;
const BACKLIGHT_EFFECT = 0x0a;
// const BACKLIGHT_EFFECT_SPEED = 0x0b;
const BACKLIGHT_COLOR_1 = 0x0c;
const BACKLIGHT_COLOR_2 = 0x0d;
// const BACKLIGHT_CAPS_LOCK_INDICATOR_COLOR = 0x0e;
// const BACKLIGHT_CAPS_LOCK_INDICATOR_ROW_Col = 0x0f;
// const BACKLIGHT_LAYER_1_INDICATOR_COLOR = 0x10;
// const BACKLIGHT_LAYER_1_INDICATOR_ROW_COL = 0x11;
// const BACKLIGHT_LAYER_2_INDICATOR_COLOR = 0x12;
// const BACKLIGHT_LAYER_2_INDICATOR_ROW_COL = 0x13;
// const BACKLIGHT_LAYER_3_INDICATOR_COLOR = 0x14;
// const BACKLIGHT_LAYER_3_INDICATOR_ROW_COL = 0x15;
// const BACKLIGHT_ALPHAS_MODS = 0x16;
const BACKLIGHT_CUSTOM_COLOR = 0x17;

export const PROTOCOL_ALPHA = 7;
export const PROTOCOL_BETA = 8;
export const PROTOCOL_GAMMA = 9;

const cache: {[addr: string]: {hid: any}} = {};

const eqArr = <T>(arr1: T[], arr2: T[]) => {
  if (arr1.length !== arr2.length) {
    return false;
  }
  return arr1.every((val, idx) => arr2[idx] === val);
};

export const shiftTo16Bit = ([hi, lo]: [number, number]): number =>
  (hi << 8) | lo;

export const shiftFrom16Bit = (value: number): [number, number] => [
  value >> 8,
  value & 255,
];

const shiftBufferTo16Bit = (buffer: number[]): number[] => {
  const shiftedBuffer = [];
  for (let i = 0; i < buffer.length; i += 2) {
    shiftedBuffer.push(shiftTo16Bit([buffer[i], buffer[i + 1]]));
  }
  return shiftedBuffer;
};

const shiftBufferFrom16Bit = (buffer: number[]): number[] =>
  buffer.map(shiftFrom16Bit).flatMap((value) => value);

type Command = number;
type HIDAddress = string;
type Layer = number;
type Row = number;
type Column = number;
type GetCustomMenuValueOptions = {
  reportErrors?: boolean;
};
type CommandQueueArgs =
  [number, Array<number>, string | undefined, boolean] | (() => Promise<void>);
type CommandQueueEntry = {
  res: (val?: any) => void;
  rej: (error?: any) => void;
  args: CommandQueueArgs;
};
type CommandQueue = Array<CommandQueueEntry>;

const globalCommandQueue: {
  [kbAddr: string]: {isFlushing: boolean; commandQueue: CommandQueue};
} = {};

export const canConnect = (device: Device) => {
  try {
    new KeyboardAPI(device.path);
    return true;
  } catch (e) {
    console.error('Skipped ', device, e);
    return false;
  }
};

const STUDIO_CHANNEL = 4;

const enum StudioValueId {
  TELEMETRY = 0x01,
  NKRO = 0x02,
  WIN_LOCK = 0x03,
  MAC_WIN_MODE = 0x04,
  RGB_IDLE_MIN = 0x05,
  SET_ART_CHUNK = 0x06,
  GET_ART_CHUNK = 0x07,
  ART_COMMIT = 0x08,
  LIVE_SYNC = 0x09,
  SNAP_TAP = 0x0a,
  SNAP_TAP_COLOR = 0x0b,
  TIMING = 0x0c,
  TD_SLOT = 0x0d,
  COMBO_SLOT = 0x0e,
  DEBOUNCE = 0x0f,
  FN_HINT = 0x10,
  BT_ECO = 0x11,
  BOOTLOADER = 0x7e,
}

export type StudioDebounceMode = 0 | 1; // 0 = Asym Eager/Defer, 1 = Sym Defer
export type StudioBtEcoAction = 0 | 1; // 0 = Dim ~25%, 1 = Blank main matrix

export interface StudioTapDanceSlot {
  slot: number;
  enabled: boolean;
  tap: number;
  hold: number;
  doubleTap: number;
}

export interface StudioComboSlot {
  slot: number;
  enabled: boolean;
  keyA: number;
  keyB: number;
  output: number;
}

export interface StudioHardwareTelemetry {
  supported: boolean;
  batteryPct: number;
  chargingState: number; // 0 = battery/idle, 1 = charging, 2 = full
  workMode: number; // 0 = BLE, 1 = 2.4G, 2 = USB
  bleChannel: number; // 1..3
  nkro: boolean;
  macMode: boolean;
  winLock: boolean;
  rgbIdleMinutes: number; // 0..60
  savedArtEnabled: boolean;
  liveStreamActive: boolean;
  rgbEnabled: boolean;
  rgbMode: number;
  connectStatus: number;
  logoOn: boolean;
  logoBrightness: number;
  idleSleeping: boolean;
  snapTapSupported: boolean;
  snapTapEnabled: boolean;
  snapTapAxes: number; // bit 0 = A/D, bit 1 = W/S (default 3)
  snapTapColor: [number, number, number];
  v3Supported: boolean;
  v4Supported: boolean;
  tappingTermMs: number;
  comboTermMs: number;
  tdActiveMask: number;
  comboActiveMask: number;
  debounceMode: StudioDebounceMode;
  debounceMs: number;
  fnHintEnabled: boolean;
  fnHintActive: boolean;
  btEcoThreshold: number; // 0 = Off, or 5..50 (%)
  btEcoAction: StudioBtEcoAction;
  btEcoActive: boolean;
}

export class KeyboardAPI {
  kbAddr: HIDAddress;

  constructor(path: string) {
    this.kbAddr = path;
    if (!cache[path]) {
      const device = initAndConnectDevice({path});
      cache[path] = {hid: device};
    }
  }

  refresh(kbAddr: HIDAddress) {
    this.kbAddr = kbAddr;
    cache[kbAddr] = {
      ...cache[kbAddr],
      hid: initAndConnectDevice({path: kbAddr}),
    };
  }

  async getByteBuffer(): Promise<Uint8Array> {
    return this.getHID().readP();
  }

  async getProtocolVersion() {
    try {
      const res = await Promise.race([
        this.hidCommand(APICommand.GET_PROTOCOL_VERSION, [], 'GET_PROTOCOL_VERSION', false),
        new Promise<never>((_, rej) =>
          setTimeout(() => rej(new Error('Protocol probe timeout')), 1500),
        ),
      ]);
      const [, hi, lo] = res;
      return shiftTo16Bit([hi, lo]);
    } catch (e) {
      return -1;
    }
  }

  async getKey(layer: Layer, row: Row, col: Column) {
    const buffer = await this.hidCommand(
      APICommand.DYNAMIC_KEYMAP_GET_KEYCODE,
      [layer, row, col],
    );
    return shiftTo16Bit([buffer[4], buffer[5]]);
  }

  async getLayerCount() {
    const version = await this.getProtocolVersion();
    if (version >= PROTOCOL_BETA) {
      const [, count] = await this.hidCommand(
        APICommand.DYNAMIC_KEYMAP_GET_LAYER_COUNT,
      );
      return count;
    }

    return 4;
  }

  async readRawMatrix(matrix: MatrixInfo, layer: number): Promise<Keymap> {
    const version = await this.getProtocolVersion();
    if (version >= PROTOCOL_BETA) {
      return this.fastReadRawMatrix(matrix, layer);
    }
    if (version === PROTOCOL_ALPHA) {
      return this.slowReadRawMatrix(matrix, layer);
    }
    throw new Error('Unsupported protocol version');
  }

  async getKeymapBuffer(offset: number, size: number): Promise<number[]> {
    if (size > 28) {
      throw new Error('Max data length is 28');
    }
    // id_dynamic_keymap_get_buffer <offset> <size> ^<data>
    // offset is 16bit. size is 8bit. data is 16bit keycode values, maximum 28 bytes.
    const res = await this.hidCommand(APICommand.DYNAMIC_KEYMAP_GET_BUFFER, [
      ...shiftFrom16Bit(offset),
      size,
    ]);
    return [...res].slice(4, size + 4);
  }

  async fastReadRawMatrix(
    {rows, cols}: MatrixInfo,
    layer: number,
  ): Promise<number[]> {
    const length = rows * cols;
    const MAX_KEYCODES_PARTIAL = 14;
    const bufferList = new Array<number>(
      Math.ceil(length / MAX_KEYCODES_PARTIAL),
    ).fill(0);
    const {res: promiseRes} = bufferList.reduce(
      ({res, remaining}: {res: Promise<number[]>[]; remaining: number}) =>
        remaining < MAX_KEYCODES_PARTIAL
          ? {
              res: [
                ...res,
                this.getKeymapBuffer(
                  layer * length * 2 + 2 * (length - remaining),
                  remaining * 2,
                ),
              ],
              remaining: 0,
            }
          : {
              res: [
                ...res,
                this.getKeymapBuffer(
                  layer * length * 2 + 2 * (length - remaining),
                  MAX_KEYCODES_PARTIAL * 2,
                ),
              ],
              remaining: remaining - MAX_KEYCODES_PARTIAL,
            },
      {res: [], remaining: length},
    );
    const yieldedRes = await Promise.all(promiseRes);
    return yieldedRes.flatMap(shiftBufferTo16Bit);
  }

  async slowReadRawMatrix(
    {rows, cols}: MatrixInfo,
    layer: number,
  ): Promise<number[]> {
    const length = rows * cols;
    const res = new Array(length)
      .fill(0)
      .map((_, i) => this.getKey(layer, ~~(i / cols), i % cols));
    return Promise.all(res);
  }

  async writeRawMatrix(
    matrixInfo: MatrixInfo,
    keymap: number[][],
  ): Promise<void> {
    const version = await this.getProtocolVersion();
    if (version >= PROTOCOL_BETA) {
      return this.fastWriteRawMatrix(keymap);
    }
    if (version === PROTOCOL_ALPHA) {
      return this.slowWriteRawMatrix(matrixInfo, keymap);
    }
  }

  async slowWriteRawMatrix(
    {cols}: MatrixInfo,
    keymap: number[][],
  ): Promise<void> {
    keymap.forEach(async (layer, layerIdx) =>
      layer.forEach(async (keycode, keyIdx) => {
        await this.setKey(layerIdx, ~~(keyIdx / cols), keyIdx % cols, keycode);
      }),
    );
  }

  async fastWriteRawMatrix(keymap: number[][]): Promise<void> {
    const data = keymap.flatMap((layer) => layer.map((key) => key));
    const shiftedData = shiftBufferFrom16Bit(data);
    const bufferSize = 28;
    for (let offset = 0; offset < shiftedData.length; offset += bufferSize) {
      const buffer = shiftedData.slice(offset, offset + bufferSize);
      await this.hidCommand(APICommand.DYNAMIC_KEYMAP_SET_BUFFER, [
        ...shiftFrom16Bit(offset),
        buffer.length,
        ...buffer,
      ]);
    }
  }

  async getKeyboardValue(
    command: KeyboardValue,
    parameters: number[],
    resultLength = 1,
  ): Promise<number[]> {
    const bytes = [command, ...parameters];
    const res = await this.hidCommand(APICommand.GET_KEYBOARD_VALUE, bytes);
    return res.slice(1 + bytes.length, 1 + bytes.length + resultLength);
  }

  async setKeyboardValue(command: KeyboardValue, ...rest: number[]) {
    const bytes = [command, ...rest];
    await this.hidCommand(APICommand.SET_KEYBOARD_VALUE, bytes);
  }

  async getEncoderValue(
    layer: number,
    id: number,
    isClockwise: boolean,
  ): Promise<number> {
    const bytes = [layer, id, +isClockwise];
    const res = await this.hidCommand(
      APICommand.DYNAMIC_KEYMAP_GET_ENCODER,
      bytes,
    );
    return shiftTo16Bit([res[4], res[5]]);
  }

  async setEncoderValue(
    layer: number,
    id: number,
    isClockwise: boolean,
    keycode: number,
  ): Promise<void> {
    const bytes = [layer, id, +isClockwise, ...shiftFrom16Bit(keycode)];
    await this.hidCommand(APICommand.DYNAMIC_KEYMAP_SET_ENCODER, bytes);
  }

  async getCustomMenuValue(
    commandBytes: number[],
    {reportErrors = true}: GetCustomMenuValueOptions = {},
  ): Promise<number[]> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_GET_VALUE,
      commandBytes,
      'CUSTOM_MENU_GET_VALUE',
      reportErrors,
    );
    return res.slice(0 + commandBytes.length);
  }

  async setCustomMenuValue(...args: number[]): Promise<void> {
    await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      args,
      'CUSTOM_MENU_SET_VALUE',
    );
  }

  async getPerKeyRGBMatrix(ledIndexMapping: number[]): Promise<number[][]> {
    const res = await Promise.all(
      ledIndexMapping.map((ledIndex) =>
        this.hidCommand(
          APICommand.CUSTOM_MENU_GET_VALUE,
          [
            ...PER_KEY_RGB_CHANNEL_COMMAND,
            ledIndex,
            1, // count
          ],
          'CUSTOM_MENU_GET_VALUE',
        ),
      ),
    );
    return res.map((r) => [...r.slice(5, 7)]);
  }

  async setPerKeyRGBMatrix(
    index: number,
    hue: number,
    sat: number,
  ): Promise<void> {
    await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [
        ...PER_KEY_RGB_CHANNEL_COMMAND,
        index,
        1, // count
        hue,
        sat,
      ],
      'CUSTOM_MENU_SET_VALUE',
    );
  }

  async getBacklightValue(
    command: LightingValue,
    resultLength = 1,
  ): Promise<number[]> {
    const bytes = [command];
    const res = await this.hidCommand(
      APICommand.BACKLIGHT_CONFIG_GET_VALUE,
      bytes,
    );
    return res.slice(2, 2 + resultLength);
  }

  async setBacklightValue(command: LightingValue, ...rest: number[]) {
    const bytes = [command, ...rest];
    await this.hidCommand(APICommand.BACKLIGHT_CONFIG_SET_VALUE, bytes);
  }

  async getRGBMode() {
    const bytes = [BACKLIGHT_EFFECT];
    const [, , val] = await this.hidCommand(
      APICommand.BACKLIGHT_CONFIG_GET_VALUE,
      bytes,
    );
    return val;
  }

  async getBrightness() {
    const bytes = [BACKLIGHT_BRIGHTNESS];
    const [, , brightness] = await this.hidCommand(
      APICommand.BACKLIGHT_CONFIG_GET_VALUE,
      bytes,
    );
    return brightness;
  }

  async getColor(colorNumber: number) {
    const bytes = [colorNumber === 1 ? BACKLIGHT_COLOR_1 : BACKLIGHT_COLOR_2];
    const [, , hue, sat] = await this.hidCommand(
      APICommand.BACKLIGHT_CONFIG_GET_VALUE,
      bytes,
    );
    return {hue, sat};
  }

  async setColor(colorNumber: number, hue: number, sat: number) {
    const bytes = [
      colorNumber === 1 ? BACKLIGHT_COLOR_1 : BACKLIGHT_COLOR_2,
      hue,
      sat,
    ];
    await this.hidCommand(APICommand.BACKLIGHT_CONFIG_SET_VALUE, bytes);
  }

  async getCustomColor(colorNumber: number) {
    const bytes = [BACKLIGHT_CUSTOM_COLOR, colorNumber];
    const [, , , hue, sat] = await this.hidCommand(
      APICommand.BACKLIGHT_CONFIG_GET_VALUE,
      bytes,
    );
    return {hue, sat};
  }

  async setCustomColor(colorNumber: number, hue: number, sat: number) {
    const bytes = [BACKLIGHT_CUSTOM_COLOR, colorNumber, hue, sat];
    await this.hidCommand(APICommand.BACKLIGHT_CONFIG_SET_VALUE, bytes);
  }

  async setRGBMode(effect: number) {
    const bytes = [BACKLIGHT_EFFECT, effect];
    await this.hidCommand(APICommand.BACKLIGHT_CONFIG_SET_VALUE, bytes);
  }

  async commitCustomMenu(channel: number) {
    await this.hidCommand(
      APICommand.CUSTOM_MENU_SAVE,
      [channel],
      'CUSTOM_MENU_SAVE',
    );
  }

  async saveLighting() {
    await this.hidCommand(APICommand.BACKLIGHT_CONFIG_SAVE);
  }

  async resetEEPROM() {
    await this.hidCommand(APICommand.EEPROM_RESET);
  }

  async getStudioTelemetry(): Promise<StudioHardwareTelemetry | null> {
    try {
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_GET_VALUE,
        [STUDIO_CHANNEL, StudioValueId.TELEMETRY],
        'STUDIO_TELEMETRY',
        false,
      );
      if (
        res[0] !== APICommand.CUSTOM_MENU_GET_VALUE ||
        res[1] !== STUDIO_CHANNEL ||
        res[2] !== StudioValueId.TELEMETRY ||
        res[3] !== 1
      ) {
        return null;
      }
      const capByte = res[25] ?? 0;
      const snapTapSupported = capByte >= 1;
      const v3Supported = capByte >= 2;
      const v4Supported = capByte >= 3;
      const tappingRaw = ((res[26] ?? 0) << 8) | (res[27] ?? 0);
      const v4Flags = v4Supported ? (res[31] ?? 0) : 0;

      let debounceMode: StudioDebounceMode = v4Flags & 0x08 ? 1 : 0;
      let debounceMs = 5;
      const fnHintEnabled = v4Supported ? Boolean(v4Flags & 0x01) : true;
      const fnHintActive = v4Supported ? Boolean(v4Flags & 0x04) : false;
      let btEcoThreshold = 20;
      let btEcoAction: StudioBtEcoAction = 0;
      let btEcoActive = v4Supported ? Boolean(v4Flags & 0x02) : false;

      if (v4Supported) {
        try {
          const debRes = await this.hidCommand(
            APICommand.CUSTOM_MENU_GET_VALUE,
            [STUDIO_CHANNEL, StudioValueId.DEBOUNCE],
            'STUDIO_GET_DEBOUNCE',
            false,
          );
          if (debRes[0] === APICommand.CUSTOM_MENU_GET_VALUE) {
            debounceMode = debRes[3] ? 1 : 0;
            debounceMs = Math.max(1, Math.min(25, debRes[4] ?? 5));
          }
          const ecoRes = await this.hidCommand(
            APICommand.CUSTOM_MENU_GET_VALUE,
            [STUDIO_CHANNEL, StudioValueId.BT_ECO],
            'STUDIO_GET_BT_ECO',
            false,
          );
          if (ecoRes[0] === APICommand.CUSTOM_MENU_GET_VALUE) {
            btEcoThreshold = ecoRes[3] ?? 20;
            btEcoAction = ecoRes[4] ? 1 : 0;
            btEcoActive = Boolean(ecoRes[5] ?? btEcoActive);
          }
        } catch {
          // Keep flag-derived fallbacks if secondary reads fail
        }
      }

      return {
        supported: true,
        batteryPct: res[4] ?? 0,
        chargingState: res[5] ?? 0,
        workMode: res[6] ?? 2,
        bleChannel: res[7] ?? 1,
        nkro: Boolean(res[8]),
        macMode: Boolean(res[9]),
        winLock: Boolean(res[10]),
        rgbIdleMinutes: res[11] ?? 0,
        savedArtEnabled: Boolean((res[12] ?? 0) & 0x01),
        liveStreamActive: Boolean(res[13]),
        rgbEnabled: Boolean(res[14]),
        rgbMode: res[15] ?? 0,
        connectStatus: res[16] ?? 0,
        logoOn: Boolean(res[17]),
        logoBrightness: res[18] ?? 0,
        idleSleeping: Boolean(res[19]),
        snapTapSupported,
        snapTapEnabled: snapTapSupported ? Boolean(res[20]) : false,
        snapTapAxes:
          snapTapSupported && (res[21] ?? 0) > 0 ? res[21] & 0x03 : 0x03,
        snapTapColor: snapTapSupported
          ? [res[22] ?? 255, res[23] ?? 68, res[24] ?? 0]
          : [255, 68, 0],
        v3Supported,
        v4Supported,
        tappingTermMs: v3Supported && tappingRaw > 0 ? tappingRaw : 200,
        comboTermMs: v3Supported && (res[28] ?? 0) > 0 ? res[28] : 45,
        tdActiveMask: v3Supported ? (res[29] ?? 0) : 0,
        comboActiveMask: v3Supported ? (res[30] ?? 0) : 0,
        debounceMode,
        debounceMs,
        fnHintEnabled,
        fnHintActive,
        btEcoThreshold,
        btEcoAction,
        btEcoActive,
      };
    } catch {
      return null;
    }
  }

  async setStudioNkro(enabled: boolean): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.NKRO, enabled ? 1 : 0],
      'STUDIO_NKRO',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE && Boolean(res[3]);
  }

  async setStudioWinLock(locked: boolean): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.WIN_LOCK, locked ? 1 : 0],
      'STUDIO_WIN_LOCK',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE && Boolean(res[3]);
  }

  async setStudioMacWinMode(macMode: boolean): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.MAC_WIN_MODE, macMode ? 1 : 0],
      'STUDIO_MAC_WIN_MODE',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE && Boolean(res[3]);
  }

  async setStudioRgbIdleMinutes(minutes: number): Promise<number> {
    const clamped = Math.max(0, Math.min(60, Math.round(minutes)));
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.RGB_IDLE_MIN, clamped],
      'STUDIO_RGB_IDLE',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE ? (res[3] ?? clamped) : clamped;
  }

  async setStudioSnapTap(
    enabled: boolean,
    axesMask?: number,
  ): Promise<{enabled: boolean; axes: number}> {
    const reqAxes = axesMask !== undefined ? axesMask & 0x03 : 0;
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.SNAP_TAP, enabled ? 1 : 0, reqAxes],
      'STUDIO_SNAP_TAP',
      false,
    );
    return {
      enabled:
        res[0] === APICommand.CUSTOM_MENU_SET_VALUE ? Boolean(res[3]) : enabled,
      axes:
        res[0] === APICommand.CUSTOM_MENU_SET_VALUE && (res[4] ?? 0) > 0
          ? res[4] & 0x03
          : reqAxes || 0x03,
    };
  }

  async setStudioSnapTapColor(
    rgb: [number, number, number],
  ): Promise<boolean> {
    const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [
        STUDIO_CHANNEL,
        StudioValueId.SNAP_TAP_COLOR,
        clamp(rgb[0]),
        clamp(rgb[1]),
        clamp(rgb[2]),
      ],
      'STUDIO_SNAP_TAP_COLOR',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE;
  }

  async setStudioTiming(
    tappingTermMs: number,
    comboTermMs = 45,
  ): Promise<{tappingTermMs: number; comboTermMs: number}> {
    const tap = Math.max(80, Math.min(500, Math.round(tappingTermMs)));
    const combo = Math.max(20, Math.min(120, Math.round(comboTermMs)));
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [
        STUDIO_CHANNEL,
        StudioValueId.TIMING,
        (tap >> 8) & 0xff,
        tap & 0xff,
        combo & 0xff,
      ],
      'STUDIO_SET_TIMING',
      false,
    );
    if (res[0] === APICommand.CUSTOM_MENU_SET_VALUE) {
      return {
        tappingTermMs: ((res[3] ?? 0) << 8) | (res[4] ?? 0) || tap,
        comboTermMs: res[5] || combo,
      };
    }
    return {tappingTermMs: tap, comboTermMs: combo};
  }

  async getStudioTapDanceSlot(slot: number): Promise<StudioTapDanceSlot | null> {
    if (slot < 0 || slot >= 8) return null;
    try {
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_GET_VALUE,
        [STUDIO_CHANNEL, StudioValueId.TD_SLOT, slot],
        'STUDIO_GET_TD',
        false,
      );
      if (res[0] !== APICommand.CUSTOM_MENU_GET_VALUE) return null;
      return {
        slot,
        enabled: Boolean(res[4]),
        tap: ((res[5] ?? 0) << 8) | (res[6] ?? 0),
        hold: ((res[7] ?? 0) << 8) | (res[8] ?? 0),
        doubleTap: ((res[9] ?? 0) << 8) | (res[10] ?? 0),
      };
    } catch {
      return null;
    }
  }

  async setStudioTapDanceSlot(slotCfg: StudioTapDanceSlot): Promise<boolean> {
    const {slot, enabled, tap, hold, doubleTap} = slotCfg;
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [
        STUDIO_CHANNEL,
        StudioValueId.TD_SLOT,
        slot & 0x07,
        enabled ? 1 : 0,
        (tap >> 8) & 0xff,
        tap & 0xff,
        (hold >> 8) & 0xff,
        hold & 0xff,
        (doubleTap >> 8) & 0xff,
        doubleTap & 0xff,
      ],
      'STUDIO_SET_TD',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE;
  }

  async getStudioComboSlot(slot: number): Promise<StudioComboSlot | null> {
    if (slot < 0 || slot >= 8) return null;
    try {
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_GET_VALUE,
        [STUDIO_CHANNEL, StudioValueId.COMBO_SLOT, slot],
        'STUDIO_GET_COMBO',
        false,
      );
      if (res[0] !== APICommand.CUSTOM_MENU_GET_VALUE) return null;
      return {
        slot,
        enabled: Boolean(res[4]),
        keyA: ((res[5] ?? 0) << 8) | (res[6] ?? 0),
        keyB: ((res[7] ?? 0) << 8) | (res[8] ?? 0),
        output: ((res[9] ?? 0) << 8) | (res[10] ?? 0),
      };
    } catch {
      return null;
    }
  }

  async setStudioComboSlot(slotCfg: StudioComboSlot): Promise<boolean> {
    const {slot, enabled, keyA, keyB, output} = slotCfg;
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [
        STUDIO_CHANNEL,
        StudioValueId.COMBO_SLOT,
        slot & 0x07,
        enabled ? 1 : 0,
        (keyA >> 8) & 0xff,
        keyA & 0xff,
        (keyB >> 8) & 0xff,
        keyB & 0xff,
        (output >> 8) & 0xff,
        output & 0xff,
      ],
      'STUDIO_SET_COMBO',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE;
  }

  async setStudioDebounce(
    mode: StudioDebounceMode,
    ms: number,
  ): Promise<{mode: StudioDebounceMode; ms: number}> {
    const clampedMs = Math.max(1, Math.min(25, Math.round(ms)));
    const nextMode: StudioDebounceMode = mode ? 1 : 0;
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.DEBOUNCE, nextMode, clampedMs],
      'STUDIO_SET_DEBOUNCE',
      false,
    );
    if (res[0] === APICommand.CUSTOM_MENU_SET_VALUE) {
      return {
        mode: res[3] ? 1 : 0,
        ms: Math.max(1, Math.min(25, res[4] ?? clampedMs)),
      };
    }
    return {mode: nextMode, ms: clampedMs};
  }

  async setStudioFnHint(enabled: boolean): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.FN_HINT, enabled ? 1 : 0],
      'STUDIO_SET_FN_HINT',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE
      ? Boolean(res[3])
      : enabled;
  }

  async setStudioBtEco(
    thresholdPct: number,
    action: StudioBtEcoAction,
  ): Promise<{threshold: number; action: StudioBtEcoAction; active: boolean}> {
    const rounded = Math.round(thresholdPct);
    const clampedThresh = rounded <= 0 ? 0 : Math.max(5, Math.min(50, rounded));
    const nextAction: StudioBtEcoAction = action ? 1 : 0;
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.BT_ECO, clampedThresh, nextAction],
      'STUDIO_SET_BT_ECO',
      false,
    );
    if (res[0] === APICommand.CUSTOM_MENU_SET_VALUE) {
      return {
        threshold: res[3] ?? clampedThresh,
        action: res[4] ? 1 : 0,
        active: Boolean(res[5]),
      };
    }
    return {threshold: clampedThresh, action: nextAction, active: false};
  }

  async savePerKeyArtToFlash(leds: [number, number, number][]): Promise<boolean> {
    const keys = leds.slice(0, 61);
    const CHUNK_SIZE = 8;
    for (let startIdx = 0; startIdx < keys.length; startIdx += CHUNK_SIZE) {
      const slice = keys.slice(startIdx, startIdx + CHUNK_SIZE);
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_SET_VALUE,
        [
          STUDIO_CHANNEL,
          StudioValueId.SET_ART_CHUNK,
          startIdx,
          slice.length,
          ...slice.flatMap(([r, g, b]) => [
            Math.max(0, Math.min(255, Math.round(r))),
            Math.max(0, Math.min(255, Math.round(g))),
            Math.max(0, Math.min(255, Math.round(b))),
          ]),
        ],
        'STUDIO_SET_ART_CHUNK',
        false,
      );
      if (res[0] !== APICommand.CUSTOM_MENU_SET_VALUE) {
        return false;
      }
    }
    const commitRes = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.ART_COMMIT, 1],
      'STUDIO_ART_COMMIT',
      false,
    );
    return commitRes[0] === APICommand.CUSTOM_MENU_SET_VALUE;
  }

  async toggleSavedPerKeyFlashArt(enable: boolean): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.ART_COMMIT, enable ? 2 : 0],
      'STUDIO_ART_TOGGLE',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE;
  }

  async getSavedPerKeyArtFromFlash(): Promise<[number, number, number][] | null> {
    const result: [number, number, number][] = [];
    const CHUNK_SIZE = 8;
    for (let startIdx = 0; startIdx < 61; startIdx += CHUNK_SIZE) {
      const count = Math.min(CHUNK_SIZE, 61 - startIdx);
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_GET_VALUE,
        [STUDIO_CHANNEL, StudioValueId.GET_ART_CHUNK, startIdx, count],
        'STUDIO_GET_ART_CHUNK',
        false,
      );
      if (res[0] !== APICommand.CUSTOM_MENU_GET_VALUE) {
        return null;
      }
      for (let i = 0; i < count; i++) {
        result.push([res[5 + i * 3] ?? 0, res[5 + i * 3 + 1] ?? 0, res[5 + i * 3 + 2] ?? 0]);
      }
    }
    return result;
  }

  async stopLiveRgbStream(): Promise<void> {
    try {
      const res = await this.hidCommand(
        APICommand.CUSTOM_MENU_SET_VALUE,
        [STUDIO_CHANNEL, StudioValueId.LIVE_SYNC, 0],
        'STUDIO_LIVE_STOP',
        false,
      );
      if (res[0] === APICommand.CUSTOM_MENU_SET_VALUE) {
        return;
      }
    } catch {
      // Fallback for v1 firmware that only implements SignalRGB disable
    }
    await this.disableCustomRgbStream();
  }

  async enterStudioBootloader(): Promise<boolean> {
    const res = await this.hidCommand(
      APICommand.CUSTOM_MENU_SET_VALUE,
      [STUDIO_CHANNEL, StudioValueId.BOOTLOADER, 0xa5, 0x5a, 0xc1, 0xd0],
      'STUDIO_BOOTLOADER',
      false,
    );
    return res[0] === APICommand.CUSTOM_MENU_SET_VALUE && res[7] === 0xaa;
  }

  async jumpToBootloader() {
    await this.hidCommand(APICommand.BOOTLOADER_JUMP);
  }

  async hidWriteOnly(command: Command, bytes: Array<number> = []): Promise<void> {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: async () => {
          const commandBytes = [COMMAND_START, command, ...bytes];
          const paddedArray = new Array(33).fill(0);
          commandBytes.forEach((val, idx) => {
            if (idx < paddedArray.length) {
              paddedArray[idx] = val;
            }
          });
          await this.getHID().write(paddedArray);
        },
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }

  async probeCustomRgbSupport(): Promise<{
    supported: boolean;
    totalLeds: number;
  }> {
    try {
      const versionResp = await this.hidCommand(
        APICommand.SIGNALRGB_GET_QMK_VERSION,
        [],
        'SIGNALRGB_GET_QMK_VERSION',
        false,
      );
      if (versionResp[0] !== APICommand.SIGNALRGB_GET_QMK_VERSION) {
        return {supported: false, totalLeds: 0};
      }
      const totalResp = await this.hidCommand(
        APICommand.SIGNALRGB_GET_TOTAL_LEDS,
        [],
        'SIGNALRGB_GET_TOTAL_LEDS',
        false,
      );
      return {
        supported: true,
        totalLeds: totalResp[1] ?? 64,
      };
    } catch {
      return {supported: false, totalLeds: 0};
    }
  }

  async streamPerKeyRgb(leds: [number, number, number][]): Promise<void> {
    await this.hidWriteOnly(APICommand.SIGNALRGB_SET_MODE_ENABLE);
    // SignalRGB QMK protocol caps each STREAM_RGB_DATA packet at 9 LEDs
    const CHUNK_SIZE = 9;
    for (let startIdx = 0; startIdx < leds.length; startIdx += CHUNK_SIZE) {
      const slice = leds.slice(startIdx, startIdx + CHUNK_SIZE);
      const payload = [
        startIdx,
        slice.length,
        ...slice.flatMap(([r, g, b]) => [
          Math.max(0, Math.min(255, Math.round(r))),
          Math.max(0, Math.min(255, Math.round(g))),
          Math.max(0, Math.min(255, Math.round(b))),
        ]),
      ];
      await this.hidWriteOnly(APICommand.SIGNALRGB_STREAM_RGB_DATA, payload);
      await this.timeout(4);
    }
  }

  async disableCustomRgbStream(): Promise<void> {
    await this.hidWriteOnly(APICommand.SIGNALRGB_SET_MODE_DISABLE);
  }

  async setKey(layer: Layer, row: Row, column: Column, val: number) {
    const res = await this.hidCommand(APICommand.DYNAMIC_KEYMAP_SET_KEYCODE, [
      layer,
      row,
      column,
      ...shiftFrom16Bit(val),
    ]);
    return shiftTo16Bit([res[4], res[5]]);
  }

  async getMacroCount() {
    const [, count] = await this.hidCommand(
      APICommand.DYNAMIC_KEYMAP_MACRO_GET_COUNT,
    );
    return count;
  }

  // size is 16 bit
  async getMacroBufferSize() {
    const [, hi, lo] = await this.hidCommand(
      APICommand.DYNAMIC_KEYMAP_MACRO_GET_BUFFER_SIZE,
    );
    return shiftTo16Bit([hi, lo]);
  }

  // From protocol: id_dynamic_keymap_macro_get_buffer <offset> <size> ^<data>
  // offset is 16bit. size is 8bit.
  async getMacroBytes(): Promise<number[]> {
    const macroBufferSize = await this.getMacroBufferSize();
    // Can only get 28 bytes at a time
    const size = 28;
    const bytesP = [];
    for (let offset = 0; offset < macroBufferSize; offset += 28) {
      bytesP.push(
        this.hidCommand(APICommand.DYNAMIC_KEYMAP_MACRO_GET_BUFFER, [
          ...shiftFrom16Bit(offset),
          size,
        ]),
      );
    }
    const allBytes = await Promise.all(bytesP);
    return allBytes.flatMap((bytes) => bytes.slice(4));
  }

  // From protocol: id_dynamic_keymap_macro_set_buffer <offset> <size> <data>
  // offset is 16bit. size is 8bit. data is ASCII characters and null (0x00) delimiters/terminator, maximum 28 bytes.
  // async setMacros(macros: Macros[]) {
  async setMacroBytes(data: number[]) {
    const macroBufferSize = await this.getMacroBufferSize();
    const size = data.length;
    if (size > macroBufferSize) {
      throw new Error(
        `Macro size (${size}) exceeds buffer size (${macroBufferSize})`,
      );
    }

    const lastOffset = macroBufferSize - 1;
    const lastOffsetBytes = shiftFrom16Bit(lastOffset);

    // Clear the entire macro buffer before rewriting
    await this.resetMacros();
    try {
      // set last byte in buffer to non-zero (0xFF) to indicate write-in-progress
      await this.hidCommand(APICommand.DYNAMIC_KEYMAP_MACRO_SET_BUFFER, [
        ...shiftFrom16Bit(lastOffset),
        1,
        0xff,
      ]);

      // Can only write 28 bytes at a time
      const bufferSize = 28;
      for (let offset = 0; offset < data.length; offset += bufferSize) {
        const buffer = data.slice(offset, offset + bufferSize);
        await this.hidCommand(APICommand.DYNAMIC_KEYMAP_MACRO_SET_BUFFER, [
          ...shiftFrom16Bit(offset),
          buffer.length,
          ...buffer,
        ]);
      }
    } finally {
      // set last byte in buffer to zero to indicate write finished
      await this.hidCommand(APICommand.DYNAMIC_KEYMAP_MACRO_SET_BUFFER, [
        ...lastOffsetBytes,
        1,
        0x00,
      ]);
    }
  }

  async resetMacros() {
    await this.hidCommand(APICommand.DYNAMIC_KEYMAP_MACRO_RESET);
  }

  get commandQueueWrapper() {
    if (!globalCommandQueue[this.kbAddr]) {
      globalCommandQueue[this.kbAddr] = {isFlushing: false, commandQueue: []};
      return globalCommandQueue[this.kbAddr];
    }
    return globalCommandQueue[this.kbAddr];
  }

  async timeout(time: number) {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: () =>
          new Promise((r) =>
            setTimeout(() => {
              r();
              res(undefined);
            }, time),
          ),
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }

  isCommandQueueIdle() {
    return (
      !this.commandQueueWrapper.isFlushing &&
      this.commandQueueWrapper.commandQueue.length === 0
    );
  }

  async waitForCommandQueueIdle() {
    if (this.isCommandQueueIdle()) {
      return;
    }

    await this.timeout(0);
  }

  async hidCommand(
    command: Command,
    bytes: Array<number> = [],
    commandName?: string,
    reportErrors = true,
  ): Promise<number[]> {
    return new Promise((res, rej) => {
      this.commandQueueWrapper.commandQueue.push({
        res,
        rej,
        args: [command, bytes, commandName, reportErrors],
      });
      if (!this.commandQueueWrapper.isFlushing) {
        this.flushQueue();
      }
    });
  }

  async flushQueue() {
    if (this.commandQueueWrapper.isFlushing === true) {
      return;
    }
    this.commandQueueWrapper.isFlushing = true;
    while (this.commandQueueWrapper.commandQueue.length !== 0) {
      const {res, rej, args} =
        this.commandQueueWrapper.commandQueue.shift() as CommandQueueEntry;
      // This allows us to queue promises in between hid commands, useful for timeouts
      if (typeof args === 'function') {
        try {
          await args();
          res();
        } catch (e) {
          rej(e);
        }
      } else {
        try {
          const ans = await this._hidCommand(...args);
          res(ans);
        } catch (e: any) {
          const reportErrors = args[3];
          if (reportErrors) {
            const deviceInfo = extractDeviceInfo(this.getHID());
            store.dispatch(
              logAppError({
                message: getMessageFromError(e),
                deviceInfo,
              }),
            );
          }
          rej(e);
        }
      }
    }
    this.commandQueueWrapper.isFlushing = false;
  }

  getHID() {
    return cache[this.kbAddr].hid;
  }

  addUISyncRequestHandler(handler: (request: UISyncRequest) => void) {
    return this.getHID().addInputReportHandler((buffer: Uint8Array) => {
      const request = parseUISyncRequest(buffer);
      if (!request) {
        return false;
      }

      handler(request);
      return true;
    });
  }

  async _hidCommand(
    command: Command,
    bytes: Array<number> = [],
    commandName?: string,
    reportErrors = true,
  ): Promise<any> {
    const commandBytes = [...[COMMAND_START, command], ...bytes];
    const paddedArray = new Array(33).fill(0);
    commandBytes.forEach((val, idx) => {
      paddedArray[idx] = val;
    });

    await this.getHID().write(paddedArray);

    const buffer = Array.from(await this.getByteBuffer());
    const bufferCommandBytes = buffer.slice(0, commandBytes.length - 1);
    if (!eqArr(commandBytes.slice(1), bufferCommandBytes)) {
      if (reportErrors) {
        console.error(
          `Command for ${this.kbAddr}:`,
          commandBytes,
          'Bad Resp:',
          buffer,
        );

        const deviceInfo = extractDeviceInfo(this.getHID());
        store.dispatch(
          logKeyboardAPIError({
            commandName: commandName ?? APICommandValueToName[command],
            commandBytes: commandBytes.slice(1),
            responseBytes: buffer,
            deviceInfo,
          }),
        );
      }

      throw new Error('Receiving incorrect response for command');
    }
    console.debug(
      `Command for ${this.kbAddr}`,
      commandBytes,
      'Correct Resp:',
      buffer,
    );
    return buffer;
  }
}
