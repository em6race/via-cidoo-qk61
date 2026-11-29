import {useEffect, useState} from 'react';
import {TestKeyState} from 'src/types/types';
import {getByteForCode} from './key';
import {mapEvtToKeycode} from './key-event';
import v12BasicKeyToByte from './key-to-byte/v12';
import {QK61_TEST_KEYCODES} from './offline-studio';

type TestKeys = {[index: number]: TestKeyState};

function getQk61IndexByEvent(evt: KeyboardEvent): number {
  const code = mapEvtToKeycode(evt);
  if (!code) return -1;
  try {
    const byte = getByteForCode(code, v12BasicKeyToByte);
    const direct = QK61_TEST_KEYCODES.indexOf(byte);
    if (direct !== -1) return direct;
    // Key 0 in QK61 default map is KC_GESC (0x7c16), while browser emits Escape -> KC_ESC (0x0029)
    if (byte === v12BasicKeyToByte.KC_ESC) {
      return 0;
    }
    return -1;
  } catch {
    return -1;
  }
}

export const useGlobalKeys = (enableGlobalKeys: boolean) => {
  const startMatrixTest = !enableGlobalKeys;
  const selectedKeysState = useState<TestKeys>({});
  const [selectedKeys, setSelectedKeys] = selectedKeysState;

  function downHandler(evt: KeyboardEvent) {
    evt.preventDefault();
    const idx = getQk61IndexByEvent(evt);
    if (
      !startMatrixTest &&
      !evt.repeat &&
      idx !== -1 &&
      selectedKeys[idx] !== TestKeyState.KeyDown
    ) {
      setSelectedKeys((prev) => ({
        ...prev,
        [idx]: TestKeyState.KeyDown,
      }));
    }
  }

  const upHandler = (evt: KeyboardEvent) => {
    evt.preventDefault();
    const idx = getQk61IndexByEvent(evt);
    if (
      !startMatrixTest &&
      idx !== -1 &&
      selectedKeys[idx] !== TestKeyState.KeyUp
    ) {
      setSelectedKeys((prev) => ({
        ...prev,
        [idx]: TestKeyState.KeyUp,
      }));
    }
  };

  useEffect(() => {
    if (enableGlobalKeys) {
      window.addEventListener('keydown', downHandler);
      window.addEventListener('keyup', upHandler);
    }
    return () => {
      window.removeEventListener('keydown', downHandler);
      window.removeEventListener('keyup', upHandler);
    };
  }, [enableGlobalKeys]);

  return selectedKeysState;
};
