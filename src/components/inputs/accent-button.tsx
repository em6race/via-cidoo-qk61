import styled from 'styled-components';

type AccentButtonProps = {
  disabled?: boolean;
  onClick?: (...a: any[]) => void;
};

const AccentButtonBase = styled.button<AccentButtonProps>`
  height: 36px;
  padding: 0 16px;
  min-width: 88px;
  text-align: center;
  outline: none;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out),
    color 140ms var(--ease-out),
    opacity 140ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:active {
    transform: scale(0.98);
  }
`;

export const AccentButton = styled(AccentButtonBase)`
  background-color: ${(props) =>
    props.disabled ? 'transparent' : 'var(--bg_control)'};
  color: ${(props) =>
    props.disabled
      ? 'var(--color_muted, var(--color_label))'
      : 'var(--color_label-highlighted)'};
  border-color: ${(props) =>
    props.disabled ? 'var(--border_color_cell)' : 'var(--border_color_icon)'};
  opacity: ${(props) => (props.disabled ? 0.55 : 1)};

  &:hover {
    background-color: var(--bg_outside-accent);
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

export const AccentButtonLarge = styled(AccentButtonBase)`
  font-size: 14px;
  font-weight: 500;
  height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  background-color: ${(props) =>
    props.disabled ? 'transparent' : 'var(--color_accent)'};
  color: ${(props) =>
    props.disabled
      ? 'var(--color_muted, var(--color_label))'
      : 'var(--color_inside-accent)'};
  border-color: ${(props) =>
    props.disabled ? 'var(--border_color_cell)' : 'var(--color_accent)'};
  box-shadow: ${(props) =>
    props.disabled ? 'none' : 'inset 0 1px 0 rgba(255, 255, 255, 0.12)'};

  &:hover {
    opacity: 0.92;
  }
`;

export const PrimaryAccentButton = styled(AccentButtonBase)`
  color: ${(props) =>
    props.disabled
      ? 'var(--color_muted, var(--color_label))'
      : 'var(--color_inside-accent)'};
  border-color: ${(props) =>
    props.disabled ? 'var(--border_color_cell)' : 'var(--color_accent)'};
  background-color: ${(props) =>
    props.disabled ? 'transparent' : 'var(--color_accent)'};

  &:hover {
    opacity: 0.92;
  }
`;
