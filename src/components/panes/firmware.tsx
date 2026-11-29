import React, {useEffect, useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faCheck,
  faBatteryThreeQuarters,
  faBolt,
  faCode,
  faCopy,
  faDownload,
  faKeyboard,
  faMicrochip,
  faPlug,
  faPowerOff,
  faRotateLeft,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import {useLocation} from 'wouter';
import {Pane} from './pane';
import {SpanOverflowCell} from './grid';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getSelectedConnectedDevice, getSelectedKeyboardAPI} from 'src/store/devicesSlice';
import {
  activateOfflineStudio,
  reloadConnectedDevices,
  selectConnectedDeviceByPath,
} from 'src/store/devicesThunks';
import {getMacroBufferSize} from 'src/store/macrosSlice';
import {
  fetchStudioTelemetry,
  getSelectedCustomRgbSupport,
  getSelectedStudioTelemetry,
  probeCustomRgbCapability,
  setStudioHardwareOption,
  triggerStudioBootloader,
} from 'src/store/menusSlice';
import {
  getSelectedFirmwareVersion,
  getSelectedKeycodesVersion,
} from 'src/store/firmwareSlice';
import {formatNumberAsHex} from 'src/utils/format';
import {formatKeycodesVersion} from 'src/utils/keycodes-version';
import type {
  StudioBtEcoAction,
  StudioDebounceMode,
} from 'src/utils/keyboard-api';
import {isOfflineDevicePath} from 'src/utils/offline-studio';
import {
  CIDOO_QK61_V2_CUSTOM_FW_DOWNLOAD_PATH,
  CIDOO_QK61_V2_CUSTOM_FW_FILENAME,
  CIDOO_QK61_V2_CUSTOM_KEYCODES,
  CIDOO_QK61_V2_JSON_FILENAME,
  CIDOO_QK61_V2_PROFILE,
  CIDOO_QK61_V2_RAW_DEFINITION,
  isCidooQk61V2Vpid,
} from 'src/config/cidoo-qk61-v2';

type Lang = 'uk' | 'en';

const DEFAULT_SNAP_COLOR: [number, number, number] = [255, 68, 0];

const rgbToHex = (rgb: [number, number, number]) =>
  '#' +
  rgb
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

const hexToRgb = (hex: string): [number, number, number] | null => {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  return [
    parseInt(m[1].slice(0, 2), 16),
    parseInt(m[1].slice(2, 4), 16),
    parseInt(m[1].slice(4, 6), 16),
  ];
};

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 24px 20px 32px;
`;

const Container = styled.div`
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const HeroCard = styled.section`
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
`;

const HeroTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const HeroTitle = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: var(--color_label-highlighted);
`;

const HeroSub = styled.p`
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label);
  max-width: 640px;
`;

const StatusDot = styled.span<{$active?: boolean}>`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${(props) =>
    props.$active
      ? 'var(--color_positive)'
      : 'var(--color_muted, var(--color_label))'};
  flex-shrink: 0;
`;

const StatusBadge = styled.span<{$active?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  border: 1px solid var(--border_color_icon);
`;

const HeaderControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const LangSwitch = styled.div`
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
`;

const LangButton = styled.button<{$selected: boolean}>`
  border: none;
  border-radius: 6px;
  height: 28px;
  padding: 0 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);
`;

const ActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const PrimaryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid var(--color_accent);
  background: var(--color_accent);
  color: var(--color_inside-accent);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 140ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover {
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }
`;

const SecondaryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_outside-accent);
  }

  &:active {
    transform: scale(0.98);
  }
`;

const ExternalBtn = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  opacity: 1;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_outside-accent);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
`;

const StatCard = styled.div`
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 16px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: var(--color_label);
  margin-bottom: 8px;
`;

const StatValue = styled.div`
  font-size: 15px;
  font-weight: 500;
  color: var(--color_label-highlighted);
  font-variant-numeric: tabular-nums;
`;

const StatMeta = styled.div`
  margin-top: 4px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--color_label);
`;

const SectionCard = styled.section`
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--color_label-highlighted);
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const FilterPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FilterPill = styled.button<{$selected: boolean}>`
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_icon)'};
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  border-radius: 8px;
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const KeycodeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
`;

const KeycodeCard = styled.div`
  background: var(--bg_control);
  border: 1px solid var(--border_color_cell);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const KeycodeTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const CodeChip = styled.code`
  font-size: 12px;
  font-weight: 500;
  font-family: var(--font-mono);
  color: var(--color_label-highlighted);
  background: var(--bg_menu);
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid var(--border_color_icon);
  border-bottom-width: 2px;
`;

const KeyLabel = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: var(--color_label-highlighted);
`;

const KeyDesc = styled.div`
  font-size: 12px;
  line-height: 1.45;
  color: var(--color_label);
`;

const StepList = styled.ol`
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label-highlighted);
`;

const WarningNote = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label-highlighted);
`;

const JsonPreview = styled.pre`
  margin: 0;
  max-height: 300px;
  overflow: auto;
  padding: 12px;
  border-radius: 8px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  color: var(--color_label-highlighted);
  font-size: 12px;
  line-height: 1.45;
`;

export const FirmwarePane: React.FC = () => {
  const dispatch = useAppDispatch();
  const [, navigate] = useLocation();
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const api = useAppSelector(getSelectedKeyboardAPI);
  const firmwareVersion = useAppSelector(getSelectedFirmwareVersion);
  const keycodesVersion = useAppSelector(getSelectedKeycodesVersion);
  const macroBufferSize = useAppSelector(getMacroBufferSize);
  const customRgbSupport = useAppSelector(getSelectedCustomRgbSupport);
  const studioTelemetry = useAppSelector(getSelectedStudioTelemetry);

  const {i18n} = useTranslation();
  const lang: Lang = i18n.language?.startsWith('uk') ? 'uk' : 'en';
  const setLang = (next: Lang) => void i18n.changeLanguage(next);
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'connectivity' | 'system' | 'lighting' | 'logo'
  >('all');
  const [showJson, setShowJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmEepromReset, setConfirmEepromReset] = useState(false);
  const [eepromStatus, setEepromStatus] = useState<string | null>(null);
  const [confirmBootloader, setConfirmBootloader] = useState(false);
  const [bootloaderStatus, setBootloaderStatus] = useState<string | null>(null);
  const [hwBusy, setHwBusy] = useState(false);

  const isOffline = isOfflineDevicePath(selectedDevice?.path);
  const isQk61Connected =
    !isOffline && isCidooQk61V2Vpid(selectedDevice?.vendorProductId);

  useEffect(() => {
    if (isQk61Connected) {
      dispatch(fetchStudioTelemetry());
    }
  }, [dispatch, isQk61Connected]);
  const rawJsonString = useMemo(
    () => JSON.stringify(CIDOO_QK61_V2_RAW_DEFINITION, null, 2),
    [],
  );

  const filteredKeycodes = useMemo(
    () =>
      categoryFilter === 'all'
        ? CIDOO_QK61_V2_CUSTOM_KEYCODES
        : CIDOO_QK61_V2_CUSTOM_KEYCODES.filter(
            (item) => item.category === categoryFilter,
          ),
    [categoryFilter],
  );

  const handleDownloadJson = () => {
    const blob = new Blob([rawJsonString + '\n'], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = CIDOO_QK61_V2_JSON_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(rawJsonString);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Fallback: open preview if clipboard permission is unavailable
      setShowJson(true);
    }
  };

  const handleOpenConfigureStudio = () => {
    if (!selectedDevice) {
      dispatch(activateOfflineStudio());
    }
    navigate('/');
  };

  const handleSafeEepromReset = async () => {
    if (!selectedDevice || !api || isOffline) return;
    if (!confirmEepromReset) {
      setConfirmEepromReset(true);
      setTimeout(() => setConfirmEepromReset(false), 5000);
      return;
    }
    setConfirmEepromReset(false);
    try {
      await api.resetEEPROM();
      await dispatch(selectConnectedDeviceByPath(selectedDevice.path));
      setEepromStatus(
        lang === 'uk'
          ? 'EEPROM скинуто до заводської розкладки й перечитано з клавіатури.'
          : 'EEPROM reset to defaults and reloaded from keyboard.',
      );
    } catch {
      setEepromStatus(
        lang === 'uk'
          ? 'Не вдалося виконати скидання EEPROM через USB HID.'
          : 'Failed to reset keyboard EEPROM over USB HID.',
      );
    }
  };

  const handleBootloaderJump = async () => {
    if (!selectedDevice || isOffline || !studioTelemetry?.supported) return;
    if (!confirmBootloader) {
      setConfirmBootloader(true);
      setTimeout(() => setConfirmBootloader(false), 6000);
      return;
    }
    setConfirmBootloader(false);
    const ok = await dispatch(triggerStudioBootloader());
    setBootloaderStatus(
      ok
        ? lang === 'uk'
          ? 'Клавіатура переходить у USB-накопичувач FIRMWARE.BIN (~102 KB). Скопіюйте туди файл .bin.'
          : 'Keyboard rebooting into FIRMWARE.BIN USB Mass Storage drive (~102 KB). Copy your .bin there.'
        : lang === 'uk'
          ? 'Не вдалося перевести клавіатуру в режим оновлення.'
          : 'Failed to enter FIRMWARE.BIN bootloader mode.',
    );
  };

  const handleHardwarePatch = async (patch: {
    nkro?: boolean;
    winLock?: boolean;
    macMode?: boolean;
    rgbIdleMinutes?: number;
    snapTapEnabled?: boolean;
    snapTapAxes?: number;
    snapTapColor?: [number, number, number];
    debounceMode?: StudioDebounceMode;
    debounceMs?: number;
    fnHintEnabled?: boolean;
    btEcoThreshold?: number;
    btEcoAction?: StudioBtEcoAction;
  }) => {
    setHwBusy(true);
    try {
      await dispatch(setStudioHardwareOption(patch));
    } finally {
      setHwBusy(false);
    }
  };

  const uk = lang === 'uk';

  return (
    <Pane>
      <ScrollArea>
        <Container>
          <HeroCard>
            <div>
              <HeroTitleRow>
                <FontAwesomeIcon
                  icon={faMicrochip}
                  style={{color: 'var(--color_accent-text, var(--color_accent))'}}
                />
                <HeroTitle>
                  {uk
                    ? 'CIDOO QK61 V2 — Прошивка та VIA профіль'
                    : 'CIDOO QK61 V2 — Firmware & VIA Definition'}
                </HeroTitle>
                <StatusBadge $active={isQk61Connected}>
                  <StatusDot $active={isQk61Connected} />
                  {isQk61Connected
                    ? uk
                      ? `Підключено (VIA v${selectedDevice?.protocol})`
                      : `Connected (VIA v${selectedDevice?.protocol})`
                    : uk
                      ? 'Профіль вбудовано (0x36B0:0x3035)'
                      : 'Built-in Profile (0x36B0:0x3035)'}
                </StatusBadge>
              </HeroTitleRow>
              <HeroSub>
                {uk
                  ? `Офіційний VIA V3 JSON-профіль для CIDOO QK61 V2 вже інтегровано в програму — клавіатура розпізнається автоматично без ручного завантаження JSON. Нижче доступні телеметрія підключення, профіль FACEIT Snap Tap (FN + P), ${CIDOO_QK61_V2_CUSTOM_KEYCODES.length} фірмових кейкодів, експорт JSON та інструкція DFU-прошивки.`
                  : `The official VIA V3 definition for CIDOO QK61 V2 is pre-bundled inside this app so your keyboard is recognized automatically without manual sideloading. Inspect live status, FACEIT Snap Tap (FN + P), all ${CIDOO_QK61_V2_CUSTOM_KEYCODES.length} custom keycodes, JSON export, or DFU flashing steps below.`}
              </HeroSub>
            </div>

            <HeaderControls>
              <LangSwitch aria-label="Firmware guide language">
                <LangButton
                  type="button"
                  $selected={lang === 'uk'}
                  onClick={() => setLang('uk')}
                >
                  UA
                </LangButton>
                <LangButton
                  type="button"
                  $selected={lang === 'en'}
                  onClick={() => setLang('en')}
                >
                  EN
                </LangButton>
              </LangSwitch>
            </HeaderControls>

            <ActionRow style={{width: '100%'}}>
              {!isQk61Connected && (
                <PrimaryBtn
                  type="button"
                  onClick={() => dispatch(reloadConnectedDevices(true))}
                >
                  <FontAwesomeIcon icon={faPlug} />
                  {uk ? 'Підключити клавіатуру (USB / 2.4G)' : 'Authorize QK61 V2 (USB / 2.4G)'}
                </PrimaryBtn>
              )}
              <ExternalBtn
                href={CIDOO_QK61_V2_CUSTOM_FW_DOWNLOAD_PATH}
                download={CIDOO_QK61_V2_CUSTOM_FW_FILENAME}
              >
                <FontAwesomeIcon icon={faDownload} />
                {uk
                  ? 'Завантажити QMK для Heart/Per-Key RGB (FIRMWARE.BIN)'
                  : 'Download Per-Key RGB QMK (FIRMWARE.BIN)'}
              </ExternalBtn>
              <SecondaryBtn type="button" onClick={handleDownloadJson}>
                <FontAwesomeIcon icon={faDownload} />
                {uk ? 'Завантажити CIDOO_QK61_V2.json' : 'Download CIDOO_QK61_V2.json'}
              </SecondaryBtn>
              <SecondaryBtn type="button" onClick={handleOpenConfigureStudio}>
                <FontAwesomeIcon icon={faKeyboard} />
                {uk ? 'Відкрити конфігуратор QK61 V2' : 'Open QK61 V2 Studio'}
              </SecondaryBtn>
              <SecondaryBtn
                type="button"
                onClick={() => setShowJson((prev) => !prev)}
              >
                <FontAwesomeIcon icon={faCode} />
                {showJson
                  ? uk
                    ? 'Сховати JSON'
                    : 'Hide JSON'
                  : uk
                    ? 'Переглянути JSON'
                    : 'Inspect JSON'}
              </SecondaryBtn>
              <ExternalBtn
                href={CIDOO_QK61_V2_PROFILE.officialDownloadsUrl}
                target="_blank"
                rel="noreferrer"
              >
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                {uk ? 'Офіційні прошивки CIDOO' : 'Official CIDOO Downloads'}
              </ExternalBtn>
            </ActionRow>
          </HeroCard>

          {showJson && (
            <SectionCard>
              <SectionHeader>
                <SectionTitle>
                  <FontAwesomeIcon icon={faCode} />
                  {CIDOO_QK61_V2_JSON_FILENAME}
                </SectionTitle>
                <SecondaryBtn type="button" onClick={handleCopyJson}>
                  <FontAwesomeIcon icon={copiedJson ? faCheck : faCopy} />
                  {copiedJson
                    ? uk
                      ? 'Скопійовано'
                      : 'Copied'
                    : uk
                      ? 'Копіювати JSON'
                      : 'Copy JSON'}
                </SecondaryBtn>
              </SectionHeader>
              <JsonPreview>{rawJsonString}</JsonPreview>
            </SectionCard>
          )}

          <StatsGrid>
            <StatCard>
              <StatLabel>{uk ? 'Модель і формат' : 'Model & Layout'}</StatLabel>
              <StatValue>{CIDOO_QK61_V2_PROFILE.model}</StatValue>
              <StatMeta>{CIDOO_QK61_V2_PROFILE.layoutName}</StatMeta>
            </StatCard>
            <StatCard>
              <StatLabel>USB VID / PID</StatLabel>
              <StatValue>
                {CIDOO_QK61_V2_PROFILE.vendorIdHex} :{' '}
                {CIDOO_QK61_V2_PROFILE.productIdHex}
              </StatValue>
              <StatMeta>
                VPID ID: {CIDOO_QK61_V2_PROFILE.vendorProductId}
              </StatMeta>
            </StatCard>
            <StatCard>
              <StatLabel>{uk ? 'Матриця та підсвічування' : 'Matrix & Lighting'}</StatLabel>
              <StatValue>
                {CIDOO_QK61_V2_PROFILE.matrix.rows} ×{' '}
                {CIDOO_QK61_V2_PROFILE.matrix.cols} ({CIDOO_QK61_V2_PROFILE.keyCount}{' '}
                {uk ? 'клавіш' : 'keys'})
              </StatValue>
              <StatMeta>
                {uk
                  ? `Logo: 7 ефектів · RGB Matrix: 46 ефектів`
                  : `Logo: 7 effects · RGB Matrix: 46 effects`}
              </StatMeta>
            </StatCard>
            <StatCard>
              <StatLabel>{uk ? 'Статус прошивки (Live)' : 'Live Firmware Status'}</StatLabel>
              <StatValue>
                {isQk61Connected && selectedDevice
                  ? `VIA v${selectedDevice.protocol}`
                  : uk
                    ? 'Очікує USB / 2.4G'
                    : 'Waiting USB / 2.4G'}
              </StatValue>
              <StatMeta>
                {isQk61Connected && selectedDevice
                  ? `${uk ? 'FW:' : 'FW:'} ${
                      firmwareVersion !== undefined
                        ? formatNumberAsHex(firmwareVersion, 8)
                        : '—'
                    } · ${uk ? 'Macros:' : 'Macros:'} ${macroBufferSize || '—'} B · ${
                      uk ? 'Per-Key RGB:' : 'Per-Key RGB:'
                    } ${
                      customRgbSupport?.supported
                        ? `Custom QMK (${customRgbSupport.totalLeds} LEDs)`
                        : uk
                          ? 'Сток (тільки Ch2/3)'
                          : 'Stock (Ch2/3 only)'
                    }`
                  : uk
                    ? 'Bluetooth не передає протокол VIA'
                    : 'Bluetooth does not expose WebHID VIA'}
              </StatMeta>
            </StatCard>
          </StatsGrid>

          {isQk61Connected && (
            <SectionCard>
              <SectionHeader>
                <SectionTitle>
                  <FontAwesomeIcon icon={faMicrochip} />
                  {uk
                    ? 'Діагностика й безпечні дії по USB'
                    : 'Live USB Diagnostics & Safe Controls'}
                </SectionTitle>
              </SectionHeader>
              <ActionRow>
                <SecondaryBtn
                  type="button"
                  onClick={() => dispatch(probeCustomRgbCapability())}
                >
                  <FontAwesomeIcon icon={faCode} />
                  {uk
                    ? 'Перевірити підтримку поклавішного RGB'
                    : 'Probe Per-Key RGB Protocol'}
                </SecondaryBtn>
                <SecondaryBtn type="button" onClick={handleSafeEepromReset}>
                  <FontAwesomeIcon icon={faRotateLeft} />
                  {confirmEepromReset
                    ? uk
                      ? 'Підтвердити скидання розкладки/RGB (EEPROM)?'
                      : 'Confirm Keyboard EEPROM Reset?'
                    : uk
                      ? 'Скинути налаштування клавіатури (EEPROM)'
                      : 'Reset Keyboard EEPROM'}
                </SecondaryBtn>
                {studioTelemetry?.supported && (
                  <SecondaryBtn type="button" onClick={handleBootloaderJump}>
                    <FontAwesomeIcon icon={faPowerOff} />
                    {confirmBootloader
                      ? uk
                        ? 'Підтвердити перезавантаження у FIRMWARE.BIN?'
                        : 'Confirm Reboot to FIRMWARE.BIN?'
                      : uk
                        ? 'Увійти в режим прошивки (FIRMWARE.BIN)'
                        : 'Enter FIRMWARE.BIN Mode'}
                  </SecondaryBtn>
                )}
              </ActionRow>
              {bootloaderStatus && (
                <WarningNote>
                  <FontAwesomeIcon icon={faPowerOff} />
                  <div>{bootloaderStatus}</div>
                </WarningNote>
              )}
              {studioTelemetry?.supported && (
                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 14,
                    borderTop: '1px solid var(--border_color_cell)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                      alignItems: 'center',
                      fontSize: 13,
                      color: 'var(--color_label)',
                    }}
                  >
                    <span>
                      <FontAwesomeIcon
                        icon={
                          studioTelemetry.chargingState > 0
                            ? faBolt
                            : faBatteryThreeQuarters
                        }
                        style={{
                          marginRight: 6,
                          color:
                            studioTelemetry.chargingState > 0
                              ? '#34d399'
                              : 'var(--color_accent-text, var(--color_accent))',
                        }}
                      />
                      <strong>{studioTelemetry.batteryPct}%</strong>{' '}
                      {studioTelemetry.chargingState === 2
                        ? uk
                          ? '(Повністю заряджено)'
                          : '(Full)'
                        : studioTelemetry.chargingState === 1
                          ? uk
                            ? '(Заряджається)'
                            : '(Charging)'
                          : uk
                            ? '(Від батареї)'
                            : '(Discharging)'}
                    </span>
                    <span>·</span>
                    <span>
                      {uk ? 'Режим:' : 'Link:'}{' '}
                      <strong>
                        {studioTelemetry.workMode === 2
                          ? 'USB-C'
                          : studioTelemetry.workMode === 1
                            ? '2.4 GHz'
                            : `BLE CH${studioTelemetry.bleChannel}`}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      {uk ? 'Flash Per-Key Арт:' : 'Flash Per-Key Art:'}{' '}
                      <strong>
                        {studioTelemetry.savedArtEnabled
                          ? uk
                            ? 'Увімкнено (Автономно)'
                            : 'Active (Autonomous)'
                          : uk
                            ? 'Вимкнено'
                            : 'Off'}
                      </strong>
                    </span>
                    {studioTelemetry.v4Supported && (
                      <>
                        <span>·</span>
                        <span>
                          {'Debounce:'}{' '}
                          <strong>
                            {studioTelemetry.debounceMode === 1 ? 'Defer' : 'Eager'}{' '}
                            {studioTelemetry.debounceMs}ms
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          {'Fn Hint:'}{' '}
                          <strong>
                            {studioTelemetry.fnHintEnabled
                              ? uk
                                ? 'Увімк'
                                : 'On'
                              : uk
                                ? 'Вимк'
                                : 'Off'}
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          {'BT Eco:'}{' '}
                          <strong
                            style={{
                              color: studioTelemetry.btEcoActive
                                ? '#fbbf24'
                                : undefined,
                            }}
                          >
                            {studioTelemetry.btEcoThreshold === 0
                              ? uk
                                ? 'Вимк'
                                : 'Off'
                              : studioTelemetry.btEcoActive
                                ? uk
                                  ? 'АКТИВНИЙ'
                                  : 'ACTIVE'
                                : `< ${studioTelemetry.btEcoThreshold}%`}
                          </strong>
                        </span>
                      </>
                    )}
                  </div>

                  <ActionRow>
                    <SecondaryBtn
                      type="button"
                      disabled={hwBusy}
                      onClick={() =>
                        handleHardwarePatch({macMode: !studioTelemetry.macMode})
                      }
                    >
                      {uk ? 'ОС:' : 'OS:'}{' '}
                      <strong>
                        {studioTelemetry.macMode ? 'Mac (L1)' : 'Windows (L0)'}
                      </strong>
                    </SecondaryBtn>
                    <SecondaryBtn
                      type="button"
                      disabled={hwBusy}
                      onClick={() =>
                        handleHardwarePatch({nkro: !studioTelemetry.nkro})
                      }
                    >
                      {uk ? 'Роловер:' : 'Rollover:'}{' '}
                      <strong>
                        {studioTelemetry.nkro ? 'NKRO (All-Key)' : '6KRO'}
                      </strong>
                    </SecondaryBtn>
                    <SecondaryBtn
                      type="button"
                      disabled={hwBusy || studioTelemetry.macMode}
                      onClick={() =>
                        handleHardwarePatch({winLock: !studioTelemetry.winLock})
                      }
                      title={
                        studioTelemetry.macMode
                          ? 'Win Lock is disabled in Mac mode'
                          : 'Toggle Windows Key Lock'
                      }
                    >
                      {'Win Lock:'}{' '}
                      <strong>
                        {studioTelemetry.winLock
                          ? uk
                            ? 'Заблоковано'
                            : 'Locked'
                          : uk
                            ? 'Відкрито'
                            : 'Unlocked'}
                      </strong>
                    </SecondaryBtn>
                    <SecondaryBtn
                      type="button"
                      disabled={hwBusy}
                      onClick={() => dispatch(fetchStudioTelemetry())}
                    >
                      {uk ? 'Оновити телеметрію' : 'Refresh Telemetry'}
                    </SecondaryBtn>
                  </ActionRow>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12,
                      color: 'var(--color_label)',
                    }}
                  >
                    <span>
                      {uk ? 'Автосон підсвітки (RGB Idle):' : 'RGB Auto-Sleep:'}
                    </span>
                    {[0, 2, 5, 10, 15, 30].map((mins) => (
                      <SecondaryBtn
                        key={mins}
                        type="button"
                        disabled={hwBusy}
                        style={{
                          height: 28,
                          padding: '0 10px',
                          fontSize: 12,
                          borderColor:
                            studioTelemetry.rgbIdleMinutes === mins
                              ? 'var(--color_accent)'
                              : undefined,
                        }}
                        onClick={() =>
                          handleHardwarePatch({rgbIdleMinutes: mins})
                        }
                      >
                        {mins === 0 ? (uk ? 'Вимк' : 'Off') : `${mins}m`}
                      </SecondaryBtn>
                    ))}
                  </div>

                  {studioTelemetry.snapTapSupported ? (
                    <div
                      style={{
                        marginTop: 4,
                        padding: 12,
                        borderRadius: 10,
                        border: studioTelemetry.snapTapEnabled
                          ? `1px solid rgb(${studioTelemetry.snapTapColor.join(',')})`
                          : '1px solid var(--border_color_cell)',
                        background: studioTelemetry.snapTapEnabled
                          ? `rgba(${studioTelemetry.snapTapColor.join(',')}, 0.10)`
                          : 'var(--bg_outside-accent)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <div style={{fontSize: 13, fontWeight: 600, color: 'var(--color_label-highlighted)'}}>
                          {uk
                            ? 'Профіль FACEIT Snap Tap (SOCD · Last Input Priority)'
                            : 'FACEIT Snap Tap Profile (SOCD · Last Input Priority)'}
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: 999,
                            border: '1px solid var(--border_color_cell)',
                            color: studioTelemetry.snapTapEnabled
                              ? `rgb(${studioTelemetry.snapTapColor.join(',')})`
                              : 'var(--color_label)',
                          }}
                        >
                          {studioTelemetry.snapTapEnabled
                            ? uk
                              ? 'FACEIT · SNAP TAP УВІМКНЕНО'
                              : 'FACEIT · SNAP TAP ON'
                            : uk
                              ? 'Premier / Звичайний режим (ВИМК)'
                              : 'Premier / Normal Mode (OFF)'}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          lineHeight: 1.45,
                          color: 'var(--color_label)',
                        }}
                      >
                        {uk
                          ? 'Перемикається гарячою клавішею FN + P прямо на клавіатурі (працює по Bluetooth, 2.4G і USB). Завжди стартує у звичайному режимі (OFF) після перезавантаження. Коли увімкнено — бічна Logo LED-панель загоряється індикатором нижче; при вимкненні повертається ваш базовий Logo LED.'
                          : 'Toggles directly on the keyboard via FN + P (works autonomously over Bluetooth, 2.4G, and USB). Always boots OFF (Normal/Premier) after power-on. When ON, only the side Logo LED strip shows the indicator color below; when OFF, your saved Logo LED effect returns automatically.'}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <SecondaryBtn
                          type="button"
                          disabled={hwBusy}
                          style={
                            studioTelemetry.snapTapEnabled
                              ? {
                                  borderColor: `rgb(${studioTelemetry.snapTapColor.join(',')})`,
                                  background: `rgba(${studioTelemetry.snapTapColor.join(',')}, 0.16)`,
                                }
                              : undefined
                          }
                          onClick={() =>
                            handleHardwarePatch({
                              snapTapEnabled: !studioTelemetry.snapTapEnabled,
                            })
                          }
                        >
                          {studioTelemetry.snapTapEnabled
                            ? uk
                              ? 'Перемкнути на Premier (OFF)'
                              : 'Switch to Normal / Premier (OFF)'
                            : uk
                              ? 'Увімкнути FACEIT Snap Tap (ON)'
                              : 'Enable FACEIT Snap Tap (ON)'}
                        </SecondaryBtn>

                        <SecondaryBtn
                          type="button"
                          disabled={hwBusy}
                          style={{
                            borderColor:
                              studioTelemetry.snapTapAxes === 0x03
                                ? 'var(--color_accent)'
                                : undefined,
                          }}
                          onClick={() => handleHardwarePatch({snapTapAxes: 0x03})}
                        >
                          {uk ? 'Осі: W/S + A/D (Усі)' : 'Axes: W/S + A/D (All)'}
                        </SecondaryBtn>

                        <SecondaryBtn
                          type="button"
                          disabled={hwBusy}
                          style={{
                            borderColor:
                              studioTelemetry.snapTapAxes === 0x01
                                ? 'var(--color_accent)'
                                : undefined,
                          }}
                          onClick={() => handleHardwarePatch({snapTapAxes: 0x01})}
                        >
                          {uk ? 'Лише A / D (Стрейфи)' : 'A / D Only (Strafe)'}
                        </SecondaryBtn>

                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 12,
                            color: 'var(--color_label)',
                            padding: '4px 10px',
                            borderRadius: 8,
                            border: '1px solid var(--border_color_cell)',
                            cursor: 'pointer',
                          }}
                          title={
                            uk
                              ? 'Колір бічної Logo-панельки під час активного режиму FACEIT'
                              : 'Side Logo strip color while FACEIT Snap Tap is active'
                          }
                        >
                          <span>{uk ? 'Індикатор:' : 'Indicator:'}</span>
                          <input
                            type="color"
                            aria-label="FACEIT indicator LED color"
                            disabled={hwBusy}
                            value={rgbToHex(studioTelemetry.snapTapColor)}
                            onChange={(e) => {
                              const parsed = hexToRgb(e.target.value);
                              if (parsed) {
                                handleHardwarePatch({snapTapColor: parsed});
                              }
                            }}
                            style={{
                              width: 24,
                              height: 20,
                              padding: 0,
                              border: 'none',
                              background: 'transparent',
                              cursor: 'pointer',
                            }}
                          />
                          <code>{rgbToHex(studioTelemetry.snapTapColor)}</code>
                        </label>

                        {rgbToHex(studioTelemetry.snapTapColor) !== rgbToHex(DEFAULT_SNAP_COLOR) && (
                          <SecondaryBtn
                            type="button"
                            disabled={hwBusy}
                            onClick={() =>
                              handleHardwarePatch({snapTapColor: DEFAULT_SNAP_COLOR})
                            }
                          >
                            {uk ? 'Скинути (#FF4400)' : 'Reset (#FF4400)'}
                          </SecondaryBtn>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--color_label)',
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--border_color_cell)',
                      }}
                    >
                      {uk
                        ? 'Для апаратного FACEIT Snap Tap (FN + P), тюнінгу Debounce, Fn Layer Hint і BT Eco оновіть прошивку до Studio v4 (0x53524704) через FIRMWARE.BIN.'
                        : 'Update to Studio v4 firmware (0x53524704) via FIRMWARE.BIN to unlock hardware FACEIT Snap Tap (FN + P), real-time Debounce, Fn Layer Hint, and BT Eco.'}
                    </div>
                  )}

                  {studioTelemetry.v4Supported ? (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          border: '1px solid var(--border_color_cell)',
                          background: 'var(--bg_outside-accent)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong style={{fontSize: 13, color: 'var(--color_label-highlighted)'}}>
                            {uk ? 'Тюнінг Debounce (відгук свічів)' : 'Real-Time Switch Debounce'}
                          </strong>
                          <code style={{fontSize: 11, color: 'var(--color_accent-text, var(--color_accent))'}}>
                            {studioTelemetry.debounceMode === 1 ? 'Sym Defer' : 'Asym Eager'} · {studioTelemetry.debounceMs} ms
                          </code>
                        </div>

                        <div style={{fontSize: 12, lineHeight: 1.45, color: 'var(--color_label)'}}>
                          {uk
                            ? 'Змінює алгоритм у реальному часі без перепрошивки та зберігається у Flash 0x1BC00.'
                            : 'Tunes per-key debounce algorithm live in Flash 0x1BC00 without reflashing.'}
                        </div>

                        <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                          {(
                            [
                              {labelUk: 'Esports 1 ms', labelEn: 'Esports 1 ms', mode: 0 as const, ms: 1},
                              {labelUk: 'CS2 Eager 2 ms', labelEn: 'Esports 2 ms', mode: 0 as const, ms: 2},
                              {labelUk: 'Standard 5 ms', labelEn: 'Standard 5 ms', mode: 0 as const, ms: 5},
                              {labelUk: 'Safe Defer 8 ms', labelEn: 'Safe Defer 8 ms', mode: 1 as const, ms: 8},
                            ] as const
                          ).map((preset) => {
                            const active =
                              studioTelemetry.debounceMode === preset.mode &&
                              studioTelemetry.debounceMs === preset.ms;
                            return (
                              <SecondaryBtn
                                key={`${preset.mode}-${preset.ms}`}
                                type="button"
                                disabled={hwBusy}
                                style={{
                                  height: 28,
                                  padding: '0 10px',
                                  fontSize: 12,
                                  borderColor: active ? 'var(--color_accent)' : undefined,
                                }}
                                onClick={() =>
                                  handleHardwarePatch({
                                    debounceMode: preset.mode,
                                    debounceMs: preset.ms,
                                  })
                                }
                              >
                                {uk ? preset.labelUk : preset.labelEn}
                              </SecondaryBtn>
                            );
                          })}
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 12,
                            color: 'var(--color_label)',
                          }}
                        >
                          <SecondaryBtn
                            type="button"
                            disabled={hwBusy}
                            style={{height: 28, padding: '0 10px', fontSize: 12}}
                            onClick={() =>
                              handleHardwarePatch({
                                debounceMode: studioTelemetry.debounceMode === 1 ? 0 : 1,
                              })
                            }
                          >
                            {studioTelemetry.debounceMode === 1
                              ? uk
                                ? 'Режим: Anti-DoubleClick (Sym Defer)'
                                : 'Mode: Safe (Sym Defer)'
                              : uk
                                ? 'Режим: Eager Press (Швидкий відгук)'
                                : 'Mode: Fast Press (Asym Eager)'}
                          </SecondaryBtn>

                          <div style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
                            <SecondaryBtn
                              type="button"
                              disabled={hwBusy || studioTelemetry.debounceMs <= 1}
                              style={{height: 28, padding: '0 8px', fontSize: 12}}
                              onClick={() =>
                                handleHardwarePatch({
                                  debounceMs: Math.max(1, studioTelemetry.debounceMs - 1),
                                })
                              }
                            >
                              -
                            </SecondaryBtn>
                            <code style={{minWidth: 42, textAlign: 'center'}}>
                              {studioTelemetry.debounceMs} ms
                            </code>
                            <SecondaryBtn
                              type="button"
                              disabled={hwBusy || studioTelemetry.debounceMs >= 25}
                              style={{height: 28, padding: '0 8px', fontSize: 12}}
                              onClick={() =>
                                handleHardwarePatch({
                                  debounceMs: Math.min(25, studioTelemetry.debounceMs + 1),
                                })
                              }
                            >
                              +
                            </SecondaryBtn>
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          border: '1px solid var(--border_color_cell)',
                          background: 'var(--bg_outside-accent)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong style={{fontSize: 13, color: 'var(--color_label-highlighted)'}}>
                            {uk ? 'Підсвітка Fn-шару в реальному часі' : 'Real-Time Fn Layer Hint'}
                          </strong>
                          <SecondaryBtn
                            type="button"
                            disabled={hwBusy}
                            style={{
                              height: 28,
                              padding: '0 10px',
                              fontSize: 12,
                              borderColor: studioTelemetry.fnHintEnabled
                                ? 'var(--color_accent)'
                                : undefined,
                            }}
                            onClick={() =>
                              handleHardwarePatch({
                                fnHintEnabled: !studioTelemetry.fnHintEnabled,
                              })
                            }
                          >
                            {studioTelemetry.fnHintEnabled
                              ? uk
                                ? 'Увімкнено'
                                : 'Enabled'
                              : uk
                                ? 'Вимкнено'
                                : 'Off'}
                          </SecondaryBtn>
                        </div>

                        <div style={{fontSize: 12, lineHeight: 1.45, color: 'var(--color_label)'}}>
                          {uk
                            ? 'Поки затиснуто FN, підсвічує лише активні клавіші шару 2/3 поверх Flash Heart чи вимкненого RGB (RM_TOGG): F1–F12 — білим/блакитним, BLE1–3/2.4G — синім, FN+P Snap Tap — статусом, стрілки/навігація — м’ятним.'
                            : 'While holding FN, highlights only mapped Layer 2/3 keys over any RGB mode (including Flash Heart or RGB OFF): F1–F12 ice-white, BLE1–3/2.4G blue, FN+P Snap Tap status color, nav/arrows mint.'}
                        </div>

                        <div
                          style={{
                            paddingTop: 8,
                            borderTop: '1px solid var(--border_color_cell)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                              flexWrap: 'wrap',
                            }}
                          >
                            <strong style={{fontSize: 13, color: 'var(--color_label-highlighted)'}}>
                              {uk ? 'Бездротова автоекономія (BT / 2.4G Eco)' : 'Wireless / BT Eco Mode'}
                            </strong>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: studioTelemetry.btEcoActive
                                  ? '#fbbf24'
                                  : 'var(--color_label)',
                              }}
                            >
                              {studioTelemetry.btEcoThreshold === 0
                                ? uk
                                  ? 'Вимкнено'
                                  : 'Disabled'
                                : studioTelemetry.btEcoActive
                                  ? uk
                                    ? `ЕКО АКТИВНЕ (< ${studioTelemetry.btEcoThreshold}%)`
                                    : `ECO ACTIVE (< ${studioTelemetry.btEcoThreshold}%)`
                                  : uk
                                    ? `Очікування (< ${studioTelemetry.btEcoThreshold}% на батареї)`
                                    : `Armed (< ${studioTelemetry.btEcoThreshold}% on battery)`}
                            </span>
                          </div>

                          <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
                            {[0, 15, 20, 30].map((pct) => (
                              <SecondaryBtn
                                key={pct}
                                type="button"
                                disabled={hwBusy}
                                style={{
                                  height: 28,
                                  padding: '0 10px',
                                  fontSize: 12,
                                  borderColor:
                                    studioTelemetry.btEcoThreshold === pct
                                      ? 'var(--color_accent)'
                                      : undefined,
                                }}
                                onClick={() => handleHardwarePatch({btEcoThreshold: pct})}
                              >
                                {pct === 0 ? (uk ? 'Вимк' : 'Off') : `< ${pct}%`}
                              </SecondaryBtn>
                            ))}
                            <SecondaryBtn
                              type="button"
                              disabled={hwBusy || studioTelemetry.btEcoThreshold === 0}
                              style={{
                                height: 28,
                                padding: '0 10px',
                                fontSize: 12,
                                borderColor:
                                  studioTelemetry.btEcoAction === 0
                                    ? 'var(--color_accent)'
                                    : undefined,
                              }}
                              onClick={() => handleHardwarePatch({btEcoAction: 0})}
                            >
                              {uk ? 'Приглушити ~25%' : 'Dim ~25%'}
                            </SecondaryBtn>
                            <SecondaryBtn
                              type="button"
                              disabled={hwBusy || studioTelemetry.btEcoThreshold === 0}
                              style={{
                                height: 28,
                                padding: '0 10px',
                                fontSize: 12,
                                borderColor:
                                  studioTelemetry.btEcoAction === 1
                                    ? 'var(--color_accent)'
                                    : undefined,
                              }}
                              onClick={() => handleHardwarePatch({btEcoAction: 1})}
                            >
                              {uk ? 'Гасити матрицю' : 'Blank Keys'}
                            </SecondaryBtn>
                          </div>

                          <div style={{fontSize: 11.5, lineHeight: 1.45, color: 'var(--color_label)'}}>
                            {uk
                              ? 'Не змінює EEPROM і Flash Heart; бічний індикатор FACEIT Snap Tap (LED 61..63) завжди залишається видимим, а при підключенні USB-C яскравість відновлюється автоматично.'
                              : 'Preserves EEPROM and Flash Heart; keeps the FACEIT Snap Tap Logo LED (61..63) visible at all times and restores automatically when charging or on USB.'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    studioTelemetry.supported && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--color_label)',
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: '1px solid var(--border_color_cell)',
                        }}
                      >
                        {uk
                          ? 'Оновіть прошивку до Studio v4 (0x53524704), щоб керувати Debounce у реальному часі, Fn Layer Hint і BT Eco з цієї вкладки.'
                          : 'Upgrade firmware to Studio v4 (0x53524704) to unlock Real-Time Debounce, Fn Layer Hint, and BT Eco controls here.'}
                      </div>
                    )
                  )}
                </div>
              )}
              {eepromStatus && (
                <WarningNote>
                  <FontAwesomeIcon icon={faCheck} />
                  <div>{eepromStatus}</div>
                </WarningNote>
              )}
              <KeyDesc>
                {uk
                  ? 'Скидання EEPROM (команда 0x0A) безпечно повертає шари, макроси та кольори до заводських без зміни мікропрограми контролера.'
                  : 'EEPROM reset (VIA 0x0A) safely restores default layers, macros, and lighting without touching the microcontroller bootloader or firmware.'}
              </KeyDesc>
            </SectionCard>
          )}

          <SectionCard>
            <SectionHeader>
              <SectionTitle>
                {uk
                  ? `Фірмові кейкоди QK61 V2 (${CIDOO_QK61_V2_CUSTOM_KEYCODES.length})`
                  : `QK61 V2 Custom Keycodes (${CIDOO_QK61_V2_CUSTOM_KEYCODES.length})`}
              </SectionTitle>
              <FilterPills>
                {(
                  [
                    ['all', uk ? 'Усі' : 'All'],
                    ['connectivity', uk ? 'Підключення' : 'Connectivity'],
                    ['system', uk ? 'Система' : 'System'],
                    ['lighting', 'RGB'],
                    ['logo', 'Logo LED'],
                  ] as const
                ).map(([key, label]) => (
                  <FilterPill
                    key={key}
                    type="button"
                    $selected={categoryFilter === key}
                    onClick={() => setCategoryFilter(key)}
                  >
                    {label}
                  </FilterPill>
                ))}
              </FilterPills>
            </SectionHeader>
            <KeycodeGrid>
              {filteredKeycodes.map((kc) => (
                <KeycodeCard key={kc.shortName}>
                  <KeycodeTop>
                    <KeyLabel>{kc.label}</KeyLabel>
                    <CodeChip>{kc.shortName}</CodeChip>
                  </KeycodeTop>
                  <KeyDesc>{uk ? kc.descriptionUk : kc.descriptionEn}</KeyDesc>
                </KeycodeCard>
              ))}
            </KeycodeGrid>
          </SectionCard>

          <SectionCard>
            <SectionHeader>
              <SectionTitle>
                <FontAwesomeIcon icon={faRotateLeft} />
                {uk
                  ? 'Прошивка USB Mass Storage (FIRMWARE.BIN) та скидання EEPROM'
                  : 'USB Mass Storage Flashing (FIRMWARE.BIN) & EEPROM Reset'}
              </SectionTitle>
            </SectionHeader>
            <StepList>
              {(uk
                ? CIDOO_QK61_V2_PROFILE.dfuStepsUk
                : CIDOO_QK61_V2_PROFILE.dfuStepsEn
              ).map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </StepList>
            <WarningNote>
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                style={{
                  color: 'var(--color_accent-text, var(--color_accent))',
                  marginTop: 2,
                }}
              />
              <div>
                {uk
                  ? `Порада: Для поклавішного малювання («Сердечко» / SignalRGB + Flash-збереження), FACEIT Snap Tap (FN + P з індикацією бічної Logo-панельки), тюнінгу Debounce (1–25 ms), Fn Layer Hint, BT / 2.4G Eco, динамічного Tapping Term (ms), Tap Dance (TD1–TD8), 2-клавішних матричних комбо, телеметрії та тесту матриці завантажте прошивку Studio v4 (0x53524704, 81 248 Б) кнопкою вище. Офіційний заводський відкат (CIDOO QK61 V2 V0102 з cidootech.com) прошивається тим самим способом через FIRMWARE.BIN.`
                  : `Tip: For live 61-key RGB painting (Heart / SignalRGB + Flash persistence), FACEIT Snap Tap (FN + P), live Debounce tuning (1–25 ms), Fn Layer Hint, BT / 2.4G Eco, dynamic Tapping Term (ms), Tap Dance slots (TD1–TD8), 2-Key Matrix Combos, telemetry, and Matrix Tester, download Studio v4 FIRMWARE.BIN (0x53524704, 81,248 B) above. Restore official factory firmware from cidootech.com anytime using FIRMWARE.BIN.`}
              </div>
            </WarningNote>
          </SectionCard>
        </Container>
      </ScrollArea>
    </Pane>
  );
};
