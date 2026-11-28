import styled from 'styled-components';

const TextInput = styled.input`
  background: var(--bg_control);
  border: 1px solid var(--border_color_cell);
  border-radius: 8px;
  color: var(--color_label-highlighted);
  font-size: 14px;
  margin-bottom: 24px;
  padding: 8px 12px;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:focus {
    border-color: var(--color_accent-text, var(--color_accent));
    outline: none;
  }

  &::placeholder {
    color: var(--color_muted, var(--color_label));
  }
`;

export default TextInput;
