import React, {useEffect, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBatteryThreeQuarters,
  faBookOpen,
  faCheck,
  faMicrochip,
  faPlug,
  faTriangleExclamation,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getConnectedRealDevices,
  getIsOfflineDeviceSelected,
} from 'src/store/devicesSlice';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {
  requestConnectKeyboard,
  syncOfflineDraftToUsbDevice,
} from 'src/store/devicesThunks';
import {
  fetchStudioTelemetry,
  getSelectedStudioTelemetry,
} from 'src/store/menusSlice';
import {getAppErrors} from 'src/store/errorsSlice';
import {MonoPill, PrimaryBtn, StudioBtn} from './StudioStyles';
import type {UtilityDrawer} from './StudioTypes';

const Bar = styled.header`
  height: 48px;
  width: 100%;
  padding: 0 16px;
  background: #13161d;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
`;

const Cluster = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`;

const BrandTitle = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #f3f4f6;
  letter-spacing: 0;
  white-space: nowrap;
`;

const BrandDot = styled.span<{$connected: boolean}>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => (p.$connected ? '#10b981' : '#6b7280')};
`;

const TelemetryChip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  padding: 0 12px;
  border-radius: 8px;
  background: #0b0d10;
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: #d1d5db;
  white-space: nowrap;
`;

const LangSwitch = styled.div`
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 7px;
  background: #0b0d10;
  border: 1px solid rgba(255, 255, 255, 0.08);
`;

const LangBtn = styled.button<{$active: boolean}>`
  height: 24px;
  padding: 0 8px;
  border-radius: 5px;
  border: none;
  background: ${(p) => (p.$active ? '#2563eb' : 'transparent')};
  color: ${(p) => (p.$active ? '#ffffff' : '#9ca3af')};
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;

  &:hover {
    color: #ffffff;
  }
`;

export const TopBar: React.FC<{
  activeUtility: UtilityDrawer;
  onToggleUtility: (next: UtilityDrawer) => void;
}> = ({activeUtility, onToggleUtility}) => {
  const {t, i18n} = useTranslation();
  const dispatch = useAppDispatch();
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const definition = useAppSelector(getSelectedDefinition);
  const realDevices = useAppSelector(getConnectedRealDevices);
  const telemetry = useAppSelector(getSelectedStudioTelemetry);
  const errors = useAppSelector(getAppErrors);
  const [syncDone, setSyncDone] = useState(false);

  const hasHIDSupport = 'hid' in navigator;
  const currentLang = i18n.language?.startsWith('uk') ? 'uk' : 'en';
  const connected = !isOffline && Boolean(definition);

  useEffect(() => {
    if (!connected) return;
    dispatch(fetchStudioTelemetry());
    const id = window.setInterval(() => dispatch(fetchStudioTelemetry()), 12000);
    return () => window.clearInterval(id);
  }, [connected, dispatch]);

  const handleSyncDraft = async () => {
    setSyncDone(false);
    const ok = await dispatch(syncOfflineDraftToUsbDevice());
    if (ok) {
      setSyncDone(true);
      window.setTimeout(() => setSyncDone(false), 2200);
    }
  };

  const workModeLabel = telemetry?.supported
    ? telemetry.workMode === 1
      ? t('studio.header.wireless24g')
      : telemetry.workMode === 0
        ? `BT ${telemetry.bleChannel}`
        : t('studio.header.usbConnected')
    : t('studio.header.usbConnected');

  const batteryLabel = telemetry?.supported
    ? telemetry.chargingState === 1
      ? `${telemetry.batteryPct}% · ${t('studio.header.batteryCharging')}`
      : telemetry.chargingState === 2
        ? `100% · ${t('studio.header.batteryFull')}`
        : `${telemetry.batteryPct}%`
    : null;

  return (
    <Bar>
      <Cluster>
        <BrandTitle>
          <BrandDot $connected={connected} />
          <span>{t('studio.brand')}</span>
        </BrandTitle>

        {connected ? (
          <TelemetryChip>
            <span>{workModeLabel}</span>
            {batteryLabel && (
              <MonoPill>
                <FontAwesomeIcon size="xs" icon={faBatteryThreeQuarters} />
                {batteryLabel}
              </MonoPill>
            )}
            {telemetry?.supported && (
              <span style={{color: '#9ca3af'}}>
                {telemetry.macMode
                  ? t('studio.header.osMac')
                  : t('studio.header.osWin')}
              </span>
            )}
          </TelemetryChip>
        ) : (
          <TelemetryChip style={{color: '#9ca3af'}}>
            {t('studio.header.offlineBadge')}
          </TelemetryChip>
        )}

        {hasHIDSupport && (!connected || realDevices.length === 0) && (
          <PrimaryBtn
            type="button"
            onClick={() => dispatch(requestConnectKeyboard())}
          >
            <FontAwesomeIcon size="xs" icon={faPlug} />
            <span>{t('studio.header.connect')}</span>
          </PrimaryBtn>
        )}

        {connected && realDevices.length > 0 && (
          <StudioBtn
            type="button"
            $active={syncDone}
            onClick={handleSyncDraft}
            title={t('studio.header.syncDraft')}
          >
            <FontAwesomeIcon size="xs" icon={syncDone ? faCheck : faUpload} />
            <span>
              {syncDone
                ? t('studio.header.synced')
                : t('studio.header.syncDraft')}
            </span>
          </StudioBtn>
        )}
      </Cluster>

      <Cluster>
        {errors.length > 0 && (
          <MonoPill
            style={{
              background: 'rgba(239, 68, 68, 0.14)',
              borderColor: 'rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
            }}
            title={errors[errors.length - 1]?.message}
          >
            <FontAwesomeIcon size="xs" icon={faTriangleExclamation} />
            {errors.length}
          </MonoPill>
        )}

        <StudioBtn
          type="button"
          $active={activeUtility === 'manual'}
          onClick={() =>
            onToggleUtility(activeUtility === 'manual' ? null : 'manual')
          }
        >
          <FontAwesomeIcon size="xs" icon={faBookOpen} />
          <span>{t('studio.header.manual')}</span>
        </StudioBtn>

        <StudioBtn
          type="button"
          $active={activeUtility === 'firmware'}
          onClick={() =>
            onToggleUtility(activeUtility === 'firmware' ? null : 'firmware')
          }
        >
          <FontAwesomeIcon size="xs" icon={faMicrochip} />
          <span>{t('studio.header.firmware')}</span>
        </StudioBtn>

        <LangSwitch role="group" aria-label="Language">
          <LangBtn
            type="button"
            $active={currentLang === 'uk'}
            onClick={() => i18n.changeLanguage('uk')}
          >
            UA
          </LangBtn>
          <LangBtn
            type="button"
            $active={currentLang === 'en'}
            onClick={() => i18n.changeLanguage('en')}
          >
            EN
          </LangBtn>
        </LangSwitch>
      </Cluster>
    </Bar>
  );
};
