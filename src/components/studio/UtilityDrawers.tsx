import React, {useEffect} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faXmark} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {FirmwarePane} from 'src/components/panes/firmware';
import {ManualPane} from 'src/components/panes/manual';
import {StudioBtn} from './StudioStyles';
import type {UtilityDrawer} from './StudioTypes';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(5, 7, 10, 0.72);
  backdrop-filter: blur(4px);
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const ModalShell = styled.div`
  width: min(1020px, 100%);
  height: min(86dvh, 760px);
  background: #13161d;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
`;

const ModalHeader = styled.div`
  height: 46px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #f3f4f6;
`;

const ModalBody = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
`;

export const UtilityDrawers: React.FC<{
  active: UtilityDrawer;
  onClose: () => void;
}> = ({active, onClose}) => {
  const {t} = useTranslation();

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);

  if (!active) return null;

  return (
    <Backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <ModalShell role="dialog" aria-modal="true">
        <ModalHeader>
          <ModalTitle>
            {active === 'firmware'
              ? t('studio.firmware.title')
              : t('studio.manual.title')}
          </ModalTitle>
          <StudioBtn type="button" onClick={onClose}>
            <FontAwesomeIcon size="xs" icon={faXmark} />
            <span>{t('studio.firmware.close')}</span>
          </StudioBtn>
        </ModalHeader>
        <ModalBody>
          {active === 'firmware' ? <FirmwarePane /> : <ManualPane />}
        </ModalBody>
      </ModalShell>
    </Backdrop>
  );
};
