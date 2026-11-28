export function mapEvtToKeycode(evt: KeyboardEvent) {
  switch (evt.code) {
    case 'Digit1': {
      return 'KC_1';
    }
    case 'Digit2': {
      return 'KC_2';
    }
    case 'Digit3': {
      return 'KC_3';
    }
    case 'Digit4': {
      return 'KC_4';
    }
    case 'Digit5': {
      return 'KC_5';
    }
    case 'Digit6': {
      return 'KC_6';
    }
    case 'Digit7': {
      return 'KC_7';
    }
    case 'Digit8': {
      return 'KC_8';
    }
    case 'Digit9': {
      return 'KC_9';
    }
    case 'Digit0': {
      return 'KC_0';
    }
    case 'KeyA': {
      return 'KC_A';
    }
    case 'KeyB': {
      return 'KC_B';
    }
    case 'KeyC': {
      return 'KC_C';
    }
    case 'KeyD': {
      return 'KC_D';
    }
    case 'KeyE': {
      return 'KC_E';
    }
    case 'KeyF': {
      return 'KC_F';
    }
    case 'KeyG': {
      return 'KC_G';
    }
    case 'KeyH': {
      return 'KC_H';
    }
    case 'KeyI': {
      return 'KC_I';
    }
    case 'KeyJ': {
      return 'KC_J';
    }
    case 'KeyK': {
      return 'KC_K';
    }
    case 'KeyL': {
      return 'KC_L';
    }
    case 'KeyM': {
      return 'KC_M';
    }
    case 'KeyN': {
      return 'KC_N';
    }
    case 'KeyO': {
      return 'KC_O';
    }
    case 'KeyP': {
      return 'KC_P';
    }
    case 'KeyQ': {
      return 'KC_Q';
    }
    case 'KeyR': {
      return 'KC_R';
    }
    case 'KeyS': {
      return 'KC_S';
    }
    case 'KeyT': {
      return 'KC_T';
    }
    case 'KeyU': {
      return 'KC_U';
    }
    case 'KeyV': {
      return 'KC_V';
    }
    case 'KeyW': {
      return 'KC_W';
    }
    case 'KeyX': {
      return 'KC_X';
    }
    case 'KeyY': {
      return 'KC_Y';
    }
    case 'KeyZ': {
      return 'KC_Z';
    }
    case 'Comma': {
      return 'KC_COMM';
    }
    case 'Period': {
      return 'KC_DOT';
    }
    case 'Semicolon': {
      return 'KC_SCLN';
    }
    case 'Quote': {
      return 'KC_QUOT';
    }
    case 'BracketLeft': {
      return 'KC_LBRC';
    }
    case 'BracketRight': {
      return 'KC_RBRC';
    }
    case 'Backquote': {
      return 'KC_GRV';
    }
    case 'Slash': {
      return 'KC_SLSH';
    }
    case 'Backspace': {
      return 'KC_BSPC';
    }
    case 'Backslash': {
      return 'KC_BSLS';
    }
    case 'Minus': {
      return 'KC_MINS';
    }
    case 'Equal': {
      return 'KC_EQL';
    }
    case 'IntlRo': {
      return 'KC_RO';
    }
    case 'IntlYen': {
      return 'KC_JYEN';
    }
    case 'AltLeft': {
      return 'KC_LALT';
    }
    case 'AltRight': {
      return 'KC_RALT';
    }
    case 'CapsLock': {
      return 'KC_CAPS';
    }
    case 'ControlLeft': {
      return 'KC_LCTL';
    }
    case 'ControlRight': {
      return 'KC_RCTL';
    }
    case 'MetaLeft': {
      return 'KC_LGUI';
    }
    case 'MetaRight': {
      return 'KC_RGUI';
    }
    case 'OSLeft': {
      return 'KC_LGUI';
    }
    case 'OSRight': {
      return 'KC_RGUI';
    }
    case 'ShiftLeft': {
      return 'KC_LSFT';
    }
    case 'ShiftRight': {
      return 'KC_RSFT';
    }
    case 'ContextMenu': {
      return 'KC_APP';
    }
    case 'Apps': {
      return 'KC_APP';
    }
    case 'Enter': {
      return 'KC_ENT';
    }
    case 'Space': {
      return 'KC_SPC';
    }
    case 'Tab': {
      return 'KC_TAB';
    }
    case 'Delete': {
      return 'KC_DEL';
    }
    case 'End': {
      return 'KC_END';
    }
    case 'Help': {
      return 'KC_HELP';
    }
    case 'Home': {
      return 'KC_HOME';
    }
    case 'Insert': {
      return 'KC_INS';
    }
    case 'PageDown': {
      return 'KC_PGDN';
    }
    case 'PageUp': {
      return 'KC_PGUP';
    }
    case 'ArrowDown': {
      return 'KC_DOWN';
    }
    case 'ArrowLeft': {
      return 'KC_LEFT';
    }
    case 'ArrowRight': {
      return 'KC_RGHT';
    }
    case 'ArrowUp': {
      return 'KC_UP';
    }
    case 'Escape': {
      return 'KC_ESC';
    }
    case 'PrintScreen': {
      return 'KC_PSCR';
    }
    case 'ScrollLock': {
      return 'KC_SLCK';
    }
    case 'Pause': {
      return 'KC_PAUS';
    }
    case 'F1': {
      return 'KC_F1';
    }
    case 'F2': {
      return 'KC_F2';
    }
    case 'F3': {
      return 'KC_F3';
    }
    case 'F4': {
      return 'KC_F4';
    }
    case 'F5': {
      return 'KC_F5';
    }
    case 'F6': {
      return 'KC_F6';
    }
    case 'F7': {
      return 'KC_F7';
    }
    case 'F8': {
      return 'KC_F8';
    }
    case 'F9': {
      return 'KC_F9';
    }
    case 'F10': {
      return 'KC_F10';
    }
    case 'F11': {
      return 'KC_F11';
    }
    case 'F12': {
      return 'KC_F12';
    }
    case 'F13': {
      return 'KC_F13';
    }
    case 'F14': {
      return 'KC_F14';
    }
    case 'F15': {
      return 'KC_F15';
    }
    case 'F16': {
      return 'KC_F16';
    }
    case 'F17': {
      return 'KC_F17';
    }
    case 'F18': {
      return 'KC_F18';
    }
    case 'F19': {
      return 'KC_F19';
    }
    case 'F20': {
      return 'KC_F20';
    }
    case 'F21': {
      return 'KC_F21';
    }
    case 'F22': {
      return 'KC_F22';
    }
    case 'F23': {
      return 'KC_F23';
    }
    case 'F24': {
      return 'KC_F24';
    }
    case 'NumLock': {
      return 'KC_NLCK';
    }
    case 'Numpad0': {
      return 'KC_P0';
    }
    case 'Numpad1': {
      return 'KC_P1';
    }
    case 'Numpad2': {
      return 'KC_P2';
    }
    case 'Numpad3': {
      return 'KC_P3';
    }
    case 'Numpad4': {
      return 'KC_P4';
    }
    case 'Numpad5': {
      return 'KC_P5';
    }
    case 'Numpad6': {
      return 'KC_P6';
    }
    case 'Numpad7': {
      return 'KC_P7';
    }
    case 'Numpad8': {
      return 'KC_P8';
    }
    case 'Numpad9': {
      return 'KC_P9';
    }
    case 'NumpadAdd': {
      return 'KC_PPLS';
    }
    case 'NumpadComma': {
      return 'KC_COMM';
    }
    case 'NumpadDecimal': {
      return 'KC_PDOT';
    }
    case 'NumpadDivide': {
      return 'KC_PSLS';
    }
    case 'NumpadEnter': {
      return 'KC_PENT';
    }
    case 'NumpadEqual': {
      return 'KC_PEQL';
    }
    case 'NumpadMultiply': {
      return 'KC_PAST';
    }
    case 'NumpadSubtract': {
      return 'KC_PMNS';
    }
    case 'AudioVolumeUp': {
      return 'KC_VOLU';
    }
    case 'AudioVolumeDown': {
      return 'KC_VOLD';
    }
    case 'AudioVolumeMute': {
      return 'KC_MUTE';
    }
    default:
      console.error('Unreacheable keydown code', evt);
  }
}
