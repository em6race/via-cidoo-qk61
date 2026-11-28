import styled from 'styled-components';
import {useLocation} from 'wouter';
import {faArrowsUpDown} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {getLoadProgress} from 'src/store/keymapSlice';
import {getStageHeight, updateStageHeight} from 'src/store/settingsSlice';
import {LayerControl} from './layer-control';
import {HostKeyboardLayoutBadge} from './host-keyboard-layout-badge';
import {Badge} from './badge';

const Bar = styled.div`
  width: 100%;
  min-height: 48px;
  padding: 8px 20px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  background: var(--bg_menu);
  border-bottom: 1px solid var(--border_color_cell);
  flex-shrink: 0;
  z-index: 15;

  @media (max-width: 760px) {
    padding: 8px 12px;
  }
`;

const RightControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const StagePresetButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid var(--border_color_icon);
  border-bottom-width: 2px;
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }

  &:active {
    transform: scale(0.98);
  }
`;

export const ConfigureStageBar = () => {
  const [location] = useLocation();
  const dispatch = useAppDispatch();
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const loadProgress = useAppSelector(getLoadProgress);
  const stageHeight = useAppSelector(getStageHeight);

  if (location !== '/' || !selectedDefinition || loadProgress !== 1) {
    return null;
  }

  const presetLabel =
    stageHeight === null
      ? 'Auto'
      : stageHeight <= 250
        ? 'Compact'
        : `${stageHeight}px`;

  const cyclePreset = () => {
    if (stageHeight === null) {
      dispatch(updateStageHeight(240));
    } else if (stageHeight <= 250) {
      dispatch(updateStageHeight(380));
    } else {
      dispatch(updateStageHeight(null));
    }
  };

  return (
    <Bar>
      <LayerControl />
      <RightControls>
        <StagePresetButton
          type="button"
          onClick={cyclePreset}
          title="Cycle keyboard stage height (Auto / Compact / Tall)"
          aria-label="Cycle keyboard stage height"
        >
          <FontAwesomeIcon size="xs" icon={faArrowsUpDown} />
          <span>{presetLabel}</span>
        </StagePresetButton>
        <HostKeyboardLayoutBadge />
        <Badge />
      </RightControls>
    </Bar>
  );
};
