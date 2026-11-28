import React, {useMemo} from 'react';
import styled from 'styled-components';
import {Link, useLocation} from 'wouter';
import PANES from '../../utils/pane-config';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getRenderMode,
  getShowConsoleTab,
  getShowDesignTab,
  getThemeMode,
  toggleThemeMode,
  updateRenderMode,
} from 'src/store/settingsSlice';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCube, faMoon, faSquare, faSun} from '@fortawesome/free-solid-svg-icons';
import {ErrorLink, ErrorsPaneConfig} from '../panes/errors';
import {ExternalLinks} from './external-links';
import {useTranslation} from 'react-i18next';
import {LanguageSelect} from './language-select';
import {VIALogo} from '../icons/via';
import {webGLIsAvailable} from 'src/utils/test-webgl';

const {DEBUG_PROD, MODE, DEV} = import.meta.env;
const showDebugPane = MODE === 'development' || DEBUG_PROD === 'true' || DEV;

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

  @media (max-width: 1120px) {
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
  const showDesignTab = useAppSelector(getShowDesignTab);
  const showConsoleTab = useAppSelector(getShowConsoleTab);
  const themeMode = useAppSelector(getThemeMode);
  const renderMode = useAppSelector(getRenderMode);

  const [location] = useLocation();

  const Panes = useMemo(() => {
    return PANES.filter((pane) => pane.key !== ErrorsPaneConfig.key).map(
      (pane) => {
        if (pane.key === 'design' && !showDesignTab) return null;
        if (pane.key === 'console' && !showConsoleTab) return null;
        if (pane.key === 'debug' && !showDebugPane) return null;
        return (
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
        );
      },
    );
  }, [location, showConsoleTab, showDesignTab, t]);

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
        <ExternalLinks />
      </RightGroup>
    </GlobalContainer>
  );
};
