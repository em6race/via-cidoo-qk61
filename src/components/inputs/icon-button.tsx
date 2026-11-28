import styled from 'styled-components';

export const IconButton = styled.button`
  appearance: none;
  width: 36px;
  height: 36px;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 8px;
  line-height: initial;
  font-size: initial;
  color: ${(props) =>
    props.disabled
      ? 'var(--color_muted, var(--color_label))'
      : 'var(--color_label)'};
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out),
    border-color 140ms var(--ease-out);

  &:disabled {
    cursor: not-allowed;
    border-right: 1px solid var(--border_color_cell);
    background: var(--bg_menu);
    opacity: 0.45;
  }

  &:hover:not(:disabled) {
    color: var(--color_label-highlighted);
    border-right: 1px solid var(--border_color_cell);
    background-color: var(--bg_control);
  }

  svg {
    color: currentColor;
  }

  &:hover {
    & .tooltip {
      transform: scale(1) translateX(0px);
      opacity: 1;
    }
  }

  .tooltip {
    transform: translateX(-4px) scale(0.92);
    opacity: 0;
  }
`;

export const IconButtonUnfilledContainer = styled(IconButton)`
  cursor: pointer;
  background: transparent;
  border: 1px solid var(--border_color_cell);
  border-radius: 6px;
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--color_label);

  &:hover:not(:disabled) {
    border: 1px solid var(--border_color_icon);
    background-color: var(--bg_control);
    color: var(--color_label-highlighted);
  }
`;

export const IconButtonContainer = styled(IconButton)`
  cursor: pointer;
  background: var(--bg_control);
  border-right: 1px solid var(--border_color_cell);
`;

export const IconToggleContainer = styled(IconButton)<{$selected: boolean}>`
  cursor: pointer;
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_menu)'};
  color: ${(props) =>
    props.$selected ? 'var(--color_inside-accent)' : 'var(--color_muted)'};

  &:hover:not(:disabled) {
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
  }

  border-right: 1px solid var(--border_color_cell);
`;
