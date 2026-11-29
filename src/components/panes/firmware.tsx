import React, {useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faArrowUpRightFromSquare,
  faCheck,
  faCode,
  faCopy,
  faDownload,
  faKeyboard,
  faMicrochip,
  faPlug,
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
  getSelectedCustomRgbSupport,
  probeCustomRgbCapability,
} from 'src/store/menusSlice';
import {
  getSelectedFirmwareVersion,
  getSelectedKeycodesVersion,
} from 'src/store/firmwareSlice';
import {formatNumberAsHex} from 'src/utils/format';
import {formatKeycodesVersion} from 'src/utils/keycodes-version';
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

  const [lang, setLang] = useState<Lang>('uk');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'connectivity' | 'system' | 'lighting' | 'logo'
  >('all');
  const [showJson, setShowJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmEepromReset, setConfirmEepromReset] = useState(false);
  const [eepromStatus, setEepromStatus] = useState<string | null>(null);

  const isOffline = isOfflineDevicePath(selectedDevice?.path);
  const isQk61Connected =
    !isOffline && isCidooQk61V2Vpid(selectedDevice?.vendorProductId);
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
                  ? 'Офіційний VIA V3 JSON-профіль для CIDOO QK61 V2 вже інтегровано в програму — клавіатура розпізнається автоматично без ручного завантаження JSON. Нижче доступні телеметрія підключення, 21 фірмовий кейкод, експорт JSON та інструкція DFU-прошивки.'
                  : 'The official VIA V3 definition for CIDOO QK61 V2 is pre-bundled inside this app so your keyboard is recognized automatically without manual sideloading. Inspect live status, export the JSON, browse all 21 custom keycodes, or review DFU flashing steps below.'}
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
              </ActionRow>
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
                  ? `Порада: Для поклавішного малювання («Сердечко» / SignalRGB у Lighting Studio) завантажте готову відкриту прошивку кнопкою вище або зберіть із вихідних файлів у ${CIDOO_QK61_V2_PROFILE.customFirmwareRepoPath} (SRGBmods/EpomakerQMK + SignalRGB патч, 75 036 Б з 114 688 Б до EEPROM). Офіційний заводський відкат (CIDOO QK61 V2 V0102 з cidootech.com) прошивається тим самим способом через FIRMWARE.BIN.`
                  : `Tip: For live 61-key RGB painting (Heart / SignalRGB presets in Lighting Studio), download FIRMWARE.BIN above or rebuild from ${CIDOO_QK61_V2_PROFILE.customFirmwareRepoPath} (SRGBmods/EpomakerQMK + SignalRGB patch, 75,036 B / 114,688 B flash margin). You can restore the official stock firmware from cidootech.com anytime using the same FIRMWARE.BIN copy method.`}
              </div>
            </WarningNote>
          </SectionCard>
        </Container>
      </ScrollArea>
    </Pane>
  );
};
