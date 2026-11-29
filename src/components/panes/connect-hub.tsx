import React, {useState} from 'react';
import styled, {keyframes} from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBookOpen,
  faCircleInfo,
  faMicrochip,
  faPlus,
  faSliders,
  faStethoscope,
} from '@fortawesome/free-solid-svg-icons';
import {Link} from 'wouter';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  activateOfflineStudio,
  requestConnectKeyboard,
} from 'src/store/devicesThunks';
import {getLoadProgress} from 'src/store/keymapSlice';
import {getSelectedDefinition} from 'src/store/definitionsSlice';

const pulseHeart = keyframes`
  0%, 100% {
    opacity: 0.72;
    filter: drop-shadow(0 0 6px rgba(255, 24, 118, 0.55));
  }
  50% {
    opacity: 1;
    filter: drop-shadow(0 0 13px rgba(255, 40, 130, 0.9));
  }
`;

const HubWrapper = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28px 20px 36px;
  box-sizing: border-box;
  overflow-y: auto;
  background: radial-gradient(
    circle at 50% 42%,
    var(--bg_outside-accent) 0%,
    transparent 70%
  );
`;

const ShowcaseStack = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 680px;
`;

const CaseFrame = styled.div`
  position: relative;
  width: min(560px, 92vw);
  padding: 18px 20px 26px;
  border-radius: 22px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--bg_control) 72%, rgba(255, 255, 255, 0.08)) 0%,
    color-mix(in srgb, var(--bg_menu) 85%, rgba(0, 0, 0, 0.25)) 100%
  );
  border: 1px solid color-mix(in srgb, var(--border_color_icon) 75%, rgba(255, 255, 255, 0.16));
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
`;

const UsbPortLip = styled.div`
  position: absolute;
  top: -5px;
  left: 34px;
  width: 28px;
  height: 5px;
  border-radius: 3px 3px 0 0;
  background: var(--border_color_icon);
`;

const PlateSurface = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 13px;
  background: color-mix(in srgb, var(--bg_outside-accent) 90%, transparent);
  border: 1px solid var(--border_color_cell);
`;

const KeyRow = styled.div`
  display: flex;
  gap: 5px;
  width: 100%;
`;

const KeyCap = styled.div<{$grow: number; $heart?: boolean; $logo?: boolean}>`
  flex: ${(props) => props.$grow} 0 0%;
  height: 30px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.03em;
  user-select: none;
  border: 1px solid
    ${(props) =>
      props.$heart
        ? 'rgba(255, 58, 138, 0.72)'
        : props.$logo
          ? 'rgba(175, 135, 255, 0.4)'
          : 'var(--border_color_cell)'};
  background: ${(props) =>
    props.$heart
      ? 'radial-gradient(circle at 50% 65%, rgba(255, 22, 108, 0.58) 0%, rgba(255, 16, 95, 0.16) 75%)'
      : props.$logo
        ? 'rgba(170, 125, 255, 0.14)'
        : 'color-mix(in srgb, var(--bg_control) 88%, transparent)'};
  color: ${(props) =>
    props.$heart
      ? '#ff8ab8'
      : 'color-mix(in srgb, var(--color_label) 65%, transparent)'};
  animation: ${(props) => (props.$heart ? pulseHeart : 'none')} 2.8s ease-in-out
    infinite;

  @media (max-width: 560px) {
    height: 22px;
    font-size: 7px;
  }
`;

const ConnectActionAnchor = styled.div`
  margin-top: -18px;
  z-index: 3;
`;

const ConnectPillButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 46px;
  padding: 0 26px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #121318;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.34);
  transition: transform 140ms ease, background-color 140ms ease,
    box-shadow 140ms ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    background: #1d1f28;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.42);
  }

  &:active:not(:disabled) {
    transform: scale(0.985);
  }

  &:disabled {
    opacity: 0.65;
    cursor: wait;
  }
`;

const Headline = styled.h1`
  margin: 22px 0 8px;
  font-size: 24px;
  font-weight: 600;
  color: var(--color_label-highlighted);
  text-align: center;
`;

const Subline = styled.p`
  margin: 0;
  max-width: 520px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--color_label);
  text-align: center;
`;

const HintBanner = styled.div`
  margin-top: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 10px;
  background: var(--bg_control);
  border: 1px solid var(--border_color_cell);
  font-size: 12px;
  color: var(--color_label);
  max-width: 520px;
`;

const SecondaryRow = styled.div`
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const SecondaryAction = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid var(--border_color_cell);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_outside-accent);
  }
`;

const SecondaryLinkPill = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid var(--border_color_cell);
  background: transparent;
  color: var(--color_label);
  font-size: 12px;
  font-weight: 500;
  opacity: 1;
  transition: border-color 140ms ease, color 140ms ease,
    background-color 140ms ease;

  &:hover {
    color: var(--color_label-highlighted);
    border-color: var(--border_color_icon);
    background: var(--bg_control);
  }
`;

const HEART_INDICES = new Set([5, 8, 18, 19, 21, 22, 32, 33, 34, 35, 46]);

const QK61_SILHOUETTE_ROWS: {label: string; u: number; idx: number}[][] = [
  [
    {label: 'ESC', u: 1, idx: 0},
    {label: '1', u: 1, idx: 1},
    {label: '2', u: 1, idx: 2},
    {label: '3', u: 1, idx: 3},
    {label: '4', u: 1, idx: 4},
    {label: '5', u: 1, idx: 5},
    {label: '6', u: 1, idx: 6},
    {label: '7', u: 1, idx: 7},
    {label: '8', u: 1, idx: 8},
    {label: '9', u: 1, idx: 9},
    {label: '0', u: 1, idx: 10},
    {label: '-', u: 1, idx: 11},
    {label: '=', u: 1, idx: 12},
    {label: 'BKSP', u: 2, idx: 13},
  ],
  [
    {label: 'TAB', u: 1.5, idx: 14},
    {label: 'Q', u: 1, idx: 15},
    {label: 'W', u: 1, idx: 16},
    {label: 'E', u: 1, idx: 17},
    {label: 'R', u: 1, idx: 18},
    {label: 'T', u: 1, idx: 19},
    {label: 'Y', u: 1, idx: 20},
    {label: 'U', u: 1, idx: 21},
    {label: 'I', u: 1, idx: 22},
    {label: 'O', u: 1, idx: 23},
    {label: 'P', u: 1, idx: 24},
    {label: '[', u: 1, idx: 25},
    {label: ']', u: 1, idx: 26},
    {label: '\\', u: 1.5, idx: 27},
  ],
  [
    {label: 'CAPS', u: 1.75, idx: 28},
    {label: 'A', u: 1, idx: 29},
    {label: 'S', u: 1, idx: 30},
    {label: 'D', u: 1, idx: 31},
    {label: 'F', u: 1, idx: 32},
    {label: 'G', u: 1, idx: 33},
    {label: 'H', u: 1, idx: 34},
    {label: 'J', u: 1, idx: 35},
    {label: 'K', u: 1, idx: 36},
    {label: 'L', u: 1, idx: 37},
    {label: ';', u: 1, idx: 38},
    {label: "'", u: 1, idx: 39},
    {label: 'ENTER', u: 2.25, idx: 40},
  ],
  [
    {label: 'SHIFT', u: 2.25, idx: 41},
    {label: 'Z', u: 1, idx: 42},
    {label: 'X', u: 1, idx: 43},
    {label: 'C', u: 1, idx: 44},
    {label: 'V', u: 1, idx: 45},
    {label: 'B', u: 1, idx: 46},
    {label: 'N', u: 1, idx: 47},
    {label: 'M', u: 1, idx: 48},
    {label: ',', u: 1, idx: 49},
    {label: '.', u: 1, idx: 50},
    {label: '/', u: 1, idx: 51},
    {label: 'SHIFT', u: 2.75, idx: 52},
  ],
  [
    {label: 'CTRL', u: 1.25, idx: 53},
    {label: 'WIN', u: 1.25, idx: 54},
    {label: 'ALT', u: 1.25, idx: 55},
    {label: '', u: 6.25, idx: 56},
    {label: 'ALT', u: 1, idx: 57},
    {label: 'APP', u: 1, idx: 58},
    {label: 'CTRL', u: 1, idx: 59},
    {label: 'FN', u: 2, idx: 60},
  ],
];

export const DeviceConnectHub: React.FC = () => {
  const dispatch = useAppDispatch();
  const loadProgress = useAppSelector(getLoadProgress);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const [connecting, setConnecting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isLoadingConnectedDevice = Boolean(selectedDefinition && loadProgress !== 1);

  const handleConnectClick = async () => {
    setConnecting(true);
    setNotice(null);
    try {
      const count = await dispatch(requestConnectKeyboard());
      if (count === 0) {
        setNotice(
          'Клавіатуру не обрано або вона в режимі Bluetooth. Перемкніть на USB (центр) чи 2.4G (праворуч) і оберіть «CIDOO QK61» у вікні браузера.',
        );
      }
    } finally {
      setConnecting(false);
    }
  };

  return (
    <HubWrapper>
      <ShowcaseStack>
        <CaseFrame aria-hidden="true">
          <UsbPortLip />
          <PlateSurface>
            {QK61_SILHOUETTE_ROWS.map((row, rowIndex) => (
              <KeyRow key={rowIndex}>
                {row.map((key) => (
                  <KeyCap
                    key={key.idx}
                    $grow={key.u}
                    $heart={HEART_INDICES.has(key.idx)}
                    $logo={key.idx === 0}
                  >
                    {key.label}
                  </KeyCap>
                ))}
              </KeyRow>
            ))}
          </PlateSurface>
        </CaseFrame>

        <ConnectActionAnchor>
          <ConnectPillButton
            type="button"
            disabled={connecting || isLoadingConnectedDevice}
            onClick={handleConnectClick}
          >
            <FontAwesomeIcon size="sm" icon={faPlus} />
            <span>
              {isLoadingConnectedDevice
                ? 'Зчитування клавіатури...'
                : connecting
                  ? 'Очікування вибору HID...'
                  : 'Прив’язати клавіатуру'}
            </span>
          </ConnectPillButton>
        </ConnectActionAnchor>

        <Headline>
          {isLoadingConnectedDevice
            ? 'Завантаження профілю CIDOO QK61 V2'
            : 'Підключіть клавіатуру'}
        </Headline>
        <Subline>
          Драйвер WebHID не розпізнає Bluetooth-з’єднання. Використовуйте кабель
          USB-C або 2.4G-ресивер.
        </Subline>

        {notice && (
          <HintBanner>
            <FontAwesomeIcon
              icon={faCircleInfo}
              style={{color: 'var(--color_accent)', flexShrink: 0}}
            />
            <span>{notice}</span>
          </HintBanner>
        )}

        <SecondaryRow>
          <SecondaryAction
            type="button"
            onClick={() => dispatch(activateOfflineStudio())}
          >
            <FontAwesomeIcon size="xs" icon={faSliders} />
            <span>Offline Studio (без кабелю)</span>
          </SecondaryAction>
          <SecondaryLinkPill to="/firmware">
            <FontAwesomeIcon size="xs" icon={faMicrochip} />
            <span>Прошивка v2</span>
          </SecondaryLinkPill>
          <SecondaryLinkPill to="/manual">
            <FontAwesomeIcon size="xs" icon={faBookOpen} />
            <span>Мануал</span>
          </SecondaryLinkPill>
          <SecondaryLinkPill to="/test">
            <FontAwesomeIcon size="xs" icon={faStethoscope} />
            <span>Тест клавіш</span>
          </SecondaryLinkPill>
        </SecondaryRow>
      </ShowcaseStack>
    </HubWrapper>
  );
};
