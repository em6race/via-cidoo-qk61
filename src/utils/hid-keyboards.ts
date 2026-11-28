import type {Device, VendorProductIdMap} from '../types/types';
import {canConnect} from './keyboard-api';
import {scanDevices} from './usb-hid';
import {CIDOO_QK61_V2_VPID} from 'src/config/cidoo-qk61-v2';

export function getVendorProductId(vendorId: number, productId: number) {
  // JS bitwise operations is only 32-bit so we lose numbers if we shift too high
  return vendorId * 65536 + productId;
}

const isCidooQk61 = (
  {productId, vendorId}: Device,
  vpidMap: VendorProductIdMap,
) => {
  const vpid = getVendorProductId(vendorId, productId);
  return vpid === CIDOO_QK61_V2_VPID && Boolean(vpidMap[vpid]);
};

export const getRecognisedDevices = async (
  vpidMap: VendorProductIdMap,
  forceRequest = false,
) => {
  const usbDevices = await scanDevices(forceRequest);
  return usbDevices.filter((device) => {
    return isCidooQk61(device, vpidMap) && canConnect(device);
  });
};
