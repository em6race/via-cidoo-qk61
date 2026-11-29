import type {
  AuthorizedDevice,
  ConnectedDevice,
  WebVIADevice,
} from '../types/types';

import {
  CIDOO_QK61_V2_PRODUCT_ID,
  CIDOO_QK61_V2_VENDOR_ID,
} from 'src/config/cidoo-qk61-v2';

var lastWriteTimestamp = Date.now();
// This is a bit cray
const globalBuffer: {
  [path: string]: {currTime: number; message: Uint8Array}[];
} = {};
const eventWaitBuffer: {
  [path: string]: ((a: Uint8Array) => void)[];
} = {};
type InputReportHandler = (message: Uint8Array) => boolean;
const inputReportHandlers: {
  [path: string]: InputReportHandler[];
} = {};
const attachedDevices = new WeakSet<HIDDevice>();
const filterHIDDevices = (devices: HIDDevice[]) =>
  devices.filter(
    (device) =>
      device.vendorId === CIDOO_QK61_V2_VENDOR_ID &&
      device.productId === CIDOO_QK61_V2_PRODUCT_ID &&
      device.collections?.some(
        (collection) =>
          collection.usage === 0x61 && collection.usagePage === 0xff60,
      ),
  );

const getVIAPathIdentifier = () =>
  (self.crypto && self.crypto.randomUUID && self.crypto.randomUUID()) ||
  `via-path:${Math.random()}`;

const tagDevice = (device: HIDDevice): WebVIADevice => {
  // This is super important in order to have a stable way to identify the same device
  // that was already scanned. It's a bit hacky but https://github.com/WICG/webhid/issues/7
  // ¯\_(ツ)_/¯
  const path = (device as any).__path || getVIAPathIdentifier();
  (device as any).__path = path;
  const HIDDevice = {
    _device: device,
    usage: 0x61,
    usagePage: 0xff60,
    interface: 0x0001,
    vendorId: device.vendorId ?? -1,
    productId: device.productId ?? -1,
    path,
    productName: device.productName,
  };
  return (ExtendedHID._cache[path] = HIDDevice);
};

// Attempt to forget device
export const tryForgetDevice = (device: ConnectedDevice | AuthorizedDevice) => {
  const cachedDevice = ExtendedHID._cache[device.path];
  if (cachedDevice) {
    return cachedDevice._device.forget();
  }
};

const ExtendedHID = {
  _cache: {} as {[key: string]: WebVIADevice},
  requestDevice: async () => {
    const requestedDevice = await navigator.hid.requestDevice({
      filters: [
        {
          vendorId: CIDOO_QK61_V2_VENDOR_ID,
          productId: CIDOO_QK61_V2_PRODUCT_ID,
          usagePage: 0xff60,
          usage: 0x61,
        },
      ],
    });
    const viaDevices = filterHIDDevices(requestedDevice);
    viaDevices.forEach(tagDevice);
    return viaDevices[0];
  },
  getFilteredDevices: async () => {
    try {
      const hidDevices = filterHIDDevices(await navigator.hid.getDevices());
      return hidDevices;
    } catch (e) {
      return [];
    }
  },
  devices: async (requestAuthorize = false) => {
    let devices = await ExtendedHID.getFilteredDevices();
    if (devices.length === 0 || requestAuthorize) {
      try {
        await ExtendedHID.requestDevice();
      } catch {
        // Keep existing authorized devices when user cancels or dialog unavailable
      }
      devices = await ExtendedHID.getFilteredDevices();
    }
    return devices.map(tagDevice);
  },
  HID: class HID {
    _hidDevice?: WebVIADevice;
    interface: number = -1;
    vendorId: number = -1;
    productId: number = -1;
    productName: string = '';
    path: string = '';
    openPromise: Promise<void> = Promise.resolve();
    private openingPromise: Promise<void> | null = null;
    constructor(path: string) {
      this._hidDevice = ExtendedHID._cache[path];
      if (this._hidDevice) {
        this.vendorId = this._hidDevice.vendorId;
        this.productId = this._hidDevice.productId;
        this.path = this._hidDevice.path;
        this.interface = this._hidDevice.interface;
        this.productName = this._hidDevice.productName;
        globalBuffer[this.path] = globalBuffer[this.path] || [];
        eventWaitBuffer[this.path] = eventWaitBuffer[this.path] || [];
        inputReportHandlers[this.path] = inputReportHandlers[this.path] || [];
        this.setupListeners();
        if (!this._hidDevice._device.opened) {
          void this.open().catch(() => {});
        }
      } else {
        throw new Error('Missing hid device in cache');
      }
    }
    async open() {
      if (!this._hidDevice) {
        return;
      }
      this.setupListeners();
      if (this._hidDevice._device.opened) {
        return;
      }
      if (this.openingPromise) {
        return this.openingPromise;
      }
      const p = this._hidDevice._device
        .open()
        .catch((err) => {
          if (this._hidDevice && !this._hidDevice._device.opened) {
            throw err;
          }
        })
        .finally(() => {
          if (this.openingPromise === p) {
            this.openingPromise = null;
          }
        });
      this.openingPromise = p;
      this.openPromise = p.catch(() => {});
      return p;
    }
    setupListeners() {
      if (this._hidDevice && !attachedDevices.has(this._hidDevice._device)) {
        attachedDevices.add(this._hidDevice._device);
        this._hidDevice._device.addEventListener('inputreport', (e) => {
          const message = new Uint8Array(e.data.buffer);
          const wasHandled = inputReportHandlers[this.path].some((handler) =>
            handler(message),
          );
          if (wasHandled) {
            return;
          }
          if (eventWaitBuffer[this.path].length !== 0) {
            // It should be impossible to have a handler in the buffer
            // that has a ts that happened after the current message
            // came in
            (eventWaitBuffer[this.path].shift() as any)(
              message,
            );
          } else {
            globalBuffer[this.path].push({
              currTime: Date.now(),
              message,
            });
          }
        });
      }
    }

    addInputReportHandler(handler: InputReportHandler) {
      inputReportHandlers[this.path] = inputReportHandlers[this.path] || [];
      inputReportHandlers[this.path].push(handler);
      return () => {
        inputReportHandlers[this.path] = inputReportHandlers[this.path].filter(
          (registeredHandler) => registeredHandler !== handler,
        );
      };
    }

    read(fn: (err?: Error, data?: ArrayBuffer) => void) {
      this.fastForwardGlobalBuffer(lastWriteTimestamp);
      if (globalBuffer[this.path].length > 0) {
        // this should be a noop normally
        fn(undefined, globalBuffer[this.path].shift()?.message as any);
      } else {
        eventWaitBuffer[this.path].push((data) => fn(undefined, data));
      }
    }

    readP = promisify((arg: any) => this.read(arg));

    // The idea is discard any messages that have happened before the time a command was issued
    // since time-travel is not possible yet...
    fastForwardGlobalBuffer(time: number) {
      let messagesLeft = globalBuffer[this.path].length;
      while (messagesLeft) {
        messagesLeft--;
        // message in buffer happened before requested time
        if (globalBuffer[this.path][0].currTime < time) {
          globalBuffer[this.path].shift();
        } else {
          break;
        }
      }
    }

    async write(arr: number[]) {
      if (this.openingPromise) {
        await this.openingPromise;
      }
      if (this._hidDevice && !this._hidDevice._device.opened) {
        await this.open();
      }
      const data = new Uint8Array(arr.slice(1));
      lastWriteTimestamp = Date.now();
      await this._hidDevice?._device.sendReport(0, data);
    }
  },
};

const promisify = (cb: Function) => () => {
  return new Promise((res, rej) => {
    cb((e: any, d: any) => {
      if (e) rej(e);
      else res(d);
    });
  });
};
export const HID = ExtendedHID;
