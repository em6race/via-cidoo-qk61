import React, {useEffect, useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBolt,
  faKeyboard,
  faLayerGroup,
  faSliders,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getLayerNames,
} from 'src/store/settingsSlice';
import {getByteForCode} from 'src/utils/key';
import {mapEvtToKeycode} from 'src/utils/key-event';
import {advancedStringToKeycode} from 'src/utils/advanced-keys';

const BuilderWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Card = styled.section`
  background: var(--bg_control);
  border: 1px solid var(--border_color_cell);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const CardHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const CardTitle = styled.h4`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color_label-highlighted);
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const CardHint = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--color_label);
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const ToggleChip = styled.button<{$active?: boolean}>`
  height: 32px;
  padding: 0 11px;
  border-radius: 7px;
  border: 1px solid
    ${(p) => (p.$active ? 'var(--color_accent)' : 'var(--border_color_icon)')};
  background: ${(p) => (p.$active ? 'var(--color_accent)' : 'var(--bg_menu)')};
  color: ${(p) =>
    p.$active ? 'var(--color_inside-accent)' : 'var(--color_label-highlighted)'};
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;

  &:hover {
    border-color: var(--color_accent);
  }
`;

const SelectInput = styled.select`
  height: 32px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_menu);
  color: var(--color_label-highlighted);
  font-size: 12.5px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--color_accent);
  }
`;

const AssignBtn = styled.button`
  height: 32px;
  padding: 0 14px;
  border-radius: 7px;
  border: 1px solid var(--color_accent);
  background: var(--color_accent);
  color: var(--color_inside-accent);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const CodePreview = styled.code`
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  color: var(--color_accent);
  font-family: var(--font-mono);
  font-size: 12px;
`;

const PresetGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const PresetBtn = styled.button`
  height: 30px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_menu);
  color: var(--color_label-highlighted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: var(--color_accent);
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const COMMON_KEYS: {label: string; code: string}[] = [
  {label: 'Esc', code: 'KC_ESC'},
  {label: 'Space', code: 'KC_SPC'},
  {label: 'Enter', code: 'KC_ENT'},
  {label: 'Tab', code: 'KC_TAB'},
  {label: 'Backspace', code: 'KC_BSPC'},
  {label: 'Delete', code: 'KC_DEL'},
  {label: 'Caps Lock', code: 'KC_CAPS'},
  {label: 'Grave / ~', code: 'KC_GRV'},
  {label: 'Up ↑', code: 'KC_UP'},
  {label: 'Down ↓', code: 'KC_DOWN'},
  {label: 'Left ←', code: 'KC_LEFT'},
  {label: 'Right →', code: 'KC_RGHT'},
  {label: 'Home', code: 'KC_HOME'},
  {label: 'End', code: 'KC_END'},
  {label: 'Page Up', code: 'KC_PGUP'},
  {label: 'Page Down', code: 'KC_PGDN'},
  {label: 'Insert', code: 'KC_INS'},
  {label: 'Print Screen', code: 'KC_PSCR'},
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
    label: ch,
    code: `KC_${ch}`,
  })),
  ...'1234567890'.split('').map((d) => ({
    label: d,
    code: `KC_${d}`,
  })),
  ...Array.from({length: 12}, (_, i) => ({
    label: `F${i + 1}`,
    code: `KC_F${i + 1}`,
  })),
];

const QUICK_COMBO_PRESETS: {label: string; code: string}[] = [
  {label: 'Ctrl + C', code: 'LCTL(KC_C)'},
  {label: 'Ctrl + V', code: 'LCTL(KC_V)'},
  {label: 'Ctrl + X', code: 'LCTL(KC_X)'},
  {label: 'Ctrl + Z', code: 'LCTL(KC_Z)'},
  {label: 'Ctrl + Shift + T', code: 'LCTL(LSFT(KC_T))'},
  {label: 'Alt + Tab', code: 'LALT(KC_TAB)'},
  {label: 'Alt + F4', code: 'LALT(KC_F4)'},
  {label: 'Win + D', code: 'LGUI(KC_D)'},
  {label: 'Win + Shift + S', code: 'LGUI(LSFT(KC_S))'},
  {label: 'Ctrl + Alt + Del', code: 'LCTL(LALT(KC_DEL))'},
];

const MOD_TAP_OPTIONS: {label: string; modMask: string}[] = [
  {label: 'Left Ctrl', modMask: 'MOD_LCTL'},
  {label: 'Left Shift', modMask: 'MOD_LSFT'},
  {label: 'Left Alt', modMask: 'MOD_LALT'},
  {label: 'Left Win (GUI)', modMask: 'MOD_LGUI'},
  {label: 'Right Ctrl', modMask: 'MOD_RCTL'},
  {label: 'Right Shift', modMask: 'MOD_RSFT'},
  {label: 'Right Alt', modMask: 'MOD_RALT'},
  {label: 'Meh (Ctrl+Shift+Alt)', modMask: 'MOD_MEH'},
  {label: 'Hyper (Ctrl+Shift+Alt+Win)', modMask: 'MOD_HYPR'},
];

const MOD_BITS: Record<string, number> = {
  ctrl: 0x0100,
  shift: 0x0200,
  alt: 0x0400,
  gui: 0x0800,
};

function buildModComboString(
  mods: {ctrl: boolean; shift: boolean; alt: boolean; gui: boolean},
  keyCode: string,
): string {
  const wrappers: string[] = [];
  if (mods.ctrl) wrappers.push('LCTL');
  if (mods.shift) wrappers.push('LSFT');
  if (mods.alt) wrappers.push('LALT');
  if (mods.gui) wrappers.push('LGUI');
  if (wrappers.length === 0) return keyCode;
  return `${wrappers.join('(')}(${keyCode}${')'.repeat(wrappers.length)}`;
}

export function eventToQmkByte(
  evt: KeyboardEvent,
  basicKeyToByte: Record<string, number>,
): {byte: number; label: string} | null {
  const mapped = mapEvtToKeycode(evt);
  if (!mapped) return null;
  const baseByte = basicKeyToByte[mapped];
  if (baseByte === undefined) return null;

  const isModifierKey = [
    'KC_LCTL',
    'KC_RCTL',
    'KC_LSFT',
    'KC_RSFT',
    'KC_LALT',
    'KC_RALT',
    'KC_LGUI',
    'KC_RGUI',
  ].includes(mapped);

  if (isModifierKey) {
    return {byte: baseByte, label: mapped};
  }

  let modMask = 0;
  const modNames: string[] = [];
  if (evt.ctrlKey) {
    modMask |= MOD_BITS.ctrl;
    modNames.push('LCTL');
  }
  if (evt.shiftKey) {
    modMask |= MOD_BITS.shift;
    modNames.push('LSFT');
  }
  if (evt.altKey) {
    modMask |= MOD_BITS.alt;
    modNames.push('LALT');
  }
  if (evt.metaKey) {
    modMask |= MOD_BITS.gui;
    modNames.push('LGUI');
  }

  const label = modNames.length
    ? `${modNames.join('(')}(${mapped}${')'.repeat(modNames.length)}`
    : mapped;

  return {
    byte: modMask | baseByte,
    label,
  };
}

export const CustomKeyBuilder: React.FC<{
  basicKeyToByte: Record<string, number>;
  selectedKey: number | null;
  onAssignByte: (byte: number) => void;
}> = ({basicKeyToByte, selectedKey, onAssignByte}) => {
  const {i18n} = useTranslation();
  const dispatch = useAppDispatch();
  const layerNames = useAppSelector(getLayerNames);
  const uk = i18n.language?.startsWith('uk');

  const [capturing, setCapturing] = useState(false);
  const [capturedLabel, setCapturedLabel] = useState<string | null>(null);

  const [mods, setMods] = useState({
    ctrl: true,
    shift: false,
    alt: false,
    gui: false,
  });
  const [comboKey, setComboKey] = useState('KC_C');

  const [ltTapKey, setLtTapKey] = useState('KC_SPC');
  const [ltLayer, setLtLayer] = useState(1);

  const [mtTapKey, setMtTapKey] = useState('KC_ESC');
  const [mtMod, setMtMod] = useState('MOD_LCTL');

  const hasSelection = selectedKey !== null;

  useEffect(() => {
    if (!capturing) return;
    dispatch(disableGlobalHotKeys());

    const handleKeyDown = (evt: KeyboardEvent) => {
      evt.preventDefault();
      evt.stopPropagation();

      // Let user press a non-modifier key to complete combo, or Escape alone
      const isPureMod = [
        'ControlLeft',
        'ControlRight',
        'ShiftLeft',
        'ShiftRight',
        'AltLeft',
        'AltRight',
        'MetaLeft',
        'MetaRight',
      ].includes(evt.code);
      if (isPureMod) {
        return;
      }

      const result = eventToQmkByte(evt, basicKeyToByte);
      if (result) {
        setCapturedLabel(result.label);
        if (hasSelection) {
          onAssignByte(result.byte);
        }
      }
      setCapturing(false);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      dispatch(enableGlobalHotKeys());
    };
  }, [capturing, basicKeyToByte, dispatch, hasSelection, onAssignByte]);

  const comboPreview = useMemo(
    () => buildModComboString(mods, comboKey),
    [mods, comboKey],
  );

  const comboByte = useMemo(() => {
    const base = basicKeyToByte[comboKey];
    if (base === undefined) return 0;
    let mask = 0;
    if (mods.ctrl) mask |= MOD_BITS.ctrl;
    if (mods.shift) mask |= MOD_BITS.shift;
    if (mods.alt) mask |= MOD_BITS.alt;
    if (mods.gui) mask |= MOD_BITS.gui;
    return mask | base;
  }, [mods, comboKey, basicKeyToByte]);

  const ltCodeStr = `LT(${ltLayer}, ${ltTapKey})`;
  const ltByte = useMemo(
    () => advancedStringToKeycode(ltCodeStr, basicKeyToByte),
    [ltCodeStr, basicKeyToByte],
  );

  const mtCodeStr = `MT(${mtMod}, ${mtTapKey})`;
  const mtByte = useMemo(
    () => advancedStringToKeycode(mtCodeStr, basicKeyToByte),
    [mtCodeStr, basicKeyToByte],
  );

  const assignCodeString = (codeStr: string) => {
    try {
      const byte = getByteForCode(codeStr, basicKeyToByte);
      onAssignByte(byte);
    } catch {
      const adv = advancedStringToKeycode(codeStr, basicKeyToByte);
      if (adv) onAssignByte(adv);
    }
  };

  return (
    <BuilderWrapper>
      <Card>
        <CardHeader>
          <CardTitle>
            <FontAwesomeIcon icon={faKeyboard} />
            {uk
              ? 'Захоплення з фізичної клавіатури'
              : 'Capture from Physical Keyboard'}
          </CardTitle>
          {capturedLabel && <CodePreview>{capturedLabel}</CodePreview>}
        </CardHeader>
        <CardHint>
          {uk
            ? 'Оберіть клавішу на макеті вище, натисніть «Захопити клавішу» і просто натисніть потрібну клавішу або комбінацію (наприклад Ctrl+Shift+T) на своїй клавіатурі.'
            : 'Select a key above, click Capture Key, then press any key or shortcut (like Ctrl+Shift+T) on your keyboard to bind it.'}
        </CardHint>
        <Row>
          <ToggleChip
            type="button"
            $active={capturing}
            disabled={!hasSelection}
            onClick={() => setCapturing((v) => !v)}
          >
            {capturing
              ? uk
                ? 'Натисніть клавішу або комбінацію...'
                : 'Press any key or combo...'
              : uk
                ? 'Захопити клавішу'
                : 'Capture Key'}
          </ToggleChip>
          {!hasSelection && (
            <span style={{fontSize: 12, color: 'var(--color_label)'}}>
              {uk
                ? 'Спочатку клікніть на клавішу на макеті QK61 V2 вище'
                : 'Select a key on the QK61 V2 layout above first'}
            </span>
          )}
        </Row>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <FontAwesomeIcon icon={faBolt} />
            {uk ? 'Конструктор гарячих клавіш (Комбо)' : 'Shortcut / Modifier Combo Builder'}
          </CardTitle>
          <CodePreview>{comboPreview}</CodePreview>
        </CardHeader>
        <Row>
          <ToggleChip
            type="button"
            $active={mods.ctrl}
            onClick={() => setMods((m) => ({...m, ctrl: !m.ctrl}))}
          >
            Ctrl
          </ToggleChip>
          <ToggleChip
            type="button"
            $active={mods.shift}
            onClick={() => setMods((m) => ({...m, shift: !m.shift}))}
          >
            Shift
          </ToggleChip>
          <ToggleChip
            type="button"
            $active={mods.alt}
            onClick={() => setMods((m) => ({...m, alt: !m.alt}))}
          >
            Alt
          </ToggleChip>
          <ToggleChip
            type="button"
            $active={mods.gui}
            onClick={() => setMods((m) => ({...m, gui: !m.gui}))}
          >
            Win / Cmd
          </ToggleChip>
          <SelectInput
            value={comboKey}
            onChange={(e) => setComboKey(e.target.value)}
            aria-label="Combo base key"
          >
            {COMMON_KEYS.map((k) => (
              <option key={k.code} value={k.code}>
                {k.label} ({k.code})
              </option>
            ))}
          </SelectInput>
          <AssignBtn
            type="button"
            disabled={!hasSelection || comboByte === 0}
            onClick={() => onAssignByte(comboByte)}
          >
            {uk ? 'Призначити' : 'Assign'}
          </AssignBtn>
        </Row>
        <PresetGrid>
          {QUICK_COMBO_PRESETS.map((preset) => (
            <PresetBtn
              key={preset.code}
              type="button"
              disabled={!hasSelection}
              onClick={() => assignCodeString(preset.code)}
            >
              {preset.label}
            </PresetBtn>
          ))}
        </PresetGrid>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <FontAwesomeIcon icon={faLayerGroup} />
            {uk
              ? 'Layer-Tap (Тап = Клавіша, Утримання = Шар)'
              : 'Layer-Tap (Tap = Key, Hold = Layer)'}
          </CardTitle>
          <CodePreview>{ltCodeStr}</CodePreview>
        </CardHeader>
        <Row>
          <SelectInput
            value={ltTapKey}
            onChange={(e) => setLtTapKey(e.target.value)}
            aria-label="Layer-Tap key"
          >
            {COMMON_KEYS.map((k) => (
              <option key={k.code} value={k.code}>
                Tap: {k.label}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={ltLayer}
            onChange={(e) => setLtLayer(Number(e.target.value))}
            aria-label="Layer-Tap target layer"
          >
            {[0, 1, 2, 3].map((idx) => (
              <option key={idx} value={idx}>
                Hold: Layer {idx} ({layerNames[idx] || `L${idx}`})
              </option>
            ))}
          </SelectInput>
          <AssignBtn
            type="button"
            disabled={!hasSelection || ltByte === 0}
            onClick={() => onAssignByte(ltByte)}
          >
            {uk ? 'Призначити' : 'Assign'}
          </AssignBtn>
        </Row>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <FontAwesomeIcon icon={faSliders} />
            {uk
              ? 'Mod-Tap (Тап = Клавіша, Утримання = Модифікатор)'
              : 'Mod-Tap (Tap = Key, Hold = Modifier)'}
          </CardTitle>
          <CodePreview>{mtCodeStr}</CodePreview>
        </CardHeader>
        <Row>
          <SelectInput
            value={mtTapKey}
            onChange={(e) => setMtTapKey(e.target.value)}
            aria-label="Mod-Tap key"
          >
            {COMMON_KEYS.map((k) => (
              <option key={k.code} value={k.code}>
                Tap: {k.label}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={mtMod}
            onChange={(e) => setMtMod(e.target.value)}
            aria-label="Mod-Tap hold modifier"
          >
            {MOD_TAP_OPTIONS.map((m) => (
              <option key={m.modMask} value={m.modMask}>
                Hold: {m.label}
              </option>
            ))}
          </SelectInput>
          <AssignBtn
            type="button"
            disabled={!hasSelection || mtByte === 0}
            onClick={() => onAssignByte(mtByte)}
          >
            {uk ? 'Призначити' : 'Assign'}
          </AssignBtn>
        </Row>
      </Card>
    </BuilderWrapper>
  );
};
