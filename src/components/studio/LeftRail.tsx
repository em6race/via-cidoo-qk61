import React from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBookmark,
  faBolt,
  faKeyboard,
  faLightbulb,
  faVial,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import type {StudioMode} from './StudioTypes';

const Rail = styled.nav`
  width: 196px;
  flex-shrink: 0;
  height: 100%;
  background: #13161d;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  @media (max-width: 1080px) {
    width: 60px;
    padding: 12px 8px;
  }
`;

const NavButton = styled.button<{$active: boolean}>`
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid
    ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.45)' : 'transparent')};
  background: ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.14)' : 'transparent')};
  color: ${(p) => (p.$active ? '#f3f4f6' : '#9ca3af')};
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: ${(p) => (p.$active ? 600 : 500)};
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
  transition: background-color 130ms ease, color 130ms ease,
    border-color 130ms ease;

  &:hover {
    background: ${(p) =>
      p.$active ? 'rgba(59, 130, 246, 0.16)' : 'rgba(255, 255, 255, 0.04)'};
    color: #f3f4f6;
  }

  svg {
    width: 15px;
    flex-shrink: 0;
    color: ${(p) => (p.$active ? '#60a5fa' : '#9ca3af')};
  }

  @media (max-width: 1080px) {
    justify-content: center;
    padding: 0;
    span {
      display: none;
    }
  }
`;

const NAV_ITEMS: {id: StudioMode; icon: any; labelKey: string}[] = [
  {id: 'remap', icon: faKeyboard, labelKey: 'studio.nav.remap'},
  {id: 'rgb', icon: faLightbulb, labelKey: 'studio.nav.rgb'},
  {id: 'macros', icon: faBolt, labelKey: 'studio.nav.macros'},
  {id: 'profiles', icon: faBookmark, labelKey: 'studio.nav.profiles'},
  {id: 'tester', icon: faVial, labelKey: 'studio.nav.tester'},
];

export const LeftRail: React.FC<{
  mode: StudioMode;
  onChangeMode: (mode: StudioMode) => void;
}> = ({mode, onChangeMode}) => {
  const {t} = useTranslation();
  return (
    <Rail aria-label="Workspace modes">
      {NAV_ITEMS.map((item) => (
        <NavButton
          key={item.id}
          type="button"
          $active={mode === item.id}
          title={t(item.labelKey)}
          onClick={() => onChangeMode(item.id)}
        >
          <FontAwesomeIcon icon={item.icon} />
          <span>{t(item.labelKey)}</span>
        </NavButton>
      ))}
    </Rail>
  );
};
