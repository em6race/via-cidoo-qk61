import React, {useEffect, useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBan,
  faBolt,
  faEarListen,
  faLayerGroup,
  faMagnifyingGlass,
  faSliders,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getBasicKeyToByte} from 'src/store/definitionsSlice';
import {
  getIsListening,
  getSelectedKeymap,
  getSelectedKeys,
  getSelectedLayerIndex,
  setListening,
  updateKeysBatch,
} from 'src/store/keymapSlice';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getLayerNames,
  getMacroMetaMap,
  getStudioBehaviors,
  setBehaviorTiming,
  setComboSlotLocal,
  setTapDanceSlotLocal,
} from 'src/store/settingsSlice';
import {
  getSelectedStudioTelemetry,
  setStudioHardwareOption,
  syncBehaviorTimingToDevice,
  syncComboSlotToDevice,
  syncTapDanceSlotToDevice,
} from 'src/store/menusSlice';
import type {StudioDebounceMode} from 'src/utils/keyboard-api';
import {advancedStringToKeycode} from 'src/utils/advanced-keys';
import {usePhysicalKeyCapture} from 'src/components/panes/configure-panes/custom-key-builder';
import {
  ActionTile,
  Card,
  CardHeader,
  CardTitle,
  InputField,
  InspectorHeader,
  InspectorRoot,
  InspectorScroll,
  InspectorTitle,
  MonoPill,
  MutedText,
  PrimaryBtn,
  RowWrap,
  SelectInput,
  SpaceBetween,
  StudioBtn,
  SubTabBar,
  SubTabBtn,
  TileGrid,
} from '../StudioStyles';
import type {RemapTab} from '../StudioTypes';
import {
  ACTION_CATALOG,
  type ActionCategory,
  BEHAVIOR_KEY_OPTIONS,
  formatByteShort,
  resolveCodeToByte,
} from './ActionCatalog';

const SearchWrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const SliderTrack = styled.input`
  width: 100%;
  accent-color: #3b82f6;
  cursor: pointer;
`;

const MOD_OPTIONS = [
  {label: 'Ctrl', modMask: 'MOD_LCTL'},
  {label: 'Shift', modMask: 'MOD_LSFT'},
  {label: 'Alt', modMask: 'MOD_LALT'},
  {label: 'Win', modMask: 'MOD_LGUI'},
  {label: 'R-Ctrl', modMask: 'MOD_RCTL'},
  {label: 'R-Shift', modMask: 'MOD_RSFT'},
  {label: 'R-Alt', modMask: 'MOD_RALT'},
  {label: 'Meh', modMask: 'MOD_MEH'},
  {label: 'Hyper', modMask: 'MOD_HYPR'},
];

const MINI_PICKER_MODS: Record<string, number> = {
  ctrl: 0x0100,
  shift: 0x0200,
  alt: 0x0400,
  gui: 0x0800,
};

export const RemapInspector: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const {basicKeyToByte, byteToKey} = useAppSelector(getBasicKeyToByte);
  const matrixKeycodes = useAppSelector(getSelectedKeymap) || [];
  const selectedKeys = useAppSelector(getSelectedKeys);
  const selectedLayer = useAppSelector(getSelectedLayerIndex);
  const isListening = useAppSelector(getIsListening);
  const layerNames = useAppSelector(getLayerNames);
  const macroMetaMap = useAppSelector(getMacroMetaMap);
  const telemetry = useAppSelector(getSelectedStudioTelemetry);
  const behaviors = useAppSelector(getStudioBehaviors);

  const [tab, setTab] = useState<RemapTab>('actions');
  const [category, setCategory] = useState<ActionCategory>('all');
  const [search, setSearch] = useState('');

  // Hold-Tap state
  const [mtMod, setMtMod] = useState('MOD_LCTL');
  const [mtTapCode, setMtTapCode] = useState('KC_ESC');
  const [ltLayer, setLtLayer] = useState(2);
  const [ltTapCode, setLtTapCode] = useState('KC_SPC');
  const [tapTermDraft, setTapTermDraft] = useState(behaviors.tappingTermMs);
  const [comboTermDraft, setComboTermDraft] = useState(behaviors.comboTermMs);
  const [debounceModeDraft, setDebounceModeDraft] = useState<StudioDebounceMode>(
    behaviors.debounceMode === 1 ? 1 : 0,
  );
  const [debounceMsDraft, setDebounceMsDraft] = useState(
    behaviors.debounceMs ?? 5,
  );
  const [timingSaving, setTimingSaving] = useState(false);
  const [responseSaving, setResponseSaving] = useState(false);

  // Tap Dance slot editor state
  const [tdIndex, setTdIndex] = useState(0);
  const activeTd = behaviors.tapDanceSlots[tdIndex];
  const [tdEnabled, setTdEnabled] = useState(activeTd.enabled);
  const [tdTap, setTdTap] = useState(activeTd.tap || 0x002c);
  const [tdHold, setTdHold] = useState(activeTd.hold || 0);
  const [tdDouble, setTdDouble] = useState(activeTd.doubleTap || 0);

  // Combos state: 1-key modifier shortcut + 2-key matrix combo slots
  const [scMods, setScMods] = useState({
    ctrl: true,
    shift: false,
    alt: false,
    gui: false,
  });
  const [scKey, setScKey] = useState('KC_C');
  const [comboIdx, setComboIdx] = useState(0);
  const activeCombo = behaviors.comboSlots[comboIdx];
  const [comboEnabled, setComboEnabled] = useState(activeCombo.enabled);
  const [comboA, setComboA] = useState(activeCombo.keyA || 0x000d); // J
  const [comboB, setComboB] = useState(activeCombo.keyB || 0x000e); // K
  const [comboOut, setComboOut] = useState(activeCombo.output || 0x0029); // Esc

  const [miniCaptureTarget, setMiniCaptureTarget] = useState<
    null | 'tdTap' | 'tdHold' | 'tdDouble' | 'comboA' | 'comboB' | 'comboOut'
  >(null);

  useEffect(() => {
    setTapTermDraft(behaviors.tappingTermMs);
    setComboTermDraft(behaviors.comboTermMs);
    setDebounceModeDraft(behaviors.debounceMode === 1 ? 1 : 0);
    setDebounceMsDraft(behaviors.debounceMs ?? 5);
  }, [
    behaviors.tappingTermMs,
    behaviors.comboTermMs,
    behaviors.debounceMode,
    behaviors.debounceMs,
  ]);

  const applyDebounce = async (
    nextMode: StudioDebounceMode,
    nextMs: number,
  ) => {
    const clampedMs = Math.max(1, Math.min(25, Math.round(nextMs)));
    setDebounceModeDraft(nextMode);
    setDebounceMsDraft(clampedMs);
    dispatch(setBehaviorTiming({debounceMode: nextMode, debounceMs: clampedMs}));
    if (!telemetry?.v4Supported) {
      return;
    }
    setResponseSaving(true);
    try {
      await dispatch(
        setStudioHardwareOption({
          debounceMode: nextMode,
          debounceMs: clampedMs,
        }),
      );
    } finally {
      setResponseSaving(false);
    }
  };

  useEffect(() => {
    const slot = behaviors.tapDanceSlots[tdIndex];
    setTdEnabled(slot.enabled);
    setTdTap(slot.tap || 0x002c);
    setTdHold(slot.hold || 0);
    setTdDouble(slot.doubleTap || 0);
  }, [tdIndex, behaviors.tapDanceSlots]);

  useEffect(() => {
    const slot = behaviors.comboSlots[comboIdx];
    setComboEnabled(slot.enabled);
    setComboA(slot.keyA || 0x000d);
    setComboB(slot.keyB || 0x000e);
    setComboOut(slot.output || 0x0029);
  }, [comboIdx, behaviors.comboSlots]);

  usePhysicalKeyCapture(
    miniCaptureTarget !== null,
    basicKeyToByte,
    (res) => {
      if (miniCaptureTarget === 'tdTap') setTdTap(res.byte);
      if (miniCaptureTarget === 'tdHold') setTdHold(res.byte);
      if (miniCaptureTarget === 'tdDouble') setTdDouble(res.byte);
      if (miniCaptureTarget === 'comboA') setComboA(res.byte & 0xff);
      if (miniCaptureTarget === 'comboB') setComboB(res.byte & 0xff);
      if (miniCaptureTarget === 'comboOut') setComboOut(res.byte);
    },
    () => setMiniCaptureTarget(null),
  );

  const hasSelection = selectedKeys.length > 0;
  const primaryByte =
    selectedKeys.length > 0 ? matrixKeycodes[selectedKeys[0]] ?? 0 : null;

  const assignByte = (byte: number) => {
    if (!hasSelection) return;
    dispatch(updateKeysBatch(selectedKeys, byte));
  };

  const assignCode = (codeStr: string) => {
    const byte = resolveCodeToByte(codeStr, basicKeyToByte);
    assignByte(byte);
  };

  const filteredActions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const macroTiles = Array.from({length: 16}, (_, i) => {
      const customName = macroMetaMap[i]?.name?.trim();
      return {
        code: `MACRO(${i})`,
        label: customName || `Macro #${i}`,
        sublabel: `M${i}`,
        category: 'macros' as const,
      };
    });

    const pool =
      category === 'macros'
        ? macroTiles
        : category === 'all'
          ? [...ACTION_CATALOG, ...macroTiles]
          : ACTION_CATALOG.filter((a) => a.category === category);

    if (!q) return pool;
    return pool.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        (item.sublabel?.toLowerCase().includes(q) ?? false),
    );
  }, [category, search, macroMetaMap]);

  const mtCodeStr = `MT(${mtMod}, ${mtTapCode})`;
  const mtByte = useMemo(
    () => advancedStringToKeycode(mtCodeStr, basicKeyToByte),
    [mtCodeStr, basicKeyToByte],
  );

  const ltCodeStr = `LT(${ltLayer}, ${ltTapCode})`;
  const ltByte = useMemo(
    () => advancedStringToKeycode(ltCodeStr, basicKeyToByte),
    [ltCodeStr, basicKeyToByte],
  );

  const scByte = useMemo(() => {
    const base = basicKeyToByte[scKey] ?? 0;
    if (!base) return 0;
    let mask = 0;
    if (scMods.ctrl) mask |= MINI_PICKER_MODS.ctrl;
    if (scMods.shift) mask |= MINI_PICKER_MODS.shift;
    if (scMods.alt) mask |= MINI_PICKER_MODS.alt;
    if (scMods.gui) mask |= MINI_PICKER_MODS.gui;
    return mask | base;
  }, [scMods, scKey, basicKeyToByte]);

  const renderKeySelector = (
    value: number,
    onChange: (byte: number) => void,
    captureKey: 'tdTap' | 'tdHold' | 'tdDouble' | 'comboA' | 'comboB' | 'comboOut',
    allowLayer = true,
  ) => {
    const currentCode =
      BEHAVIOR_KEY_OPTIONS.find(
        (opt) => resolveCodeToByte(opt.code, basicKeyToByte) === value,
      )?.code ?? '';
    return (
      <RowWrap style={{flex: 1, flexWrap: 'nowrap'}}>
        <SelectInput
          style={{flex: 1}}
          value={currentCode}
          onChange={(e) => {
            if (!e.target.value) return;
            onChange(resolveCodeToByte(e.target.value, basicKeyToByte));
          }}
        >
          {!currentCode && (
            <option value="">
              {formatByteShort(value, basicKeyToByte, byteToKey)}
            </option>
          )}
          {BEHAVIOR_KEY_OPTIONS.filter(
            (o) => allowLayer || (!o.code.startsWith('MO(') && !o.code.startsWith('TO(')),
          ).map((o) => (
            <option key={o.code} value={o.code}>
              {o.label}
            </option>
          ))}
        </SelectInput>
        <StudioBtn
          type="button"
          $active={miniCaptureTarget === captureKey}
          title={t('studio.stage.listenBtn')}
          onClick={() =>
            setMiniCaptureTarget((cur) => (cur === captureKey ? null : captureKey))
          }
        >
          <FontAwesomeIcon size="xs" icon={faEarListen} />
        </StudioBtn>
      </RowWrap>
    );
  };

  return (
    <InspectorRoot>
      <InspectorHeader>
        <InspectorTitle>
          <span>{t('studio.nav.remap')}</span>
        </InspectorTitle>
        {selectedKeys.length === 1 && primaryByte !== null ? (
          <MonoPill $accent>
            {formatByteShort(primaryByte, basicKeyToByte, byteToKey)}
          </MonoPill>
        ) : selectedKeys.length > 1 ? (
          <MonoPill $accent>
            {t('studio.stage.selectedMany', {count: selectedKeys.length})}
          </MonoPill>
        ) : (
          <MonoPill>L{selectedLayer}</MonoPill>
        )}
      </InspectorHeader>

      <SubTabBar>
        <SubTabBtn
          type="button"
          $active={tab === 'actions'}
          onClick={() => setTab('actions')}
        >
          {t('studio.remap.tabs.actions')}
        </SubTabBtn>
        <SubTabBtn
          type="button"
          $active={tab === 'holdTap'}
          onClick={() => setTab('holdTap')}
        >
          {t('studio.remap.tabs.holdTap')}
        </SubTabBtn>
        <SubTabBtn
          type="button"
          $active={tab === 'tapDance'}
          onClick={() => setTab('tapDance')}
        >
          {t('studio.remap.tabs.tapDance')}
        </SubTabBtn>
        <SubTabBtn
          type="button"
          $active={tab === 'combos'}
          onClick={() => setTab('combos')}
        >
          {t('studio.remap.tabs.combos')}
        </SubTabBtn>
        <SubTabBtn
          type="button"
          $active={tab === 'response'}
          onClick={() => setTab('response')}
        >
          {t('studio.remap.tabs.response')}
        </SubTabBtn>
      </SubTabBar>

      <InspectorScroll>
        {!hasSelection && tab === 'actions' && (
          <Card>
            <MutedText>{t('studio.remap.noKeyPrompt')}</MutedText>
          </Card>
        )}

        {tab === 'actions' && (
          <>
            <Card>
              <RowWrap>
                <StudioBtn
                  type="button"
                  style={{flex: 1}}
                  disabled={!hasSelection}
                  $active={isListening}
                  onClick={() => dispatch(setListening(!isListening))}
                >
                  <FontAwesomeIcon size="xs" icon={faEarListen} />
                  <span>
                    {isListening
                      ? t('studio.stage.stopListening')
                      : t('studio.stage.listenBtn')}
                  </span>
                </StudioBtn>
                <StudioBtn
                  type="button"
                  disabled={!hasSelection}
                  onClick={() => assignByte(0x0001)}
                  title={t('studio.remap.setTransparent')}
                >
                  TRNS
                </StudioBtn>
                <StudioBtn
                  type="button"
                  disabled={!hasSelection}
                  onClick={() => assignByte(0x0000)}
                  title={t('studio.remap.setDisabled')}
                >
                  <FontAwesomeIcon size="xs" icon={faBan} />
                </StudioBtn>
              </RowWrap>

              <SearchWrap>
                <FontAwesomeIcon
                  size="xs"
                  icon={faMagnifyingGlass}
                  style={{
                    position: 'absolute',
                    left: 10,
                    color: '#6b7280',
                    pointerEvents: 'none',
                  }}
                />
                <InputField
                  type="text"
                  value={search}
                  placeholder={t('studio.remap.searchPlaceholder')}
                  style={{width: '100%', paddingLeft: 28}}
                  onFocus={() => dispatch(disableGlobalHotKeys())}
                  onBlur={() => dispatch(enableGlobalHotKeys())}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </SearchWrap>

              <RowWrap>
                {(
                  [
                    ['all', 'studio.remap.categories.all'],
                    ['common', 'studio.remap.categories.common'],
                    ['media', 'studio.remap.categories.media'],
                    ['system', 'studio.remap.categories.system'],
                    ['layers', 'studio.remap.categories.layers'],
                    ['shortcuts', 'studio.remap.categories.shortcuts'],
                    ['macros', 'studio.remap.categories.macros'],
                  ] as [ActionCategory, string][]
                ).map(([cat, lblKey]) => (
                  <StudioBtn
                    key={cat}
                    type="button"
                    $active={category === cat}
                    style={{height: 25, padding: '0 8px', fontSize: 11}}
                    onClick={() => setCategory(cat)}
                  >
                    {t(lblKey)}
                  </StudioBtn>
                ))}
              </RowWrap>
            </Card>

            <TileGrid $cols={3}>
              {filteredActions.map((item) => {
                const byte = resolveCodeToByte(item.code, basicKeyToByte);
                const active = hasSelection && primaryByte === byte;
                return (
                  <ActionTile
                    key={item.code}
                    type="button"
                    disabled={!hasSelection || byte === 0}
                    $active={active}
                    onClick={() => assignByte(byte)}
                  >
                    <span style={{fontWeight: 600, color: '#f3f4f6'}}>
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span
                        style={{
                          fontSize: 10,
                          color: '#9ca3af',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {item.sublabel}
                      </span>
                    )}
                  </ActionTile>
                );
              })}
            </TileGrid>
          </>
        )}

        {tab === 'holdTap' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faSliders} />
                  <span>{t('studio.behaviors.tappingTerm')}</span>
                </CardTitle>
                <MonoPill $accent>
                  {t('studio.behaviors.msValue', {ms: tapTermDraft})}
                </MonoPill>
              </CardHeader>
              <SliderTrack
                type="range"
                min={80}
                max={500}
                step={10}
                value={tapTermDraft}
                onChange={(e) => setTapTermDraft(Number(e.target.value))}
              />
              <SpaceBetween>
                <MonoPill>80 ms</MonoPill>
                <PrimaryBtn
                  type="button"
                  disabled={timingSaving}
                  onClick={async () => {
                    setTimingSaving(true);
                    dispatch(setBehaviorTiming({tappingTermMs: tapTermDraft}));
                    await dispatch(
                      syncBehaviorTimingToDevice(tapTermDraft, comboTermDraft),
                    );
                    setTimingSaving(false);
                  }}
                >
                  {t('studio.behaviors.syncTiming')}
                </PrimaryBtn>
                <MonoPill>500 ms</MonoPill>
              </SpaceBetween>
              {!telemetry?.v3Supported && (
                <MutedText>{t('studio.behaviors.v3Hint')}</MutedText>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('studio.behaviors.holdTap.modTapTitle')}</CardTitle>
                <MonoPill>{mtCodeStr}</MonoPill>
              </CardHeader>
              <div>
                <MutedText>{t('studio.behaviors.holdTap.holdModifier')}</MutedText>
                <RowWrap style={{marginTop: 5}}>
                  {MOD_OPTIONS.map((m) => (
                    <StudioBtn
                      key={m.modMask}
                      type="button"
                      $active={mtMod === m.modMask}
                      style={{height: 25, padding: '0 8px', fontSize: 11}}
                      onClick={() => setMtMod(m.modMask)}
                    >
                      {m.label}
                    </StudioBtn>
                  ))}
                </RowWrap>
              </div>
              <SpaceBetween>
                <MutedText>{t('studio.behaviors.holdTap.tapAction')}</MutedText>
                <SelectInput
                  style={{width: 170}}
                  value={mtTapCode}
                  onChange={(e) => setMtTapCode(e.target.value)}
                >
                  {BEHAVIOR_KEY_OPTIONS.filter(
                    (o) =>
                      o.code.startsWith('KC_') &&
                      o.code !== 'KC_NO',
                  ).map((k) => (
                    <option key={k.code} value={k.code}>
                      {k.label}
                    </option>
                  ))}
                </SelectInput>
              </SpaceBetween>
              <PrimaryBtn
                type="button"
                disabled={!hasSelection || mtByte === 0}
                onClick={() => assignByte(mtByte)}
              >
                {t('studio.behaviors.holdTap.assignModTap')}
              </PrimaryBtn>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faLayerGroup} />
                  <span>{t('studio.behaviors.holdTap.layerTapTitle')}</span>
                </CardTitle>
                <MonoPill>{ltCodeStr}</MonoPill>
              </CardHeader>
              <SpaceBetween>
                <MutedText>{t('studio.behaviors.holdTap.holdLayer')}</MutedText>
                <SelectInput
                  style={{width: 170}}
                  value={ltLayer}
                  onChange={(e) => setLtLayer(Number(e.target.value))}
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <option key={idx} value={idx}>
                      L{idx} · {layerNames[idx] || `Layer ${idx}`}
                    </option>
                  ))}
                </SelectInput>
              </SpaceBetween>
              <SpaceBetween>
                <MutedText>{t('studio.behaviors.holdTap.tapAction')}</MutedText>
                <SelectInput
                  style={{width: 170}}
                  value={ltTapCode}
                  onChange={(e) => setLtTapCode(e.target.value)}
                >
                  {BEHAVIOR_KEY_OPTIONS.filter(
                    (o) =>
                      o.code.startsWith('KC_') &&
                      o.code !== 'KC_NO',
                  ).map((k) => (
                    <option key={k.code} value={k.code}>
                      {k.label}
                    </option>
                  ))}
                </SelectInput>
              </SpaceBetween>
              <PrimaryBtn
                type="button"
                disabled={!hasSelection || ltByte === 0}
                onClick={() => assignByte(ltByte)}
              >
                {t('studio.behaviors.holdTap.assignLayerTap')}
              </PrimaryBtn>
            </Card>
          </>
        )}

        {tab === 'tapDance' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{t('studio.behaviors.tapDance.title')}</CardTitle>
                <MonoPill $accent>{t('studio.behaviors.v3Badge')}</MonoPill>
              </CardHeader>
              <RowWrap>
                {behaviors.tapDanceSlots.map((slot) => (
                  <StudioBtn
                    key={slot.slot}
                    type="button"
                    $active={tdIndex === slot.slot}
                    style={{height: 27, padding: '0 9px', fontSize: 11.5}}
                    onClick={() => setTdIndex(slot.slot)}
                  >
                    TD{slot.slot + 1}
                    {slot.enabled && (
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: '#10b981',
                        }}
                      />
                    )}
                  </StudioBtn>
                ))}
              </RowWrap>
              {!telemetry?.v3Supported && (
                <MutedText>{t('studio.behaviors.v3Hint')}</MutedText>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {t('studio.behaviors.tapDance.slot', {num: tdIndex + 1})}
                </CardTitle>
                <StudioBtn
                  type="button"
                  $active={tdEnabled}
                  style={{height: 24, padding: '0 8px', fontSize: 11}}
                  onClick={() => setTdEnabled((v) => !v)}
                >
                  {t('studio.behaviors.tapDance.enabled')}:{' '}
                  {tdEnabled ? t('Yes') : t('No')}
                </StudioBtn>
              </CardHeader>

              <SpaceBetween>
                <MutedText style={{width: 86}}>
                  {t('studio.behaviors.tapDance.singleTap')}
                </MutedText>
                {renderKeySelector(tdTap, setTdTap, 'tdTap')}
              </SpaceBetween>
              <SpaceBetween>
                <MutedText style={{width: 86}}>
                  {t('studio.behaviors.tapDance.holdAction')}
                </MutedText>
                {renderKeySelector(tdHold, setTdHold, 'tdHold')}
              </SpaceBetween>
              <SpaceBetween>
                <MutedText style={{width: 86}}>
                  {t('studio.behaviors.tapDance.doubleTap')}
                </MutedText>
                {renderKeySelector(tdDouble, setTdDouble, 'tdDouble')}
              </SpaceBetween>

              <RowWrap style={{marginTop: 4}}>
                <PrimaryBtn
                  type="button"
                  style={{flex: 1}}
                  onClick={() => {
                    const nextSlot = {
                      slot: tdIndex,
                      enabled: tdEnabled,
                      tap: tdTap,
                      hold: tdHold,
                      doubleTap: tdDouble,
                    };
                    dispatch(setTapDanceSlotLocal(nextSlot));
                    void dispatch(syncTapDanceSlotToDevice(nextSlot));
                  }}
                >
                  {t('studio.behaviors.tapDance.saveSlot')}
                </PrimaryBtn>
                <StudioBtn
                  type="button"
                  disabled={!hasSelection}
                  onClick={() => assignCode(`ST_TD${tdIndex}`)}
                >
                  {t('studio.behaviors.tapDance.bindKey', {num: tdIndex + 1})}
                </StudioBtn>
              </RowWrap>
            </Card>
          </>
        )}

        {tab === 'combos' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faBolt} />
                  <span>{t('studio.behaviors.combos.shortcutTitle')}</span>
                </CardTitle>
                <MonoPill>{formatByteShort(scByte, basicKeyToByte, byteToKey)}</MonoPill>
              </CardHeader>
              <RowWrap>
                {(
                  [
                    ['ctrl', 'Ctrl'],
                    ['shift', 'Shift'],
                    ['alt', 'Alt'],
                    ['gui', 'Win'],
                  ] as const
                ).map(([k, lbl]) => (
                  <StudioBtn
                    key={k}
                    type="button"
                    $active={scMods[k]}
                    style={{height: 25, padding: '0 9px', fontSize: 11}}
                    onClick={() => setScMods((p) => ({...p, [k]: !p[k]}))}
                  >
                    {lbl}
                  </StudioBtn>
                ))}
              </RowWrap>
              <RowWrap>
                <SelectInput
                  style={{flex: 1}}
                  value={scKey}
                  onChange={(e) => setScKey(e.target.value)}
                >
                  {BEHAVIOR_KEY_OPTIONS.filter(
                    (o) =>
                      o.code.startsWith('KC_') &&
                      o.code !== 'KC_NO',
                  ).map((k) => (
                    <option key={k.code} value={k.code}>
                      {k.label}
                    </option>
                  ))}
                </SelectInput>
                <PrimaryBtn
                  type="button"
                  disabled={!hasSelection || scByte === 0}
                  onClick={() => assignByte(scByte)}
                >
                  {t('studio.behaviors.combos.assignShortcut')}
                </PrimaryBtn>
              </RowWrap>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('studio.behaviors.combos.matrixTitle')}</CardTitle>
                <MonoPill $accent>{t('studio.behaviors.v3Badge')}</MonoPill>
              </CardHeader>

              <RowWrap>
                {behaviors.comboSlots.map((c) => (
                  <StudioBtn
                    key={c.slot}
                    type="button"
                    $active={comboIdx === c.slot}
                    style={{height: 26, padding: '0 8px', fontSize: 11}}
                    onClick={() => setComboIdx(c.slot)}
                  >
                    C{c.slot + 1}
                    {c.enabled && (
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: '#10b981',
                        }}
                      />
                    )}
                  </StudioBtn>
                ))}
              </RowWrap>

              <SpaceBetween>
                <StudioBtn
                  type="button"
                  $active={comboEnabled}
                  style={{height: 24, padding: '0 8px', fontSize: 11}}
                  onClick={() => setComboEnabled((v) => !v)}
                >
                  {t('studio.behaviors.tapDance.enabled')}:{' '}
                  {comboEnabled ? t('Yes') : t('No')}
                </StudioBtn>
                <MonoPill>
                  {t('studio.behaviors.comboTerm')}: {comboTermDraft} ms
                </MonoPill>
              </SpaceBetween>

              <SliderTrack
                type="range"
                min={20}
                max={120}
                step={5}
                value={comboTermDraft}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setComboTermDraft(val);
                  dispatch(setBehaviorTiming({comboTermMs: val}));
                }}
              />

              <SpaceBetween>
                <MutedText style={{width: 68}}>
                  {t('studio.behaviors.combos.keyA')}
                </MutedText>
                {renderKeySelector(comboA, setComboA, 'comboA', false)}
              </SpaceBetween>
              <SpaceBetween>
                <MutedText style={{width: 68}}>
                  {t('studio.behaviors.combos.keyB')}
                </MutedText>
                {renderKeySelector(comboB, setComboB, 'comboB', false)}
              </SpaceBetween>
              <SpaceBetween>
                <MutedText style={{width: 68}}>
                  {t('studio.behaviors.combos.output')}
                </MutedText>
                {renderKeySelector(comboOut, setComboOut, 'comboOut', true)}
              </SpaceBetween>

              <PrimaryBtn
                type="button"
                onClick={() => {
                  const next = {
                    slot: comboIdx,
                    enabled: comboEnabled,
                    keyA: comboA,
                    keyB: comboB,
                    output: comboOut,
                  };
                  dispatch(setComboSlotLocal(next));
                  void dispatch(syncComboSlotToDevice(next));
                  void dispatch(
                    syncBehaviorTimingToDevice(tapTermDraft, comboTermDraft),
                  );
                }}
              >
                {t('studio.behaviors.combos.saveCombo')}
              </PrimaryBtn>
            </Card>
          </>
        )}

        {tab === 'response' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faSliders} />
                  <span>{t('studio.behaviors.response.title')}</span>
                </CardTitle>
                <MonoPill $accent>
                  {debounceModeDraft === 1 ? 'Sym Defer' : 'Asym Eager'} ·{' '}
                  {debounceMsDraft} ms
                </MonoPill>
              </CardHeader>

              <TileGrid $cols={2}>
                {(
                  [
                    {
                      key: 'esports',
                      label: t('studio.behaviors.response.presetEsports'),
                      mode: 0 as const,
                      ms: 1,
                    },
                    {
                      key: 'cs2',
                      label: t('studio.behaviors.response.presetCs2'),
                      mode: 0 as const,
                      ms: 2,
                    },
                    {
                      key: 'standard',
                      label: t('studio.behaviors.response.presetStandard'),
                      mode: 0 as const,
                      ms: 5,
                    },
                    {
                      key: 'safe',
                      label: t('studio.behaviors.response.presetSafe'),
                      mode: 1 as const,
                      ms: 8,
                    },
                  ] as const
                ).map((preset) => (
                  <ActionTile
                    key={preset.key}
                    type="button"
                    disabled={responseSaving}
                    $active={
                      debounceModeDraft === preset.mode &&
                      debounceMsDraft === preset.ms
                    }
                    onClick={() => void applyDebounce(preset.mode, preset.ms)}
                  >
                    <span>{preset.label}</span>
                  </ActionTile>
                ))}
              </TileGrid>

              <div>
                <MutedText>{t('studio.behaviors.response.algorithm')}</MutedText>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    marginTop: 5,
                  }}
                >
                  <StudioBtn
                    type="button"
                    style={{
                      width: '100%',
                      justifyContent: 'flex-start',
                      height: 'auto',
                      minHeight: 30,
                      padding: '6px 10px',
                      whiteSpace: 'normal',
                      textAlign: 'left',
                      fontSize: 11.5,
                    }}
                    disabled={responseSaving}
                    $active={debounceModeDraft === 0}
                    onClick={() => void applyDebounce(0, debounceMsDraft)}
                  >
                    {t('studio.behaviors.response.algoEager')}
                  </StudioBtn>
                  <StudioBtn
                    type="button"
                    style={{
                      width: '100%',
                      justifyContent: 'flex-start',
                      height: 'auto',
                      minHeight: 30,
                      padding: '6px 10px',
                      whiteSpace: 'normal',
                      textAlign: 'left',
                      fontSize: 11.5,
                    }}
                    disabled={responseSaving}
                    $active={debounceModeDraft === 1}
                    onClick={() => void applyDebounce(1, debounceMsDraft)}
                  >
                    {t('studio.behaviors.response.algoDefer')}
                  </StudioBtn>
                </div>
              </div>

              <div>
                <SpaceBetween style={{marginBottom: 4}}>
                  <MutedText>
                    {t('studio.behaviors.response.debounceTime')}
                  </MutedText>
                  <MonoPill $accent>
                    {t('studio.behaviors.msValue', {ms: debounceMsDraft})}
                  </MonoPill>
                </SpaceBetween>
                <SliderTrack
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={debounceMsDraft}
                  onChange={(e) => setDebounceMsDraft(Number(e.target.value))}
                />
                <SpaceBetween style={{marginTop: 2, marginBottom: 6}}>
                  <MonoPill>1 ms</MonoPill>
                  <MonoPill>25 ms</MonoPill>
                </SpaceBetween>
                <PrimaryBtn
                  type="button"
                  style={{width: '100%'}}
                  disabled={responseSaving}
                  onClick={() =>
                    void applyDebounce(debounceModeDraft, debounceMsDraft)
                  }
                >
                  {t('studio.behaviors.response.applyLive')}
                </PrimaryBtn>
              </div>

              {!telemetry?.v4Supported && (
                <MutedText>{t('studio.behaviors.response.v4Hint')}</MutedText>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faBolt} />
                  <span>{t('studio.behaviors.response.snapTapQuick')}</span>
                </CardTitle>
                <StudioBtn
                  type="button"
                  disabled={!telemetry?.snapTapSupported || responseSaving}
                  $active={Boolean(telemetry?.snapTapEnabled)}
                  style={{height: 25, padding: '0 9px', fontSize: 11}}
                  onClick={async () => {
                    if (!telemetry?.snapTapSupported) return;
                    setResponseSaving(true);
                    try {
                      await dispatch(
                        setStudioHardwareOption({
                          snapTapEnabled: !telemetry.snapTapEnabled,
                        }),
                      );
                    } finally {
                      setResponseSaving(false);
                    }
                  }}
                >
                  {telemetry?.snapTapEnabled
                    ? t('studio.rgb.snapTapActive')
                    : t('studio.rgb.snapTapOff')}
                </StudioBtn>
              </CardHeader>
              <MutedText>{t('studio.behaviors.response.snapTapDesc')}</MutedText>
              <MutedText>{t('studio.behaviors.response.mechNote')}</MutedText>
            </Card>
          </>
        )}
      </InspectorScroll>
    </InspectorRoot>
  );
};
