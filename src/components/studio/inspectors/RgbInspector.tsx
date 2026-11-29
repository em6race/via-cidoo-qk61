import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faDownload,
  faFloppyDisk,
  faHeart,
  faLightbulb,
  faMicrophone,
  faPaperPlane,
  faPlay,
  faPlus,
  faRotateLeft,
  faStop,
  faTrash,
  faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getIsOfflineDeviceSelected,
  getSelectedKeyboardAPI,
} from 'src/store/devicesSlice';
import {getSelectedKeys} from 'src/store/keymapSlice';
import {
  applyLightingScene,
  fetchStudioTelemetry,
  getPerKeyBrushColor,
  getPerKeyStreamActive,
  getSelectedCustomMenuData,
  getSelectedCustomRgbSupport,
  getSelectedStudioTelemetry,
  getV3Menus,
  loadSavedFlashArtFromDevice,
  probeCustomRgbCapability,
  savePerKeyPatternToFlash,
  setPerKeyBrushColor,
  setStudioHardwareOption,
  stopLiveRgbStreamOnDevice,
  streamPerKeyPatternToDevice,
  toggleSavedFlashArtOnDevice,
  updateCustomMenuRangeValue,
  updateCustomMenuValue,
  updateShowKeyPainter,
} from 'src/store/menusSlice';
import {
  deleteLightingScene,
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getCustomLightingScenes,
  getLayerHighlightEnabled,
  getPerKeyPattern,
  getSyncLogoWithBacklight,
  saveLightingScene,
  setLayerHighlightEnabled,
  setPerKeyPattern,
  setSyncLogoWithBacklight,
} from 'src/store/settingsSlice';
import {getHSV, getRGB} from 'src/utils/color-math';
import {CIDOO_QK61_V2_VIA_DEFINITION} from 'src/config/cidoo-qk61-v2';
import {
  BRUSH_SWATCHES,
  hexToRgb,
  PER_KEY_PRESETS,
  rgbToHex,
  type PerKeyPreset,
  type RgbTuple,
} from 'src/utils/qk61-led-map';
import {
  extractAudioBandLevels,
  renderAudioSpectrumFrame,
  renderPomodoroFrame,
  type AudioPaletteId,
  type PomodoroPhase,
} from 'src/utils/qk61-live-modes';
import type {LightingScene} from 'src/utils/studio-metadata';
import {
  classifyBacklightEffect,
  getBacklightEffectLabel,
  getLogoEffectLabel,
  type StudioEffectCategory,
} from 'src/utils/studio-effects';
import {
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
} from '../StudioStyles';
import type {RgbTab} from '../StudioTypes';
import {HsvColorWheel} from './HsvColorWheel';

const EffectsList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
  max-height: 158px;
  overflow-y: auto;
  padding-right: 2px;
`;

const EffectChip = styled.button<{$active: boolean}>`
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid
    ${(p) => (p.$active ? '#3b82f6' : 'rgba(255, 255, 255, 0.08)')};
  background: ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.16)' : '#12151c')};
  color: ${(p) => (p.$active ? '#93c5fd' : '#d1d5db')};
  font-size: 11px;
  font-weight: ${(p) => (p.$active ? 600 : 400)};
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;

  &:hover {
    border-color: rgba(59, 130, 246, 0.6);
  }
`;

const SliderTrack = styled.input`
  width: 100%;
  accent-color: #3b82f6;
  cursor: pointer;
`;

const BUILTIN_SCENES: LightingScene[] = [
  {
    id: 'builtin_clean_white',
    name: 'Studio White',
    builtIn: true,
    backlight: {effect: 1, brightness: 144, speed: 128, color: [0, 0]},
    logo: {effect: 5, brightness: 128, speed: 2, color: [0, 0]},
  },
  {
    id: 'builtin_nordic_ice',
    name: 'Nordic Ice',
    builtIn: true,
    backlight: {effect: 5, brightness: 136, speed: 96, color: [134, 196]},
    logo: {effect: 4, brightness: 128, speed: 2, color: [134, 196]},
  },
  {
    id: 'builtin_olivia_warm',
    name: 'Olivia Peach',
    builtIn: true,
    backlight: {effect: 1, brightness: 136, speed: 120, color: [11, 86]},
    logo: {effect: 5, brightness: 120, speed: 2, color: [11, 86]},
  },
  {
    id: 'builtin_cyber_neon',
    name: 'Cyber Neon',
    builtIn: true,
    backlight: {effect: 13, brightness: 148, speed: 144, color: [216, 245]},
    logo: {effect: 1, brightness: 144, speed: 3, color: [216, 245]},
  },
  {
    id: 'builtin_stealth_off',
    name: 'Stealth Off',
    builtIn: true,
    backlight: {effect: 0, brightness: 0, speed: 0, color: [0, 0]},
    logo: {effect: 6, brightness: 0, speed: 0, color: [0, 0]},
  },
];

function extractMenuOptions(menu: any, commandId: string): [string, number][] {
  const stack: any[] = [...(menu?.content || [])];
  while (stack.length) {
    const node = stack.shift();
    if (!node) continue;
    if (Array.isArray(node.content) && node.content[0] === commandId && node.options) {
      return node.options as [string, number][];
    }
    if (Array.isArray(node.content)) {
      stack.push(...node.content);
    }
  }
  return [];
}

export const RgbInspector: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const v3Menus = useAppSelector(getV3Menus);
  const lightingMenu =
    v3Menus[0] || (CIDOO_QK61_V2_VIA_DEFINITION.menus?.[0] as any);
  const menuData = useAppSelector(getSelectedCustomMenuData) || {};
  const customScenes = useAppSelector(getCustomLightingScenes);
  const syncLogo = useAppSelector(getSyncLogoWithBacklight);
  const layerHighlight = useAppSelector(getLayerHighlightEnabled);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const selectedKeys = useAppSelector(getSelectedKeys);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const brushColor = useAppSelector(getPerKeyBrushColor);
  const streamActive = useAppSelector(getPerKeyStreamActive);
  const customRgbSupport = useAppSelector(getSelectedCustomRgbSupport);
  const telemetry = useAppSelector(getSelectedStudioTelemetry);
  const keyboardApi = useAppSelector(getSelectedKeyboardAPI);

  const [tab, setTab] = useState<RgbTab>('global');
  const [zone, setZone] = useState<'keyboard' | 'logo'>('keyboard');
  const [category, setCategory] = useState<StudioEffectCategory>('all');
  const [effectSearch, setEffectSearch] = useState('');
  const [sceneName, setSceneName] = useState('');
  const [flashBusy, setFlashBusy] = useState(false);
  const [perKeyStatus, setPerKeyStatus] = useState<string | null>(null);

  // Audio Spectrum & Pomodoro Live Modes
  const [audioRunning, setAudioRunning] = useState(false);
  const [audioPalette, setAudioPalette] = useState<AudioPaletteId>('heart');
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('idle');
  const [pomodoroRemainingSec, setPomodoroRemainingSec] = useState(25 * 60);
  const audioCleanupRef = useRef<(() => void) | null>(null);
  const streamInFlightRef = useRef(false);
  const liveRefs = useRef({isOffline, customRgbSupport, keyboardApi, audioPalette});
  liveRefs.current = {isOffline, customRgbSupport, keyboardApi, audioPalette};

  useEffect(() => {
    dispatch(updateShowKeyPainter(tab === 'perKey'));
    return () => {
      dispatch(updateShowKeyPainter(false));
    };
  }, [tab, dispatch]);

  useEffect(() => {
    if (!isOffline) dispatch(fetchStudioTelemetry());
  }, [dispatch, isOffline]);

  const stopAudioVisualizer = useCallback(
    (restoreDevice = false) => {
      if (audioCleanupRef.current) {
        audioCleanupRef.current();
        audioCleanupRef.current = null;
      }
      setAudioRunning(false);
      if (restoreDevice) dispatch(stopLiveRgbStreamOnDevice());
    },
    [dispatch],
  );

  useEffect(() => () => stopAudioVisualizer(false), [stopAudioVisualizer]);

  const backlightEffects = useMemo(
    () => extractMenuOptions(lightingMenu, 'id_qmk_rgb_matrix_effect'),
    [lightingMenu],
  );
  const logoEffects = useMemo(
    () => extractMenuOptions(lightingMenu, 'id_qmk_rgblight_effect'),
    [lightingMenu],
  );

  const blBrightness = Number(menuData.id_qmk_rgb_matrix_brightness?.[0] ?? 128);
  const blEffect = Number(menuData.id_qmk_rgb_matrix_effect?.[0] ?? 1);
  const blSpeed = Number(menuData.id_qmk_rgb_matrix_effect_speed?.[0] ?? 128);
  const blColor = (menuData.id_qmk_rgb_matrix_color as [number, number]) || [
    170, 210,
  ];

  const lgBrightness = Number(menuData.id_qmk_rgblight_brightness?.[0] ?? 128);
  const lgEffect = Number(menuData.id_qmk_rgblight_effect?.[0] ?? 1);
  const lgSpeed = Number(menuData.id_qmk_rgblight_effect_speed?.[0] ?? 2);
  const lgColor = (menuData.id_qmk_rgblight_color as [number, number]) || [
    170, 210,
  ];

  const activeBrightness = zone === 'keyboard' ? blBrightness : lgBrightness;
  const maxBr = activeBrightness > 160 ? 255 : 160;
  const brPercent = Math.min(100, Math.round((activeBrightness / maxBr) * 100));

  const activeSpeed = zone === 'keyboard' ? blSpeed : lgSpeed;
  const maxSp = zone === 'keyboard' ? 255 : 4;
  const spPercent = Math.min(100, Math.round((activeSpeed / maxSp) * 100));

  const activeColor = zone === 'keyboard' ? blColor : lgColor;

  const setBrightnessPct = (pct: number) => {
    const val = Math.round((pct / 100) * 160);
    if (zone === 'keyboard') {
      dispatch(updateCustomMenuRangeValue('id_qmk_rgb_matrix_brightness', val));
      if (syncLogo) {
        dispatch(updateCustomMenuRangeValue('id_qmk_rgblight_brightness', val));
      }
    } else {
      dispatch(updateCustomMenuRangeValue('id_qmk_rgblight_brightness', val));
    }
  };

  const setSpeedPct = (pct: number) => {
    if (zone === 'keyboard') {
      const val = Math.round((pct / 100) * 255);
      dispatch(
        updateCustomMenuRangeValue('id_qmk_rgb_matrix_effect_speed', val),
      );
      if (syncLogo) {
        dispatch(
          updateCustomMenuRangeValue(
            'id_qmk_rgblight_effect_speed',
            Math.round((pct / 100) * 4),
          ),
        );
      }
    } else {
      dispatch(
        updateCustomMenuRangeValue(
          'id_qmk_rgblight_effect_speed',
          Math.round((pct / 100) * 4),
        ),
      );
    }
  };

  const handleWheelChange = useCallback(
    (h: number, s: number) => {
      if (zone === 'keyboard') {
        dispatch(updateCustomMenuValue('id_qmk_rgb_matrix_color', 3, 4, h, s));
        if (syncLogo) {
          dispatch(updateCustomMenuValue('id_qmk_rgblight_color', 2, 4, h, s));
        }
      } else {
        dispatch(updateCustomMenuValue('id_qmk_rgblight_color', 2, 4, h, s));
      }
    },
    [zone, syncLogo, dispatch],
  );

  const filteredEffects = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    if (zone === 'logo') {
      return logoEffects.filter(([rawName]) => {
        if (!q) return true;
        return getLogoEffectLabel(rawName, t).toLowerCase().includes(q);
      });
    }
    return backlightEffects.filter(([rawName]) => {
      if (category !== 'all' && classifyBacklightEffect(rawName) !== category) {
        return false;
      }
      if (!q) return true;
      return (
        getBacklightEffectLabel(rawName, t).toLowerCase().includes(q) ||
        rawName.toLowerCase().includes(q)
      );
    });
  }, [zone, backlightEffects, logoEffects, category, effectSearch, t]);

  const brushHex = rgbToHex(brushColor).replace('#', '');
  const [brushHueDeg, brushSat01] = useMemo(() => getHSV(brushHex), [brushHex]);
  const brushHueByte = Math.round((255 * brushHueDeg) / 360);
  const brushSatByte = Math.round(255 * brushSat01);

  const handleBrushWheelChange = useCallback(
    (h: number, s: number) => {
      const rgbHex = getRGB({hue: h, sat: s});
      const parsed = hexToRgb(rgbHex);
      if (parsed) dispatch(setPerKeyBrushColor(parsed));
    },
    [dispatch],
  );

  const applyPreset = async (preset: PerKeyPreset) => {
    const next = preset.build();
    dispatch(setPerKeyPattern(next));
    if (!isOffline && customRgbSupport?.supported) {
      await dispatch(streamPerKeyPatternToDevice(next));
    }
    setPerKeyStatus(preset.name);
  };

  const applyColorToSelected = async () => {
    if (selectedKeys.length === 0) return;
    const set = new Set(selectedKeys);
    const next = perKeyPattern.map((c, idx) =>
      set.has(idx) ? ([...brushColor] as RgbTuple) : c,
    );
    dispatch(setPerKeyPattern(next));
    if (streamActive && !isOffline && customRgbSupport?.supported) {
      await dispatch(streamPerKeyPatternToDevice(next));
    }
  };

  const startAudio = async (source: 'mic' | 'tab') => {
    stopAudioVisualizer(false);
    setPomodoroPhase('idle');
    try {
      const stream =
        source === 'mic'
          ? await navigator.mediaDevices.getUserMedia({audio: true})
          : await navigator.mediaDevices.getDisplayMedia({video: true, audio: true});
      stream.getVideoTracks().forEach((tr) => tr.stop());
      if (!stream.getAudioTracks().length) return;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      let prev = Array(12).fill(0);
      setAudioRunning(true);
      const timer = window.setInterval(() => {
        analyser.getByteFrequencyData(buf);
        const lv = extractAudioBandLevels(buf, prev);
        prev = lv;
        const frame = renderAudioSpectrumFrame(lv, liveRefs.current.audioPalette);
        dispatch(setPerKeyPattern(frame));
        const {isOffline: off, customRgbSupport: sup, keyboardApi: api} =
          liveRefs.current;
        if (!off && sup?.supported && api && !streamInFlightRef.current) {
          streamInFlightRef.current = true;
          api.streamPerKeyRgb(frame).finally(() => {
            streamInFlightRef.current = false;
          });
        }
      }, 65);
      audioCleanupRef.current = () => {
        window.clearInterval(timer);
        stream.getTracks().forEach((tr) => tr.stop());
        void ctx.close();
      };
    } catch {
      // cancelled permission
    }
  };

  useEffect(() => {
    if (pomodoroPhase !== 'focus') return;
    const total = Math.max(60, pomodoroMinutes * 60);
    const id = window.setInterval(() => {
      setPomodoroRemainingSec((prev) => {
        const next = Math.max(0, prev - 1);
        const frame = renderPomodoroFrame(
          next / total,
          next === 0 ? 'done' : 'focus',
          Date.now(),
        );
        dispatch(setPerKeyPattern(frame));
        const {isOffline: off, customRgbSupport: sup, keyboardApi: api} =
          liveRefs.current;
        if (!off && sup?.supported && api && !streamInFlightRef.current) {
          streamInFlightRef.current = true;
          api.streamPerKeyRgb(frame).finally(() => {
            streamInFlightRef.current = false;
          });
        }
        if (next === 0) setPomodoroPhase('done');
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomodoroPhase, pomodoroMinutes, dispatch]);

  const allScenes = useMemo(
    () => [...BUILTIN_SCENES, ...customScenes],
    [customScenes],
  );

  return (
    <InspectorRoot>
      <InspectorHeader>
        <InspectorTitle>
          <FontAwesomeIcon size="xs" icon={faLightbulb} style={{color: '#60a5fa'}} />
          <span>{t('studio.nav.rgb')}</span>
        </InspectorTitle>
        <MonoPill>
          {zone === 'keyboard' ? t('studio.rgb.zone.keyboard') : t('studio.rgb.zone.logo')} ·{' '}
          {brPercent}%
        </MonoPill>
      </InspectorHeader>

      <SubTabBar>
        <SubTabBtn type="button" $active={tab === 'global'} onClick={() => setTab('global')}>
          {t('studio.rgb.tabs.global')}
        </SubTabBtn>
        <SubTabBtn type="button" $active={tab === 'perKey'} onClick={() => setTab('perKey')}>
          {t('studio.rgb.tabs.perKey')}
        </SubTabBtn>
        <SubTabBtn type="button" $active={tab === 'scenes'} onClick={() => setTab('scenes')}>
          {t('studio.rgb.tabs.scenes')}
        </SubTabBtn>
      </SubTabBar>

      <InspectorScroll>
        {tab === 'global' && (
          <>
            <Card>
              <SpaceBetween>
                <RowWrap>
                  <StudioBtn
                    type="button"
                    $active={zone === 'keyboard'}
                    onClick={() => setZone('keyboard')}
                  >
                    {t('studio.rgb.zone.keyboard')}
                  </StudioBtn>
                  <StudioBtn
                    type="button"
                    $active={zone === 'logo'}
                    onClick={() => setZone('logo')}
                  >
                    {t('studio.rgb.zone.logo')}
                  </StudioBtn>
                </RowWrap>
                <StudioBtn
                  type="button"
                  $active={syncLogo}
                  style={{fontSize: 11}}
                  onClick={() => dispatch(setSyncLogoWithBacklight(!syncLogo))}
                >
                  {t('studio.rgb.syncZones')}
                </StudioBtn>
              </SpaceBetween>

              <div>
                <SpaceBetween style={{marginBottom: 3}}>
                  <MutedText>{t('studio.rgb.brightness')}</MutedText>
                  <MonoPill>{brPercent}%</MonoPill>
                </SpaceBetween>
                <SliderTrack
                  type="range"
                  min={0}
                  max={100}
                  value={brPercent}
                  onChange={(e) => setBrightnessPct(Number(e.target.value))}
                />
              </div>

              <div>
                <SpaceBetween style={{marginBottom: 3}}>
                  <MutedText>{t('studio.rgb.speed')}</MutedText>
                  <MonoPill>{spPercent}%</MonoPill>
                </SpaceBetween>
                <SliderTrack
                  type="range"
                  min={0}
                  max={100}
                  value={spPercent}
                  onChange={(e) => setSpeedPct(Number(e.target.value))}
                />
              </div>

              <RowWrap>
                <MutedText>{t('studio.rgb.quickBrightness')}:</MutedText>
                {[0, 35, 70, 100].map((pct) => (
                  <StudioBtn
                    key={pct}
                    type="button"
                    $active={Math.abs(brPercent - pct) <= 4}
                    style={{height: 24, padding: '0 8px', fontSize: 11}}
                    onClick={() => setBrightnessPct(pct)}
                  >
                    {pct}%
                  </StudioBtn>
                ))}
              </RowWrap>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('studio.rgb.color')}</CardTitle>
              </CardHeader>
              <HsvColorWheel
                hue={activeColor[0] ?? 0}
                sat={activeColor[1] ?? 0}
                onChange={handleWheelChange}
              />
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('studio.rgb.effect')}</CardTitle>
                <InputField
                  type="text"
                  value={effectSearch}
                  placeholder={t('studio.rgb.effectFilterPlaceholder')}
                  style={{width: 132, height: 26, fontSize: 11}}
                  onFocus={() => dispatch(disableGlobalHotKeys())}
                  onBlur={() => dispatch(enableGlobalHotKeys())}
                  onChange={(e) => setEffectSearch(e.target.value)}
                />
              </CardHeader>

              {zone === 'keyboard' && (
                <RowWrap>
                  {(
                    [
                      ['all', 'studio.rgb.categories.all'],
                      ['static', 'studio.rgb.categories.static'],
                      ['ambient', 'studio.rgb.categories.ambient'],
                      ['rainbow', 'studio.rgb.categories.rainbow'],
                      ['reactive', 'studio.rgb.categories.reactive'],
                    ] as [StudioEffectCategory, string][]
                  ).map(([cat, key]) => (
                    <StudioBtn
                      key={cat}
                      type="button"
                      $active={category === cat}
                      style={{height: 24, padding: '0 7px', fontSize: 11}}
                      onClick={() => setCategory(cat)}
                    >
                      {t(key)}
                    </StudioBtn>
                  ))}
                </RowWrap>
              )}

              <EffectsList>
                {filteredEffects.map(([rawName, id]) => (
                  <EffectChip
                    key={id}
                    type="button"
                    $active={(zone === 'keyboard' ? blEffect : lgEffect) === id}
                    onClick={() =>
                      dispatch(
                        updateCustomMenuValue(
                          zone === 'keyboard'
                            ? 'id_qmk_rgb_matrix_effect'
                            : 'id_qmk_rgblight_effect',
                          zone === 'keyboard' ? 3 : 2,
                          2,
                          id,
                        ),
                      )
                    }
                  >
                    {zone === 'keyboard'
                      ? getBacklightEffectLabel(rawName, t)
                      : getLogoEffectLabel(rawName, t)}
                  </EffectChip>
                ))}
              </EffectsList>
            </Card>

            <Card>
              <SpaceBetween>
                <div>
                  <CardTitle>{t('studio.rgb.layerHighlight')}</CardTitle>
                  <MutedText>{t('studio.rgb.layerHighlightDesc')}</MutedText>
                </div>
                <StudioBtn
                  type="button"
                  $active={layerHighlight}
                  onClick={() => dispatch(setLayerHighlightEnabled(!layerHighlight))}
                >
                  {layerHighlight ? t('Yes') : t('No')}
                </StudioBtn>
              </SpaceBetween>

              {telemetry?.supported && (
                <SpaceBetween>
                  <MutedText>{t('studio.rgb.sleepTimer')}</MutedText>
                  <SelectInput
                    value={telemetry.rgbIdleMinutes}
                    onChange={(e) =>
                      dispatch(
                        setStudioHardwareOption({
                          rgbIdleMinutes: Number(e.target.value),
                        }),
                      )
                    }
                  >
                    {[0, 1, 3, 5, 10, 15, 30].map((m) => (
                      <option key={m} value={m}>
                        {m === 0
                          ? t('studio.rgb.sleepNever')
                          : t('studio.rgb.sleepMins', {mins: m})}
                      </option>
                    ))}
                  </SelectInput>
                </SpaceBetween>
              )}

              {telemetry?.snapTapSupported && (
                <SpaceBetween>
                  <MutedText>{t('studio.rgb.snapTapTitle')}</MutedText>
                  <StudioBtn
                    type="button"
                    $active={telemetry.snapTapEnabled}
                    onClick={() =>
                      dispatch(
                        setStudioHardwareOption({
                          snapTapEnabled: !telemetry.snapTapEnabled,
                        }),
                      )
                    }
                  >
                    {telemetry.snapTapEnabled
                      ? t('studio.rgb.snapTapActive')
                      : t('studio.rgb.snapTapOff')}
                  </StudioBtn>
                </SpaceBetween>
              )}

              {telemetry?.v4Supported && (
                <>
                  <SpaceBetween>
                    <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
                      <CardTitle>{t('studio.rgb.fnHintTitle')}</CardTitle>
                      <MutedText>{t('studio.rgb.fnHintDesc')}</MutedText>
                    </div>
                    <StudioBtn
                      type="button"
                      $active={telemetry.fnHintEnabled}
                      onClick={() =>
                        dispatch(
                          setStudioHardwareOption({
                            fnHintEnabled: !telemetry.fnHintEnabled,
                          }),
                        )
                      }
                    >
                      {telemetry.fnHintEnabled ? t('Yes') : t('No')}
                    </StudioBtn>
                  </SpaceBetween>

                  <SpaceBetween>
                    <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
                      <MutedText>{t('studio.rgb.btEcoTitle')}</MutedText>
                      <span
                        style={{
                          fontSize: 10.5,
                          color: telemetry.btEcoActive
                            ? '#fbbf24'
                            : 'var(--color_label)',
                        }}
                      >
                        {telemetry.btEcoThreshold === 0
                          ? t('studio.rgb.btEcoOff')
                          : telemetry.btEcoActive
                            ? t('studio.rgb.btEcoActive', {
                                pct: telemetry.btEcoThreshold,
                              })
                            : t('studio.rgb.btEcoStandby', {
                                pct: telemetry.btEcoThreshold,
                              })}
                      </span>
                    </div>
                    <RowWrap style={{justifyContent: 'flex-end'}}>
                      <SelectInput
                        value={telemetry.btEcoThreshold}
                        onChange={(e) =>
                          dispatch(
                            setStudioHardwareOption({
                              btEcoThreshold: Number(e.target.value),
                            }),
                          )
                        }
                      >
                        {[0, 15, 20, 30].map((pct) => (
                          <option key={pct} value={pct}>
                            {pct === 0 ? t('studio.rgb.btEcoOff') : `${pct}%`}
                          </option>
                        ))}
                      </SelectInput>
                      <StudioBtn
                        type="button"
                        $active={telemetry.btEcoAction === 1}
                        disabled={telemetry.btEcoThreshold === 0}
                        onClick={() =>
                          dispatch(
                            setStudioHardwareOption({
                              btEcoAction: telemetry.btEcoAction === 1 ? 0 : 1,
                            }),
                          )
                        }
                      >
                        {telemetry.btEcoAction === 1
                          ? t('studio.rgb.btEcoBlank')
                          : t('studio.rgb.btEcoDim')}
                      </StudioBtn>
                    </RowWrap>
                  </SpaceBetween>
                </>
              )}
            </Card>
          </>
        )}

        {tab === 'perKey' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faHeart} style={{color: '#f43f5e'}} />
                  <span>{t('studio.rgb.perKey.paintMode')}</span>
                </CardTitle>
              </CardHeader>

              <HsvColorWheel
                hue={brushHueByte}
                sat={brushSatByte}
                onChange={handleBrushWheelChange}
              />

              <RowWrap>
                {BRUSH_SWATCHES.map((sw) => (
                  <StudioBtn
                    key={sw.label}
                    type="button"
                    $active={rgbToHex(brushColor) === rgbToHex(sw.rgb)}
                    style={{height: 24, padding: '0 7px', fontSize: 10.5}}
                    onClick={() => dispatch(setPerKeyBrushColor(sw.rgb))}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: rgbToHex(sw.rgb),
                      }}
                    />
                    {sw.label}
                  </StudioBtn>
                ))}
              </RowWrap>

              <RowWrap>
                <StudioBtn
                  type="button"
                  disabled={selectedKeys.length === 0}
                  onClick={applyColorToSelected}
                >
                  {t('studio.rgb.perKey.applySelected', {
                    count: selectedKeys.length,
                  })}
                </StudioBtn>
                <StudioBtn
                  type="button"
                  onClick={() => {
                    const next = Array.from({length: 61}, () => [...brushColor] as RgbTuple);
                    dispatch(setPerKeyPattern(next));
                  }}
                >
                  {t('studio.rgb.perKey.applyAll')}
                </StudioBtn>
              </RowWrap>
            </Card>

            <Card>
              <CardTitle>{t('studio.rgb.perKey.presets')}</CardTitle>
              <RowWrap>
                {PER_KEY_PRESETS.map((preset) => (
                  <StudioBtn
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: preset.previewColor,
                      }}
                    />
                    {preset.name}
                  </StudioBtn>
                ))}
              </RowWrap>
            </Card>

            <Card>
              {isOffline || !customRgbSupport?.supported ? (
                <MutedText>{t('studio.rgb.perKey.stockHint')}</MutedText>
              ) : (
                <RowWrap>
                  <PrimaryBtn
                    type="button"
                    onClick={async () => {
                      await dispatch(streamPerKeyPatternToDevice(perKeyPattern));
                    }}
                  >
                    <FontAwesomeIcon size="xs" icon={faPaperPlane} />
                    <span>
                      {streamActive
                        ? t('studio.rgb.perKey.streaming')
                        : t('studio.rgb.perKey.streamLive')}
                    </span>
                  </PrimaryBtn>
                  <StudioBtn
                    type="button"
                    disabled={flashBusy || !telemetry?.supported}
                    onClick={async () => {
                      setFlashBusy(true);
                      await dispatch(savePerKeyPatternToFlash(perKeyPattern));
                      setFlashBusy(false);
                      setPerKeyStatus(t('studio.rgb.perKey.saveFlash'));
                    }}
                  >
                    <FontAwesomeIcon size="xs" icon={faFloppyDisk} />
                    <span>
                      {flashBusy
                        ? t('studio.rgb.perKey.savingFlash')
                        : t('studio.rgb.perKey.saveFlash')}
                    </span>
                  </StudioBtn>
                  <StudioBtn
                    type="button"
                    disabled={flashBusy || !telemetry?.supported}
                    onClick={async () => {
                      setFlashBusy(true);
                      const leds = await dispatch(loadSavedFlashArtFromDevice());
                      if (leds?.length === 61) dispatch(setPerKeyPattern(leds));
                      setFlashBusy(false);
                    }}
                  >
                    <FontAwesomeIcon size="xs" icon={faDownload} />
                    <span>{t('studio.rgb.perKey.loadFlash')}</span>
                  </StudioBtn>
                  {telemetry?.supported && (
                    <StudioBtn
                      type="button"
                      $active={telemetry.savedArtEnabled}
                      onClick={() =>
                        dispatch(
                          toggleSavedFlashArtOnDevice(!telemetry.savedArtEnabled),
                        )
                      }
                    >
                      {telemetry.savedArtEnabled
                        ? t('studio.rgb.perKey.disableFlash')
                        : t('studio.rgb.perKey.enableFlash')}
                    </StudioBtn>
                  )}
                  <StudioBtn
                    type="button"
                    onClick={() => dispatch(stopLiveRgbStreamOnDevice())}
                  >
                    <FontAwesomeIcon size="xs" icon={faRotateLeft} />
                    <span>{t('studio.rgb.perKey.restoreEffect')}</span>
                  </StudioBtn>
                </RowWrap>
              )}
              {perKeyStatus && <MonoPill>{perKeyStatus}</MonoPill>}
            </Card>
          </>
        )}

        {tab === 'scenes' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{t('studio.rgb.scenes.title')}</CardTitle>
              </CardHeader>
              <RowWrap>
                <InputField
                  type="text"
                  value={sceneName}
                  placeholder={t('studio.rgb.scenes.placeholder')}
                  style={{flex: 1}}
                  onFocus={() => dispatch(disableGlobalHotKeys())}
                  onBlur={() => dispatch(enableGlobalHotKeys())}
                  onChange={(e) => setSceneName(e.target.value)}
                />
                <PrimaryBtn
                  type="button"
                  disabled={!sceneName.trim()}
                  onClick={() => {
                    const trimmed = sceneName.trim();
                    if (!trimmed) return;
                    dispatch(
                      saveLightingScene({
                        id: `custom_${Date.now()}`,
                        name: trimmed,
                        backlight: {
                          effect: blEffect,
                          brightness: blBrightness,
                          speed: blSpeed,
                          color: [blColor[0], blColor[1]],
                        },
                        logo: {
                          effect: lgEffect,
                          brightness: lgBrightness,
                          speed: lgSpeed,
                          color: [lgColor[0], lgColor[1]],
                        },
                      }),
                    );
                    setSceneName('');
                  }}
                >
                  <FontAwesomeIcon size="xs" icon={faPlus} />
                  <span>{t('studio.rgb.scenes.save')}</span>
                </PrimaryBtn>
              </RowWrap>
              <RowWrap>
                {allScenes.map((scene) => (
                  <StudioBtn
                    key={scene.id}
                    type="button"
                    $active={
                      scene.backlight.effect === blEffect &&
                      scene.backlight.brightness === blBrightness
                    }
                    onClick={() => dispatch(applyLightingScene(scene))}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: getRGB({
                          hue: scene.backlight.color[0],
                          sat: scene.backlight.color[1],
                        }),
                      }}
                    />
                    <span>{scene.name}</span>
                    {!scene.builtIn && (
                      <FontAwesomeIcon
                        size="xs"
                        icon={faTrash}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteLightingScene(scene.id));
                        }}
                      />
                    )}
                  </StudioBtn>
                ))}
              </RowWrap>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <FontAwesomeIcon size="xs" icon={faVolumeHigh} />
                  <span>{t('studio.rgb.live.audioTitle')}</span>
                </CardTitle>
                <SelectInput
                  value={audioPalette}
                  onChange={(e) =>
                    setAudioPalette(e.target.value as AudioPaletteId)
                  }
                >
                  <option value="heart">Rose Heart</option>
                  <option value="neon">Neon</option>
                  <option value="ocean">Ocean</option>
                </SelectInput>
              </CardHeader>
              <RowWrap>
                <StudioBtn
                  type="button"
                  $active={audioRunning}
                  onClick={() =>
                    audioRunning ? stopAudioVisualizer(true) : void startAudio('mic')
                  }
                >
                  <FontAwesomeIcon size="xs" icon={audioRunning ? faStop : faMicrophone} />
                  <span>
                    {audioRunning
                      ? t('studio.rgb.live.stop')
                      : t('studio.rgb.live.mic')}
                  </span>
                </StudioBtn>
                {!audioRunning && (
                  <StudioBtn type="button" onClick={() => void startAudio('tab')}>
                    {t('studio.rgb.live.tabAudio')}
                  </StudioBtn>
                )}
              </RowWrap>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('studio.rgb.live.pomodoroTitle')}</CardTitle>
                <MonoPill>
                  {Math.floor(pomodoroRemainingSec / 60)}:
                  {String(pomodoroRemainingSec % 60).padStart(2, '0')}
                </MonoPill>
              </CardHeader>
              <RowWrap>
                <SelectInput
                  value={pomodoroMinutes}
                  onChange={(e) => {
                    const mins = Number(e.target.value);
                    setPomodoroMinutes(mins);
                    setPomodoroRemainingSec(mins * 60);
                  }}
                >
                  {[5, 15, 25, 45, 60].map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </SelectInput>
                <PrimaryBtn
                  type="button"
                  onClick={() => {
                    if (pomodoroPhase === 'focus') {
                      setPomodoroPhase('idle');
                    } else {
                      setPomodoroRemainingSec(pomodoroMinutes * 60);
                      setPomodoroPhase('focus');
                    }
                  }}
                >
                  <FontAwesomeIcon
                    size="xs"
                    icon={pomodoroPhase === 'focus' ? faStop : faPlay}
                  />
                  <span>
                    {pomodoroPhase === 'focus'
                      ? t('studio.rgb.live.pomodoroStop')
                      : t('studio.rgb.live.pomodoroStart')}
                  </span>
                </PrimaryBtn>
              </RowWrap>
            </Card>
          </>
        )}
      </InspectorScroll>
    </InspectorRoot>
  );
};
