import {useState} from 'react';
import {faAngleDown} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getHostKeyboardLayout,
  updateHostKeyboardLayout,
} from 'src/store/settingsSlice';
import {keymapExtras} from 'src/utils/keymap-extras';

const Container = styled.div`
  position: relative;
  font-size: 13px;
  font-weight: 500;
  flex: 0 0 auto;
`;

const LayoutTitle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  background: var(--bg_control);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color_label-highlighted);
  padding: 0 12px;
  border: 1px solid var(--border_color_icon);
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);
  white-space: nowrap;

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const LayoutList = styled.ul<{$show: boolean}>`
  padding: 4px;
  border: 1px solid var(--border_color_cell);
  width: 232px;
  border-radius: 10px;
  background-color: var(--bg_menu);
  box-shadow: var(--shadow-popover);
  margin: 0;
  top: calc(100% + 8px);
  right: 0;
  position: absolute;
  pointer-events: ${(props) => (props.$show ? 'all' : 'none')};
  transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out);
  z-index: 30;
  opacity: ${(props) => (props.$show ? 1 : 0)};
  overflow-y: auto;
  max-height: 360px;
  transform: ${(props) => (props.$show ? 'translateY(0)' : 'translateY(-4px)')};
`;

const LayoutButton = styled.button<{$selected?: boolean}>`
  display: flex;
  align-items: center;
  outline: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  padding: 0 12px;
  transition: background-color 120ms var(--ease-out),
    color 120ms var(--ease-out);

  &:hover {
    border: none;
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
  }
`;

const ClickCover = styled.div`
  position: fixed;
  z-index: 25;
  pointer-events: all;
  inset: 0;
`;

const layoutOptions = Object.entries(keymapExtras).map(([key, value]) => ({
  key,
  label: value.label,
}));

export const HostKeyboardLayoutBadge = () => {
  const dispatch = useAppDispatch();
  const hostKeyboardLayout = useAppSelector(getHostKeyboardLayout);
  const [showList, setShowList] = useState(false);

  const currentLabel =
    keymapExtras[hostKeyboardLayout]?.label ?? hostKeyboardLayout;

  return (
    <Container>
      <LayoutTitle type="button" onClick={() => setShowList(!showList)}>
        <span>{currentLabel}</span>

        <FontAwesomeIcon
          icon={faAngleDown}
          style={{
            transform: showList ? 'rotate(180deg)' : '',
            transition: 'transform 160ms var(--ease-out)',
          }}
        />
      </LayoutTitle>

      {showList && <ClickCover onClick={() => setShowList(false)} />}

      <LayoutList $show={showList}>
        {layoutOptions.map(({key, label}) => (
          <LayoutButton
            key={key}
            $selected={key === hostKeyboardLayout}
            onClick={() => {
              dispatch(updateHostKeyboardLayout(key));
              setShowList(false);
            }}
          >
            {label}
          </LayoutButton>
        ))}
      </LayoutList>
    </Container>
  );
};
