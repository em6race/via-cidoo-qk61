import React, {useEffect, useMemo, useState} from 'react';
import styled from 'styled-components';
import {Link, useLocation} from 'wouter';
import PANES from '../../utils/pane-config';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getRenderMode,
  getThemeMode,
  toggleThemeMode,
  updateRenderMode,
} from 'src/store/settingsSlice';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBatteryThreeQuarters,
  faBolt,
  faCube,
  faMoon,
  faPlus,
  faRightFromBracket,
  faSquare,
  faSun,
} from '@fortawesome/free-solid-svg-icons';
import {
  fetchStudioTelemetry,
  getSelectedStudioTelemetry,
  setStudioHardwareOption,
} from 'src/store/menusSlice';
import {getIsOfflineDeviceSelected} from 'src/store/devicesSlice';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {requestConnectKeyboard} from 'src/store/devicesThunks';
import {ErrorLink, ErrorsPaneConfig} from '../panes/errors';
import {useTranslation} from 'react-i18next';
import {LanguageSelect} from './language-select';
import {VIALogo} from '../icons/via';
import {webGLIsAvailable} from 'src/utils/test-webgl';

const GlobalContainer = styled.header`
  width: 100%;
  height: 56px;
  padding: 0 20px;
  box-sizing: border-box;
  border-bottom: 1px solid var(--border_color_cell);
  background: var(--bg_menu);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
  z-index: 20;

  @media (max-width: 760px) {
    padding: 0 12px;
    gap: 8px;
  }
`;

const LeftGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;

const BrandLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 8px;
  border-radius: 8px;
  color: var(--color_label-highlighted);
  opacity: 1;
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 0;
  transition: background-color 140ms var(--ease-out);

  &:hover {
    background: var(--bg_control);
  }

  @media (max-width: 760px) {
    span {
      display: none;
    }
  }
`;

const BrandModel = styled.span`
  color: var(--color_accent-text, var(--color_accent));
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
`;

const NavTabs = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const NavTab = styled.span<{$selected?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  white-space: nowrap;
  cursor: pointer;
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label)'};
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  transition: background-color 120ms var(--ease-out),
    color 120ms var(--ease-out);

  svg {
    width: 14px;
    height: 14px;
    opacity: ${(props) => (props.$selected ? 1 : 0.85)};
  }

  &:hover {
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  }

  @media (max-width: 1080px) {
    padding: 0 8px;
    font-size: 12px;
  }

  @media (max-width: 960px) {
    padding: 0 9px;
    span {
      display: none;
    }
  }
`;

const RightGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const UtilityButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  min-width: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--border_color_cell);
  background: transparent;
  color: var(--color_label);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out),
    color 140ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    color: var(--color_label-highlighted);
    background: var(--bg_control);
    border-color: var(--border_color_icon);
  }

  &:active {
    transform: scale(0.98);
  }
`;

export const UnconnectedGlobalMenu = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(getThemeMode);
  const renderMode = useAppSelector(getRenderMode);
  const studioTelemetry = useAppSelector(getSelectedStudioTelemetry);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const [serverProtected, setServerProtected] = useState(false);
  const [snapTapBusy, setSnapTapBusy] = useState(false);

  const [location] = useLocation();

  useEffect(() => {
    if (isOffline || !studioTelemetry?.supported) {
      return;
    }
    const refreshTelemetry = () => {
      if (document.visibilityState === 'visible') {
        dispatch(fetchStudioTelemetry());
      }
    };
    window.addEventListener('focus', refreshTelemetry);
    document.addEventListener('visibilitychange', refreshTelemetry);
    return () => {
      window.removeEventListener('focus', refreshTelemetry);
      document.removeEventListener('visibilitychange', refreshTelemetry);
    };
  }, [dispatch, isOffline, studioTelemetry?.supported]);

  useEffect(() => {
    let active = true;
    fetch('/auth/status', {credentials: 'same-origin'})
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.protected === true) {
          setServerProtected(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/auth/logout', {method: 'POST', credentials: 'same-origin'});
    } finally {
      window.location.reload();
    }
  };

  const Panes = useMemo(() => {
    return PANES.filter((pane) => pane.key !== ErrorsPaneConfig.key).map(
      (pane) => (
        <Link key={pane.key} to={pane.path} style={{opacity: 1}}>
          <NavTab
            $selected={pane.path === location}
            title={t(pane.title)}
            aria-label={t(pane.title)}
          >
            <FontAwesomeIcon size="sm" icon={pane.icon} />
            <span>{t(pane.title)}</span>
          </NavTab>
        </Link>
      ),
    );
  }, [location, t]);

  return (
    <GlobalContainer>
      <LeftGroup>
        <BrandLink to="/" aria-label="CIDOO QK61 V2 Home">
          <VIALogo
            height="18px"
            fill="var(--color_accent-text, var(--color_accent))"
          />
          <span>
            CIDOO <BrandModel>QK61 V2</BrandModel>
          </span>
        </BrandLink>
        <ErrorLink />
      </LeftGroup>

      <NavTabs aria-label="Primary navigation">{Panes}</NavTabs>

      <RightGroup>
        {(isOffline || !selectedDefinition) && (
          <UtilityButton
            type="button"
            onClick={() => dispatch(requestConnectKeyboard())}
            title="Прив’язати CIDOO QK61 V2 через WebHID (USB або 2.4G)"
            aria-label="Прив’язати клавіатуру по USB"
          >
            <FontAwesomeIcon
              size="xs"
              icon={faPlus}
              style={{color: 'var(--color_accent-text, var(--color_accent))'}}
            />
            <span>Прив’язати</span>
          </UtilityButton>
        )}
        {!isOffline && studioTelemetry?.supported && studioTelemetry.snapTapSupported && (
          <UtilityButton
            type="button"
            disabled={snapTapBusy}
            onClick={async () => {
              setSnapTapBusy(true);
              try {
                await dispatch(
                  setStudioHardwareOption({
                    snapTapEnabled: !studioTelemetry.snapTapEnabled,
                  }),
                );
              } finally {
                setSnapTapBusy(false);
              }
            }}
            style={
              studioTelemetry.snapTapEnabled
                ? {
                    borderColor: `rgb(${studioTelemetry.snapTapColor.join(',')})`,
                    background: `rgba(${studioTelemetry.snapTapColor.join(',')}, 0.14)`,
                    color: 'var(--color_label-highlighted)',
                  }
                : undefined
            }
            title={
              studioTelemetry.snapTapEnabled
                ? 'FACEIT Snap Tap активний (натисніть для перемикання у Premier/Звичайний режим · або FN + P)'
                : 'Premier / Звичайний режим (Snap Tap вимкнено · натисніть для увімкнення FACEIT режиму або FN + P)'
            }
            aria-label="Toggle FACEIT Snap Tap mode"
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: studioTelemetry.snapTapEnabled
                  ? `rgb(${studioTelemetry.snapTapColor.join(',')})`
                  : '#64748b',
                boxShadow: studioTelemetry.snapTapEnabled
                  ? `0 0 8px rgba(${studioTelemetry.snapTapColor.join(',')}, 0.75)`
                  : 'none',
              }}
            />
            <span>
              {studioTelemetry.snapTapEnabled ? 'FACEIT · SNAP' : 'Premier'}
            </span>
          </UtilityButton>
        )}
        {!isOffline && studioTelemetry?.supported && (
          <Link to="/firmware" style={{opacity: 1}}>
            <UtilityButton
              type="button"
              title={`QK61 V2 Hardware Telemetry · Battery ${studioTelemetry.batteryPct}% · ${studioTelemetry.macMode ? 'MAC' : 'WIN'} · ${studioTelemetry.nkro ? 'NKRO' : '6KRO'}`}
              aria-label="QK61 V2 hardware telemetry"
            >
              <FontAwesomeIcon
                size="sm"
                icon={
                  studioTelemetry.chargingState > 0
                    ? faBolt
                    : faBatteryThreeQuarters
                }
                style={{
                  color:
                    studioTelemetry.chargingState > 0
                      ? '#34d399'
                      : studioTelemetry.batteryPct <= 20
                        ? '#f87171'
                        : 'var(--color_accent-text, var(--color_accent))',
                }}
              />
              <span>{studioTelemetry.batteryPct}%</span>
              <span style={{opacity: 0.72}}>
                {studioTelemetry.macMode ? 'MAC' : 'WIN'}
              </span>
            </UtilityButton>
          </Link>
        )}
        {webGLIsAvailable && (
          <UtilityButton
            type="button"
            onClick={() =>
              dispatch(updateRenderMode(renderMode === '2D' ? '3D' : '2D'))
            }
            title={t('Render Mode')}
            aria-label={`Switch to ${renderMode === '2D' ? '3D' : '2D'} view`}
          >
            <FontAwesomeIcon
              size="sm"
              icon={renderMode === '3D' ? faCube : faSquare}
            />
            <span>{renderMode}</span>
          </UtilityButton>
        )}
        <UtilityButton
          type="button"
          onClick={() => dispatch(toggleThemeMode())}
          title={t('Light Mode')}
          aria-label={
            themeMode === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
          style={{padding: 0}}
        >
          <FontAwesomeIcon
            size="sm"
            icon={themeMode === 'light' ? faMoon : faSun}
          />
        </UtilityButton>
        <LanguageSelect />
        {serverProtected && (
          <UtilityButton
            type="button"
            onClick={handleLogout}
            title="Вийти (блокувати доступ до приватного хабу)"
            aria-label="Вийти з приватного сайту"
            style={{padding: 0}}
          >
            <FontAwesomeIcon size="sm" icon={faRightFromBracket} />
          </UtilityButton>
        )}
      </RightGroup>
    </GlobalContainer>
  );
};
