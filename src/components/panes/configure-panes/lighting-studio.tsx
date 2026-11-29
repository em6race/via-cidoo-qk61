import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBookmark,
  faCircleInfo,
  faClock,
  faDownload,
  faEye,
  faFloppyDisk,
  faHeart,
  faLightbulb,
  faLink,
  faMagnifyingGlass,
  faMicrophone,
  faMoon,
  faPaintbrush,
  faPaperPlane,
  faPlay,
  faPlus,
  faRotateLeft,
  faSliders,
  faStop,
  faSun,
  faTrash,
  faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import type {VIAMenu} from '@the-via/reader';
import {SpanOverflowCell} from '../grid';
import {AccentRange} from 'src/components/inputs/accent-range';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getIsOfflineDeviceSelected,
  getSelectedKeyboardAPI,
} from 'src/store/devicesSlice';
import {
  applyLightingScene,
  fetchStudioTelemetry,
  getPerKeyBrushColor,
  getPerKeyStreamActive,
  getSelectedCustomMenuData,
  getSelectedCustomRgbSupport,
  getSelectedStudioTelemetry,
  getShowKeyPainter,
  loadSavedFlashArtFromDevice,
  probeCustomRgbCapability,
  savePerKeyPatternToFlash,
  setPerKeyBrushColor,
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
  getLiveRgbPreviewEnabled,
  getPerKeyPattern,
  getSyncLogoWithBacklight,
  saveLightingScene,
  setLiveRgbPreviewEnabled,
  setPerKeyPattern,
  setSyncLogoWithBacklight,
} from 'src/store/settingsSlice';
import {getHex, getHSV, getRGB} from 'src/utils/color-math';
import type {LightingScene} from 'src/utils/studio-metadata';
import {
  BRUSH_SWATCHES,
  hexToRgb,
  PER_KEY_PRESETS,
  rgbToHex,
  type PerKeyPreset,
} from 'src/utils/qk61-led-map';
import {
  extractAudioBandLevels,
  renderAudioSpectrumFrame,
  renderPomodoroFrame,
  type AudioPaletteId,
  type PomodoroPhase,
} from 'src/utils/qk61-live-modes';

type EffectOption = [string, number];
type EffectCategory = 'all' | 'static' | 'ambient' | 'rainbow' | 'reactive';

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
    id: 'builtin_reactive_spark',
    name: 'Reactive Spark',
    builtIn: true,
    backlight: {effect: 36, brightness: 152, speed: 185, color: [128, 245]},
    logo: {effect: 3, brightness: 120, speed: 2, color: [128, 245]},
  },
  {
    id: 'builtin_digital_rain',
    name: 'Digital Rain',
    builtIn: true,
    backlight: {effect: 30, brightness: 144, speed: 130, color: [85, 235]},
    logo: {effect: 4, brightness: 104, speed: 1, color: [85, 235]},
  },
  {
    id: 'builtin_stealth_off',
    name: 'Stealth Off',
    builtIn: true,
    backlight: {effect: 0, brightness: 0, speed: 0, color: [0, 0]},
    logo: {effect: 6, brightness: 0, speed: 0, color: [0, 0]},
  },
];

const QUICK_SWATCHES: {label: string; hs: [number, number]}[] = [
  {label: 'White', hs: [0, 0]},
  {label: 'Warm Ivory', hs: [18, 65]},
  {label: 'Olivia Peach', hs: [11, 90]},
  {label: 'Ice Cyan', hs: [132, 210]},
  {label: 'Electric Blue', hs: [164, 245]},
  {label: 'Violet', hs: [195, 235]},
  {label: 'Neon Pink', hs: [224, 240]},
  {label: 'Crimson', hs: [0, 245]},
  {label: 'Amber Gold', hs: [26, 240]},
  {label: 'Mint Green', hs: [96, 225]},
];

function formatEffectName(raw: string): string {
  const customMap: Record<string, string> = {
    none: 'Off',
    solid_color: 'Solid Color',
    alphas_mods: 'Alphas & Mods',
    gradient_up_down: 'Gradient Vertical',
    gradient_left_right: 'Gradient Horizontal',
    fixed_wave: 'Fixed Wave',
    light: 'Solid Light',
    shutdown: 'Off (Shutdown)',
  };
  if (customMap[raw]) return customMap[raw];
  return raw
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function classifyBacklightEffect(raw: string): Exclude<EffectCategory, 'all'> {
  if (
    raw === 'none' ||
    raw === 'solid_color' ||
    raw === 'alphas_mods' ||
    raw.startsWith('gradient_')
  ) {
    return 'static';
  }
  if (
    raw.includes('reactive') ||
    raw.includes('splash')
  ) {
    return 'reactive';
  }
  if (
    raw.startsWith('cycle_') ||
    raw.startsWith('rainbow_') ||
    raw.startsWith('band_') ||
    raw === 'dual_beacon'
  ) {
    return 'rainbow';
  }
  return 'ambient';
}

function extractMenuEffects(viaMenu: VIAMenu, commandName: string): EffectOption[] {
  const stack: any[] = [...(viaMenu.content || [])];
  while (stack.length) {
    const node = stack.shift();
    if (!node) continue;
    if (
      Array.isArray(node.content) &&
      node.content[0] === commandName &&
      Array.isArray(node.options)
    ) {
      return node.options as EffectOption[];
    }
    if (Array.isArray(node.content)) {
      stack.push(...node.content);
    }
  }
  return [];
}

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 16px 24px 32px;
`;

const Wrapper = styled.div`
  max-width: 1080px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TopActionStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
`;

const PillGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const StudioButton = styled.button<{$active?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid
    ${(props) =>
      props.$active ? 'var(--color_accent)' : 'var(--border_color_cell)'};
  background: ${(props) =>
    props.$active ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$active
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out), color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const Card = styled.section`
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const CardHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const CardTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color_label-highlighted);
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CardMeta = styled.span`
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--color_label);
`;

const ScenesRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SceneChip = styled.div<{$active?: boolean}>`
  display: inline-flex;
  align-items: center;
  border-radius: 8px;
  border: 1px solid
    ${(props) =>
      props.$active ? 'var(--color_accent)' : 'var(--border_color_cell)'};
  background: ${(props) =>
    props.$active ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$active
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  overflow: hidden;
  transition: border-color 140ms var(--ease-out);
`;

const SceneApplyBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
`;

const SceneDot = styled.span<{$color: string}>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(props) => props.$color};
  border: 1px solid var(--border_color_icon);
  flex-shrink: 0;
`;

const SceneDeleteBtn = styled.button`
  height: 32px;
  padding: 0 8px;
  border: none;
  border-left: 1px solid var(--border_color_cell);
  background: transparent;
  color: inherit;
  opacity: 0.75;
  cursor: pointer;
  transition: opacity 140ms var(--ease-out);

  &:hover {
    opacity: 1;
  }
`;

const SaveSceneForm = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const TextField = styled.input`
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid var(--border_color_cell);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  box-sizing: border-box;
  transition: border-color 140ms var(--ease-out);

  &::placeholder {
    color: var(--color_label);
  }

  &:focus {
    outline: none;
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const DualGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  align-items: start;
  gap: 16px;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`;

const SliderRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border_color_cell);
`;

const SliderLabel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color_label-highlighted);

  small {
    font-size: 12px;
    font-weight: 400;
    color: var(--color_label);
  }
`;

const SwatchesRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const SwatchButton = styled.button<{$bg: string; $active?: boolean}>`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: ${(props) => props.$bg};
  border: 2px solid
    ${(props) =>
      props.$active
        ? 'var(--color_label-highlighted)'
        : 'var(--border_color_icon)'};
  box-shadow: ${(props) =>
    props.$active ? '0 0 0 2px var(--color_accent)' : 'none'};
  cursor: pointer;
  padding: 0;
  transition: border-color 140ms var(--ease-out),
    box-shadow 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_label-highlighted);
  }
`;

const ColorPadShell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ColorPad = styled.div`
  position: relative;
  width: 100%;
  height: 112px;
  border-radius: 8px;
  border: 1px solid var(--border_color_cell);
  overflow: hidden;
  cursor: crosshair;
  touch-action: none;
  background: linear-gradient(
    to right,
    red,
    yellow,
    lime,
    aqua,
    blue,
    magenta,
    red
  );
`;

const ColorPadOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, #ffffff, rgba(255, 255, 255, 0));
`;

const ColorCursor = styled.div`
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #111;
  box-shadow: 0 0 0 1.5px #fff;
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const ColorMetaBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const ColorPreviewPill = styled.div<{$bg: string}>`
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: 1px solid var(--border_color_cell);
  background: ${(props) => props.$bg};
  flex-shrink: 0;
`;

const EffectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
  grid-auto-rows: 36px;
  align-content: start;
  gap: 8px;
  max-height: 236px;
  overflow-y: auto;
  padding-right: 4px;
  flex-shrink: 0;
`;

const EffectTile = styled.button<{$selected?: boolean}>`
  display: block;
  width: 100%;
  height: 36px;
  min-height: 36px;
  box-sizing: border-box;
  text-align: left;
  padding: 0 12px;
  line-height: 34px;
  border-radius: 6px;
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_cell)'};
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  font-size: 12px;
  font-weight: ${(props) => (props.$selected ? 600 : 500)};
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const InfoNote = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  color: var(--color_label);
  font-size: 12px;
  line-height: 1.45;
`;

const InlineColorPicker: React.FC<{
  color: [number, number];
  onChange: (hue: number, sat: number) => void;
}> = ({color, onChange}) => {
  const dispatch = useAppDispatch();
  const padRef = useRef<HTMLDivElement | null>(null);
  const hue = color[0] ?? 0;
  const sat = color[1] ?? 0;
  const currentRgb = getRGB({hue, sat});
  const currentHex = getHex({hue, sat});
  const [hexDraft, setHexDraft] = useState(currentHex);

  React.useEffect(() => {
    setHexDraft(currentHex);
  }, [currentHex]);

  const pickFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const nextHue = Math.round(nx * 255);
      const nextSat = Math.round((1 - ny) * 255);
      onChange(nextHue, nextSat);
    },
    [onChange],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    pickFromClient(e.clientX, e.clientY);
    const onMove = (me: PointerEvent) => pickFromClient(me.clientX, me.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const applyHex = () => {
    const clean = hexDraft.trim().replace(/^#/, '');
    if (/^([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(clean)) {
      const full =
        clean.length === 3
          ? clean
              .split('')
              .map((c) => c + c)
              .join('')
          : clean;
      const [h, s] = getHSV(full);
      onChange(Math.round((255 * h) / 360), Math.round(255 * s));
    } else {
      setHexDraft(currentHex);
    }
  };

  return (
    <ColorPadShell>
      <SwatchesRow>
        {QUICK_SWATCHES.map((sw) => (
          <SwatchButton
            key={sw.label}
            type="button"
            title={sw.label}
            aria-label={sw.label}
            $bg={getRGB({hue: sw.hs[0], sat: sw.hs[1]})}
            $active={
              Math.abs(hue - sw.hs[0]) <= 3 && Math.abs(sat - sw.hs[1]) <= 6
            }
            onClick={() => onChange(sw.hs[0], sw.hs[1])}
          />
        ))}
      </SwatchesRow>

      <ColorPad ref={padRef} onPointerDown={onPointerDown}>
        <ColorPadOverlay />
        <ColorCursor
          style={{
            left: `${(hue / 255) * 100}%`,
            top: `${(1 - sat / 255) * 100}%`,
          }}
        />
      </ColorPad>

      <ColorMetaBar>
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <ColorPreviewPill $bg={currentRgb} />
          <span
            style={{
              fontSize: 12,
              fontFamily: 'var(--font-mono)',
              fontVariantNumeric: 'tabular-nums',
              color: 'var(--color_label)',
            }}
          >
            H {hue} · S {sat}
          </span>
        </div>
        <TextField
          type="text"
          value={hexDraft}
          style={{width: 96, height: 32, fontFamily: 'var(--font-mono)'}}
          aria-label="Color hex value"
          onFocus={() => dispatch(disableGlobalHotKeys())}
          onBlur={() => {
            dispatch(enableGlobalHotKeys());
            applyHex();
          }}
          onChange={(e) => setHexDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyHex();
          }}
        />
      </ColorMetaBar>
    </ColorPadShell>
  );
};

export const LightingStudioPane: React.FC<{viaMenu: VIAMenu}> = ({viaMenu}) => {
  const dispatch = useAppDispatch();
  const menuData = useAppSelector(getSelectedCustomMenuData) || {};
  const customScenes = useAppSelector(getCustomLightingScenes);
  const syncLogo = useAppSelector(getSyncLogoWithBacklight);
  const livePreview = useAppSelector(getLiveRgbPreviewEnabled);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const showKeyPainter = useAppSelector(getShowKeyPainter);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const brushColor = useAppSelector(getPerKeyBrushColor);
  const streamActive = useAppSelector(getPerKeyStreamActive);
  const customRgbSupport = useAppSelector(getSelectedCustomRgbSupport);
  const studioTelemetry = useAppSelector(getSelectedStudioTelemetry);
  const keyboardApi = useAppSelector(getSelectedKeyboardAPI);

  const [effectFilter, setEffectFilter] = useState<EffectCategory>('all');
  const [effectSearch, setEffectSearch] = useState('');
  const [sceneName, setSceneName] = useState('');
  const [brushHexDraft, setBrushHexDraft] = useState(() =>
    rgbToHex(brushColor),
  );
  const [perKeyStatus, setPerKeyStatus] = useState<string | null>(null);
  const [flashBusy, setFlashBusy] = useState(false);

  // Live Browser Modes (Audio Visualizer & Pomodoro Timer)
  const [audioRunning, setAudioRunning] = useState(false);
  const [audioSourceLabel, setAudioSourceLabel] = useState<'mic' | 'tab' | null>(null);
  const [audioPalette, setAudioPalette] = useState<AudioPaletteId>('heart');
  const [audioStatus, setAudioStatus] = useState<string | null>(null);

  const [pomodoroMinutes, setPomodoroMinutes] = useState<number>(25);
  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('idle');
  const [pomodoroRemainingSec, setPomodoroRemainingSec] = useState<number>(25 * 60);

  const audioCleanupRef = useRef<(() => void) | null>(null);
  const streamInFlightRef = useRef(false);
  const liveRefs = useRef({
    isOffline,
    customRgbSupport,
    keyboardApi,
    audioPalette,
  });
  liveRefs.current = {isOffline, customRgbSupport, keyboardApi, audioPalette};

  useEffect(() => {
    setBrushHexDraft(rgbToHex(brushColor));
  }, [brushColor]);

  useEffect(() => {
    if (!isOffline) {
      dispatch(fetchStudioTelemetry());
    }
  }, [dispatch, isOffline]);

  const stopAudioVisualizer = useCallback(
    (restoreDevice = false) => {
      if (audioCleanupRef.current) {
        audioCleanupRef.current();
        audioCleanupRef.current = null;
      }
      setAudioRunning(false);
      setAudioSourceLabel(null);
      if (restoreDevice) {
        dispatch(stopLiveRgbStreamOnDevice());
      }
    },
    [dispatch],
  );

  useEffect(() => {
    return () => {
      stopAudioVisualizer(false);
      dispatch(updateShowKeyPainter(false));
    };
  }, [dispatch, stopAudioVisualizer]);

  useEffect(() => {
    if (pomodoroPhase !== 'focus' && pomodoroPhase !== 'done') {
      return;
    }

    const startedDoneAt = Date.now();
    const tickMs = pomodoroPhase === 'done' ? 550 : 1000;
    const totalSec = Math.max(1, pomodoroMinutes * 60);

    const pushFrame = (remSec: number, phase: PomodoroPhase) => {
      const frame = renderPomodoroFrame(
        remSec / totalSec,
        phase,
        Date.now() - startedDoneAt,
      );
      dispatch(setPerKeyPattern(frame));
      const {
        isOffline: off,
        customRgbSupport: sup,
        keyboardApi: api,
      } = liveRefs.current;
      if (!off && sup?.supported && api && !streamInFlightRef.current) {
        streamInFlightRef.current = true;
        api.streamPerKeyRgb(frame).finally(() => {
          streamInFlightRef.current = false;
        });
      }
    };

    pushFrame(pomodoroRemainingSec, pomodoroPhase);

    const timer = window.setInterval(() => {
      if (pomodoroPhase === 'focus') {
        setPomodoroRemainingSec((prev) => {
          const next = Math.max(0, prev - 1);
          if (next === 0) {
            setPomodoroPhase('done');
            pushFrame(0, 'done');
          } else {
            pushFrame(next, 'focus');
          }
          return next;
        });
      } else {
        pushFrame(0, 'done');
      }
    }, tickMs);

    return () => window.clearInterval(timer);
    // Intentionally keep stable interval lifecycle per phase/duration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, pomodoroPhase, pomodoroMinutes]);

  const backlightEffects = useMemo(
    () => extractMenuEffects(viaMenu, 'id_qmk_rgb_matrix_effect'),
    [viaMenu],
  );
  const logoEffects = useMemo(
    () => extractMenuEffects(viaMenu, 'id_qmk_rgblight_effect'),
    [viaMenu],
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

  const filteredBacklightEffects = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    return backlightEffects.filter(([rawName]) => {
      if (
        effectFilter !== 'all' &&
        classifyBacklightEffect(rawName) !== effectFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        rawName.toLowerCase().includes(q) ||
        formatEffectName(rawName).toLowerCase().includes(q)
      );
    });
  }, [backlightEffects, effectFilter, effectSearch]);

  const setBacklightBrightness = (val: number) => {
    dispatch(updateCustomMenuRangeValue('id_qmk_rgb_matrix_brightness', val));
    if (syncLogo) {
      dispatch(updateCustomMenuRangeValue('id_qmk_rgblight_brightness', val));
    }
  };

  const setBacklightColor = (hue: number, sat: number) => {
    dispatch(updateCustomMenuValue('id_qmk_rgb_matrix_color', 3, 4, hue, sat));
    if (syncLogo) {
      dispatch(updateCustomMenuValue('id_qmk_rgblight_color', 2, 4, hue, sat));
    }
  };

  const setLogoColor = (hue: number, sat: number) => {
    dispatch(updateCustomMenuValue('id_qmk_rgblight_color', 2, 4, hue, sat));
  };

  const allScenes = useMemo(
    () => [...BUILTIN_SCENES, ...customScenes],
    [customScenes],
  );

  const handleSaveScene = () => {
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
  };

  const setMasterBrightness = (pct: number) => {
    const val = Math.round((pct / 100) * 160);
    dispatch(updateCustomMenuRangeValue('id_qmk_rgb_matrix_brightness', val));
    dispatch(updateCustomMenuRangeValue('id_qmk_rgblight_brightness', val));
  };

  const applyPresetPattern = async (preset: PerKeyPreset) => {
    const next = preset.build();
    dispatch(setPerKeyPattern(next));
    dispatch(updateShowKeyPainter(true));
    if (!isOffline && customRgbSupport?.supported) {
      await dispatch(streamPerKeyPatternToDevice(next));
      setPerKeyStatus(`Applied ${preset.name} to keyboard LEDs!`);
    } else {
      setPerKeyStatus(
        isOffline
          ? `Previewing "${preset.name}" on 61 keys (click keys on stage to paint).`
          : `Previewing "${preset.name}" on stage. Stock FW does not stream per-key LEDs.`,
      );
    }
  };

  const handleBrushHexCommit = () => {
    const parsed = hexToRgb(brushHexDraft);
    if (parsed) {
      dispatch(setPerKeyBrushColor(parsed));
    } else {
      setBrushHexDraft(rgbToHex(brushColor));
    }
  };

  const handleStreamToKeyboard = async () => {
    const res = await dispatch(streamPerKeyPatternToDevice(perKeyPattern));
    if (res.reason === 'ok') {
      setPerKeyStatus('Streamed 61-key pattern directly to QK61 V2!');
    } else if (res.reason === 'offline') {
      setPerKeyStatus('Connect your QK61 V2 via USB first.');
    } else {
      setPerKeyStatus(
        'Stock firmware (0x03AAF8C7) returned 0xFF (global Channels 2 & 3 only). Flash custom QMK from Firmware tab for hardware per-key LEDs.',
      );
    }
  };

  const handleProbeFirmware = async () => {
    const res = await dispatch(probeCustomRgbCapability());
    const tel = await dispatch(fetchStudioTelemetry());
    setPerKeyStatus(
      res.supported
        ? tel?.supported
          ? tel.snapTapSupported
            ? `Studio v3 QMK active (${res.totalLeds} LEDs) + Flash Art + FACEIT Snap Tap ready!`
            : `Studio v2 QMK active (${res.totalLeds} LEDs) + Flash Persistence ready.`
          : `Studio v1 QMK active (${res.totalLeds} LEDs). Flash Studio firmware from Firmware tab for Flash Persistence.`
        : 'Stock VIA firmware detected: Channels 2 & 3 only (SignalRGB 0x21 returned 0xFF).',
    );
  };

  const handleSavePatternToFlash = async () => {
    if (isOffline) {
      setPerKeyStatus('Connect your QK61 V2 via USB first.');
      return;
    }
    if (!studioTelemetry?.supported) {
      setPerKeyStatus(
        'Persistent Flash Art requires Studio QMK firmware (0x53524703). Update from Firmware tab.',
      );
      return;
    }
    stopAudioVisualizer(false);
    setPomodoroPhase('idle');
    setFlashBusy(true);
    try {
      const ok = await dispatch(savePerKeyPatternToFlash(perKeyPattern));
      setPerKeyStatus(
        ok
          ? 'Saved 61-key pattern to keyboard Flash! Persists across USB unplug, BLE, and 2.4G.'
          : 'Failed to save pattern to keyboard Flash.',
      );
    } finally {
      setFlashBusy(false);
    }
  };

  const handleLoadPatternFromFlash = async () => {
    if (isOffline || !studioTelemetry?.supported) return;
    setFlashBusy(true);
    try {
      const leds = await dispatch(loadSavedFlashArtFromDevice());
      if (leds && leds.length === 61) {
        dispatch(setPerKeyPattern(leds));
        dispatch(updateShowKeyPainter(true));
        setPerKeyStatus('Loaded saved 61-key pattern from keyboard Flash.');
      } else {
        setPerKeyStatus('No saved Flash pattern found on keyboard.');
      }
    } finally {
      setFlashBusy(false);
    }
  };

  const handleToggleFlashArt = async () => {
    if (isOffline || !studioTelemetry?.supported) return;
    setFlashBusy(true);
    try {
      const nextEnable = !studioTelemetry.savedArtEnabled;
      const ok = await dispatch(toggleSavedFlashArtOnDevice(nextEnable));
      if (ok) {
        setPerKeyStatus(
          nextEnable
            ? 'Enabled saved Flash Art on keyboard (autonomous mode).'
            : 'Disabled Flash Art and restored standard QMK RGB effect.',
        );
      }
    } finally {
      setFlashBusy(false);
    }
  };

  const startAudioVisualizer = async (source: 'mic' | 'tab') => {
    stopAudioVisualizer(false);
    setPomodoroPhase('idle');
    setAudioStatus(null);

    try {
      let mediaStream: MediaStream;
      if (source === 'mic') {
        mediaStream = await navigator.mediaDevices.getUserMedia({audio: true});
      } else {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        displayStream.getVideoTracks().forEach((track) => track.stop());
        if (!displayStream.getAudioTracks().length) {
          setAudioStatus(
            'No audio track shared. Enable "Share audio" when picking a tab/screen.',
          );
          return;
        }
        mediaStream = displayStream;
      }

      const audioCtx = new AudioContext();
      const sourceNode = audioCtx.createMediaStreamSource(mediaStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.7;
      sourceNode.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      let prevLevels = new Array<number>(12).fill(0);

      dispatch(updateShowKeyPainter(true));
      setAudioRunning(true);
      setAudioSourceLabel(source);
      setAudioStatus(
        liveRefs.current.customRgbSupport?.supported
          ? 'Streaming live 12-band spectrum to QK61 V2 LEDs (~18 fps).'
          : 'Previewing audio spectrum on 2D stage (connect USB QMK Studio FW for live LEDs).',
      );

      const intervalId = window.setInterval(() => {
        analyser.getByteFrequencyData(freqData);
        prevLevels = extractAudioBandLevels(freqData, prevLevels);
        const frame = renderAudioSpectrumFrame(
          prevLevels,
          liveRefs.current.audioPalette,
        );
        dispatch(setPerKeyPattern(frame));

        const {
          isOffline: off,
          customRgbSupport: sup,
          keyboardApi: api,
        } = liveRefs.current;
        if (!off && sup?.supported && api && !streamInFlightRef.current) {
          streamInFlightRef.current = true;
          api.streamPerKeyRgb(frame).finally(() => {
            streamInFlightRef.current = false;
          });
        }
      }, 55);

      const handleEnded = () => stopAudioVisualizer(true);
      mediaStream.getAudioTracks().forEach((track) => {
        track.addEventListener('ended', handleEnded);
      });

      audioCleanupRef.current = () => {
        window.clearInterval(intervalId);
        mediaStream.getTracks().forEach((track) => {
          track.removeEventListener('ended', handleEnded);
          track.stop();
        });
        sourceNode.disconnect();
        audioCtx.close().catch(() => {});
      };
    } catch (err) {
      setAudioStatus(
        err instanceof Error ? err.message : 'Audio capture permission declined.',
      );
      setAudioRunning(false);
      setAudioSourceLabel(null);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleStartPomodoro = () => {
    stopAudioVisualizer(false);
    dispatch(updateShowKeyPainter(true));
    if (pomodoroPhase === 'idle' || pomodoroPhase === 'done') {
      setPomodoroRemainingSec(pomodoroMinutes * 60);
    }
    setPomodoroPhase('focus');
  };

  const handleStopPomodoro = () => {
    setPomodoroPhase('idle');
    setPomodoroRemainingSec(pomodoroMinutes * 60);
    dispatch(stopLiveRgbStreamOnDevice());
  };

  return (
    <ScrollArea>
      <Wrapper>
        <TopActionStrip>
          <PillGroup>
            <StudioButton
              type="button"
              $active={livePreview}
              onClick={() => dispatch(setLiveRgbPreviewEnabled(!livePreview))}
            >
              <FontAwesomeIcon size="xs" icon={faEye} />
              <span>2D Stage RGB Preview</span>
            </StudioButton>
            <StudioButton
              type="button"
              $active={syncLogo}
              onClick={() => dispatch(setSyncLogoWithBacklight(!syncLogo))}
              title="Automatically mirror Backlight color and brightness to Logo LED"
            >
              <FontAwesomeIcon size="xs" icon={faLink} />
              <span>Sync Logo + Backlight</span>
            </StudioButton>
          </PillGroup>

          <PillGroup>
            <span style={{fontSize: 12, color: 'var(--color_label)'}}>
              Master Brightness:
            </span>
            <StudioButton type="button" onClick={() => setMasterBrightness(0)}>
              <FontAwesomeIcon size="xs" icon={faMoon} />
              <span>Off</span>
            </StudioButton>
            <StudioButton type="button" onClick={() => setMasterBrightness(35)}>
              <span>35%</span>
            </StudioButton>
            <StudioButton type="button" onClick={() => setMasterBrightness(70)}>
              <span>70%</span>
            </StudioButton>
            <StudioButton
              type="button"
              onClick={() => setMasterBrightness(100)}
            >
              <FontAwesomeIcon size="xs" icon={faSun} />
              <span>100%</span>
            </StudioButton>
          </PillGroup>
        </TopActionStrip>

        <Card>
          <CardHeader>
            <CardTitle>
              <FontAwesomeIcon
                icon={faSliders}
                style={{color: 'var(--color_accent-text, var(--color_accent))'}}
              />
              <span>1-Click Lighting Scenes</span>
            </CardTitle>
            <SaveSceneForm>
              <TextField
                type="text"
                value={sceneName}
                placeholder="Scene name"
                maxLength={24}
                onFocus={() => dispatch(disableGlobalHotKeys())}
                onBlur={() => dispatch(enableGlobalHotKeys())}
                onChange={(e) => setSceneName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveScene();
                }}
              />
              <StudioButton
                type="button"
                $active={Boolean(sceneName.trim())}
                onClick={handleSaveScene}
              >
                <FontAwesomeIcon size="xs" icon={faPlus} />
                <span>Save Scene</span>
              </StudioButton>
            </SaveSceneForm>
          </CardHeader>

          <ScenesRow>
            {allScenes.map((scene) => {
              const isMatch =
                scene.backlight.effect === blEffect &&
                scene.backlight.brightness === blBrightness &&
                scene.logo.effect === lgEffect;
              return (
                <SceneChip key={scene.id} $active={isMatch}>
                  <SceneApplyBtn
                    type="button"
                    onClick={() => {
                      dispatch(updateShowKeyPainter(false));
                      dispatch(applyLightingScene(scene));
                    }}
                  >
                    <SceneDot
                      $color={getRGB({
                        hue: scene.backlight.color[0],
                        sat: scene.backlight.color[1],
                      })}
                    />
                    <span>{scene.name}</span>
                  </SceneApplyBtn>
                  {!scene.builtIn && (
                    <SceneDeleteBtn
                      type="button"
                      title="Delete custom scene"
                      onClick={() => dispatch(deleteLightingScene(scene.id))}
                    >
                      <FontAwesomeIcon size="xs" icon={faTrash} />
                    </SceneDeleteBtn>
                  )}
                </SceneChip>
              );
            })}
          </ScenesRow>
        </Card>

        <DualGrid>
          <Card>
            <CardHeader>
              <CardTitle>
                <FontAwesomeIcon
                  icon={faLightbulb}
                  style={{
                    color: 'var(--color_accent-text, var(--color_accent))',
                  }}
                />
                <span>Main Backlight (61 Keys · Channel 3)</span>
              </CardTitle>
              <CardMeta>
                {formatEffectName(
                  backlightEffects.find(([, id]) => id === blEffect)?.[0] ||
                    'none',
                )}
              </CardMeta>
            </CardHeader>

            <SliderRow>
              <SliderLabel>
                <span>Brightness</span>
                <small>
                  {Math.min(
                    100,
                    Math.round(
                      (blBrightness / (blBrightness > 160 ? 255 : 160)) * 100,
                    ),
                  )}
                  % ({blBrightness}/{blBrightness > 160 ? 255 : 160})
                </small>
              </SliderLabel>
              <AccentRange
                min={0}
                max={blBrightness > 160 ? 255 : 160}
                value={blBrightness}
                onChange={setBacklightBrightness}
              />
            </SliderRow>

            <SliderRow>
              <SliderLabel>
                <span>Effect Speed</span>
                <small>
                  {Math.round((blSpeed / 255) * 100)}% ({blSpeed}/255)
                </small>
              </SliderLabel>
              <AccentRange
                min={0}
                max={255}
                value={blSpeed}
                onChange={(val) =>
                  dispatch(
                    updateCustomMenuRangeValue(
                      'id_qmk_rgb_matrix_effect_speed',
                      val,
                    ),
                  )
                }
              />
            </SliderRow>

            <div>
              <SliderLabel style={{marginBottom: 8}}>
                <span>Color</span>
                <small>
                  Applies to solid, breathing, gradient and reactive color
                  effects
                </small>
              </SliderLabel>
              <InlineColorPicker color={blColor} onChange={setBacklightColor} />
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <PillGroup>
                  {(
                    [
                      ['all', 'All (46)'],
                      ['static', 'Static'],
                      ['ambient', 'Ambient'],
                      ['rainbow', 'Rainbow'],
                      ['reactive', 'Reactive'],
                    ] as [EffectCategory, string][]
                  ).map(([cat, label]) => (
                    <StudioButton
                      key={cat}
                      type="button"
                      $active={effectFilter === cat}
                      onClick={() => setEffectFilter(cat)}
                    >
                      {label}
                    </StudioButton>
                  ))}
                </PillGroup>
                <div style={{position: 'relative', display: 'flex', alignItems: 'center'}}>
                  <FontAwesomeIcon
                    size="xs"
                    icon={faMagnifyingGlass}
                    style={{
                      position: 'absolute',
                      left: 12,
                      color: 'var(--color_label)',
                      pointerEvents: 'none',
                    }}
                  />
                  <TextField
                    type="text"
                    value={effectSearch}
                    placeholder="Filter effects"
                    style={{paddingLeft: 32, width: 152, height: 32}}
                    onFocus={() => dispatch(disableGlobalHotKeys())}
                    onBlur={() => dispatch(enableGlobalHotKeys())}
                    onChange={(e) => setEffectSearch(e.target.value)}
                  />
                </div>
              </div>

              <EffectsGrid>
                {filteredBacklightEffects.map(([rawName, id]) => (
                  <EffectTile
                    key={id}
                    type="button"
                    $selected={blEffect === id}
                    title={rawName}
                    onClick={() =>
                      dispatch(
                        updateCustomMenuValue(
                          'id_qmk_rgb_matrix_effect',
                          3,
                          2,
                          id,
                        ),
                      )
                    }
                  >
                    {formatEffectName(rawName)}
                  </EffectTile>
                ))}
              </EffectsGrid>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <FontAwesomeIcon
                  icon={faBookmark}
                  style={{
                    color: 'var(--color_accent-text, var(--color_accent))',
                  }}
                />
                <span>Logo LED Strip (Channel 2)</span>
              </CardTitle>
              <StudioButton
                type="button"
                onClick={() => {
                  dispatch(
                    updateCustomMenuValue(
                      'id_qmk_rgblight_color',
                      2,
                      4,
                      blColor[0],
                      blColor[1],
                    ),
                  );
                  dispatch(
                    updateCustomMenuRangeValue(
                      'id_qmk_rgblight_brightness',
                      blBrightness,
                    ),
                  );
                }}
              >
                Match Backlight
              </StudioButton>
            </CardHeader>

            <div
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid var(--border_color_cell)',
                background: studioTelemetry?.snapTapEnabled
                  ? `rgba(${studioTelemetry.snapTapColor.join(',')}, 0.12)`
                  : 'rgba(148, 163, 184, 0.08)',
                fontSize: 12,
                lineHeight: 1.45,
                color: 'var(--color_label)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span>
                {studioTelemetry?.snapTapEnabled ? (
                  <>
                    <strong style={{color: `rgb(${studioTelemetry.snapTapColor.join(',')})`}}>
                      FACEIT Snap Tap (FN + P)
                    </strong>{' '}
                    активний — бічна Logo-панель тимчасово показує колір-індикатор. Налаштування нижче зберігаються як ваш базовий стиль після вимкнення (Premier).
                  </>
                ) : (
                  <>
                    Це ваш <strong>базовий режим</strong> бічної Logo-панельки (Premier / звичайна гра). Коли вмикаєте <strong>FACEIT Snap Tap (FN + P)</strong>, вона тимчасово горітиме помаранчевим (можна змінити у вкладці Firmware), а після вимкнення автоматично повернеться сюди.
                  </>
                )}
              </span>
            </div>

            <div>
              <SliderLabel style={{marginBottom: 8}}>
                <span>Logo Mode</span>
              </SliderLabel>
              <PillGroup>
                {logoEffects.map(([rawName, id]) => (
                  <StudioButton
                    key={id}
                    type="button"
                    $active={lgEffect === id}
                    onClick={() =>
                      dispatch(
                        updateCustomMenuValue(
                          'id_qmk_rgblight_effect',
                          2,
                          2,
                          id,
                        ),
                      )
                    }
                  >
                    {formatEffectName(rawName)}
                  </StudioButton>
                ))}
              </PillGroup>
            </div>

            <SliderRow>
              <SliderLabel>
                <span>Logo Brightness</span>
                <small>
                  {Math.min(
                    100,
                    Math.round(
                      (lgBrightness / (lgBrightness > 160 ? 255 : 160)) * 100,
                    ),
                  )}
                  % ({lgBrightness}/{lgBrightness > 160 ? 255 : 160})
                </small>
              </SliderLabel>
              <AccentRange
                min={0}
                max={lgBrightness > 160 ? 255 : 160}
                value={lgBrightness}
                onChange={(val) =>
                  dispatch(
                    updateCustomMenuRangeValue(
                      'id_qmk_rgblight_brightness',
                      val,
                    ),
                  )
                }
              />
            </SliderRow>

            <SliderRow>
              <SliderLabel>
                <span>Logo Speed</span>
                <small>Step {lgSpeed} / 4</small>
              </SliderLabel>
              <AccentRange
                min={0}
                max={4}
                value={lgSpeed}
                onChange={(val) =>
                  dispatch(
                    updateCustomMenuRangeValue(
                      'id_qmk_rgblight_effect_speed',
                      val,
                    ),
                  )
                }
              />
            </SliderRow>

            <div>
              <SliderLabel style={{marginBottom: 8}}>
                <span>Logo Color</span>
              </SliderLabel>
              <InlineColorPicker color={lgColor} onChange={setLogoColor} />
            </div>
          </Card>
        </DualGrid>

        <Card>
          <CardHeader>
            <CardTitle>
              <FontAwesomeIcon
                icon={faHeart}
                style={{color: '#ff2676'}}
              />
              <span>Per-Key RGB &amp; Heart Studio (61 Keys)</span>
            </CardTitle>
            <CardMeta>
              {isOffline
                ? 'Offline 61-Key Visual Designer'
                : customRgbSupport?.supported
                  ? `Custom QMK Active (${customRgbSupport.totalLeds} LEDs)`
                  : 'Stock FW: Stage Preview Only (Needs Custom QMK)'}
            </CardMeta>
          </CardHeader>

          <PillGroup>
            <StudioButton
              type="button"
              $active={showKeyPainter}
              onClick={() => dispatch(updateShowKeyPainter(!showKeyPainter))}
            >
              <FontAwesomeIcon size="xs" icon={faPaintbrush} />
              <span>
                {showKeyPainter
                  ? 'Painting on Stage (Active)'
                  : 'Show & Paint on Stage'}
              </span>
            </StudioButton>

            {PER_KEY_PRESETS.map((preset) => (
              <StudioButton
                key={preset.id}
                type="button"
                onClick={() => applyPresetPattern(preset)}
              >
                <SceneDot $color={preset.previewColor} />
                <span>{preset.name}</span>
              </StudioButton>
            ))}
          </PillGroup>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <SwatchesRow style={{flex: 1}}>
              {BRUSH_SWATCHES.map((sw) => {
                const hex = rgbToHex(sw.rgb);
                const selected = rgbToHex(brushColor) === hex;
                return (
                  <SwatchButton
                    key={sw.label}
                    type="button"
                    title={sw.label}
                    aria-label={`Brush ${sw.label}`}
                    $bg={hex}
                    $active={selected}
                    onClick={() => dispatch(setPerKeyBrushColor(sw.rgb))}
                  />
                );
              })}
            </SwatchesRow>

            <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <ColorPreviewPill $bg={rgbToHex(brushColor)} />
              <TextField
                type="text"
                value={brushHexDraft}
                style={{width: 90, height: 32, fontFamily: 'var(--font-mono)'}}
                aria-label="Brush hex color"
                onFocus={() => dispatch(disableGlobalHotKeys())}
                onBlur={() => {
                  dispatch(enableGlobalHotKeys());
                  handleBrushHexCommit();
                }}
                onChange={(e) => setBrushHexDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleBrushHexCommit();
                }}
              />
            </div>
          </div>

          <PillGroup>
            {!isOffline && (
              <>
                <StudioButton
                  type="button"
                  $active={streamActive}
                  onClick={handleStreamToKeyboard}
                >
                  <FontAwesomeIcon size="xs" icon={faPaperPlane} />
                  <span>Stream Pattern to Keyboard</span>
                </StudioButton>
                <StudioButton type="button" onClick={handleProbeFirmware}>
                  <span>Check Custom RGB FW</span>
                </StudioButton>
                <StudioButton
                  type="button"
                  disabled={flashBusy || isOffline || !studioTelemetry?.supported}
                  $active={Boolean(studioTelemetry?.savedArtEnabled)}
                  onClick={handleSavePatternToFlash}
                  title="Store current 61-key pattern inside keyboard flash memory (0x1BC00) so it works unplugged/BLE/2.4G"
                >
                  <FontAwesomeIcon size="xs" icon={faFloppyDisk} />
                  <span>
                    {flashBusy ? 'Saving...' : 'Save Pattern to Keyboard Flash'}
                  </span>
                </StudioButton>
                {studioTelemetry?.supported && (
                  <>
                    <StudioButton
                      type="button"
                      disabled={flashBusy}
                      onClick={handleLoadPatternFromFlash}
                    >
                      <FontAwesomeIcon size="xs" icon={faDownload} />
                      <span>Load Flash Art</span>
                    </StudioButton>
                    <StudioButton
                      type="button"
                      disabled={flashBusy}
                      $active={studioTelemetry.savedArtEnabled}
                      onClick={handleToggleFlashArt}
                    >
                      <span>
                        {studioTelemetry.savedArtEnabled
                          ? 'Disable Flash Art'
                          : 'Re-enable Flash Art'}
                      </span>
                    </StudioButton>
                  </>
                )}
                {(streamActive || audioRunning || pomodoroPhase !== 'idle') && (
                  <StudioButton
                    type="button"
                    onClick={() => {
                      stopAudioVisualizer(false);
                      setPomodoroPhase('idle');
                      dispatch(stopLiveRgbStreamOnDevice());
                    }}
                  >
                    <FontAwesomeIcon size="xs" icon={faRotateLeft} />
                    <span>Restore Firmware Effect</span>
                  </StudioButton>
                )}
              </>
            )}
          </PillGroup>

          {perKeyStatus && (
            <InfoNote>
              <FontAwesomeIcon
                icon={faCircleInfo}
                style={{
                  color: 'var(--color_accent-text, var(--color_accent))',
                  flexShrink: 0,
                }}
              />
              <span>{perKeyStatus}</span>
            </InfoNote>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <FontAwesomeIcon
                icon={faVolumeHigh}
                style={{color: 'var(--color_accent-text, var(--color_accent))'}}
              />
              <span>Live Browser Modes · Audio Visualizer &amp; Pomodoro Bar</span>
            </CardTitle>
            <CardMeta>
              {audioRunning
                ? `Audio Live (${audioSourceLabel === 'mic' ? 'Mic' : 'System/Tab'})`
                : pomodoroPhase === 'focus'
                  ? `Focus ${formatTimer(pomodoroRemainingSec)}`
                  : pomodoroPhase === 'done'
                    ? 'Focus Complete · Heart'
                    : 'USB SignalRGB Stream (0x24)'}
            </CardMeta>
          </CardHeader>

          <DualGrid>
            <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
              <SliderLabel>
                <span>12-Band Audio Spectrum (Keys as VU Bars)</span>
              </SliderLabel>
              <PillGroup>
                {(['heart', 'neon', 'ocean'] as AudioPaletteId[]).map((pal) => (
                  <StudioButton
                    key={pal}
                    type="button"
                    $active={audioPalette === pal}
                    onClick={() => setAudioPalette(pal)}
                  >
                    {pal === 'heart'
                      ? 'Heart Rose'
                      : pal === 'neon'
                        ? 'Cyber Neon'
                        : 'Ocean'}
                  </StudioButton>
                ))}
              </PillGroup>
              <PillGroup>
                {!audioRunning ? (
                  <>
                    <StudioButton
                      type="button"
                      $active
                      onClick={() => startAudioVisualizer('mic')}
                    >
                      <FontAwesomeIcon size="xs" icon={faMicrophone} />
                      <span>Start Mic Visualizer</span>
                    </StudioButton>
                    <StudioButton
                      type="button"
                      onClick={() => startAudioVisualizer('tab')}
                    >
                      <FontAwesomeIcon size="xs" icon={faVolumeHigh} />
                      <span>Start Tab/System Audio</span>
                    </StudioButton>
                  </>
                ) : (
                  <StudioButton
                    type="button"
                    $active
                    onClick={() => stopAudioVisualizer(true)}
                  >
                    <FontAwesomeIcon size="xs" icon={faStop} />
                    <span>Stop Audio Visualizer</span>
                  </StudioButton>
                )}
              </PillGroup>
              {audioStatus && <InfoNote>{audioStatus}</InfoNote>}
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
              <SliderLabel>
                <span>Pomodoro Timer Bar (1–0 Number Row + Heart Reward)</span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontVariantNumeric: 'tabular-nums',
                    color: 'var(--color_accent-text, var(--color_accent))',
                  }}
                >
                  {formatTimer(pomodoroRemainingSec)}
                </span>
              </SliderLabel>
              <PillGroup>
                {[1, 15, 25, 45].map((mins) => (
                  <StudioButton
                    key={mins}
                    type="button"
                    $active={pomodoroMinutes === mins}
                    onClick={() => {
                      setPomodoroMinutes(mins);
                      if (pomodoroPhase === 'idle') {
                        setPomodoroRemainingSec(mins * 60);
                      }
                    }}
                  >
                    {mins}m
                  </StudioButton>
                ))}
              </PillGroup>
              <PillGroup>
                {pomodoroPhase === 'idle' ? (
                  <StudioButton
                    type="button"
                    $active
                    onClick={handleStartPomodoro}
                  >
                    <FontAwesomeIcon size="xs" icon={faPlay} />
                    <span>Start Focus Bar</span>
                  </StudioButton>
                ) : (
                  <StudioButton
                    type="button"
                    $active
                    onClick={handleStopPomodoro}
                  >
                    <FontAwesomeIcon size="xs" icon={faClock} />
                    <span>Stop &amp; Restore RGB</span>
                  </StudioButton>
                )}
              </PillGroup>
            </div>
          </DualGrid>
        </Card>

        <InfoNote>
          <FontAwesomeIcon
            icon={faCircleInfo}
            style={{
              color: 'var(--color_accent-text, var(--color_accent))',
              flexShrink: 0,
            }}
          />
          <span>
            Stock VIA firmware controls global RGB Matrix (channel 3, 46
            effects) and Logo LED strip (channel 2, 7 modes). Individual key
            colors stream live over USB when running our custom SignalRGB QMK
            firmware (downloadable as FIRMWARE.BIN in the Firmware tab or built
            from firmware/cidoo-qk61-v2-studio).
          </span>
        </InfoNote>
      </Wrapper>
    </ScrollArea>
  );
};
