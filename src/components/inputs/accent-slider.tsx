import React, {useRef} from 'react';
import styled from 'styled-components';

export const HiddenInput = styled.input`
  opacity: 0;
  width: 0;
  height: 0;
`;

const Switch = styled.label`
  position: relative;
  display: inline-block;
  width: 48px;
  height: 28px;
  flex-shrink: 0;
`;

const Slider = styled.span<{$ischecked?: boolean}>`
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: ${(props) =>
    props.$ischecked ? 'var(--color_accent)' : 'var(--bg_control)'};
  border: 1px solid
    ${(props) =>
      props.$ischecked ? 'var(--color_accent)' : 'var(--border_color_icon)'};
  border-radius: 6px;
  transition: background-color 150ms var(--ease-out),
    border-color 150ms var(--ease-out);

  &:before {
    position: absolute;
    content: '';
    height: 20px;
    width: 20px;
    left: 3px;
    bottom: 3px;
    border-radius: 4px;
    background-color: ${(props) =>
      !props.$ischecked
        ? 'var(--color_label)'
        : 'var(--color_inside-accent)'};
    transition: transform 150ms var(--ease-out),
      background-color 150ms var(--ease-out);
    ${(props) => (props.$ischecked ? 'transform: translateX(20px);' : '')}
  }
`;

type Props = {
  isChecked: boolean;
  onChange: (val: boolean) => void;
};

export function AccentSlider(props: Props) {
  const {isChecked, onChange} = props;

  const [isHiddenChecked, setIsHiddenChecked] = React.useState(isChecked);
  const ref = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setIsHiddenChecked(isChecked);
  }, [isChecked]);

  const hiddenOnChange = () => {
    const newIsChecked = !isChecked;
    setIsHiddenChecked(newIsChecked);
    onChange(newIsChecked);
    if (ref.current) {
      ref.current.blur();
    }
  };

  return (
    <Switch>
      <HiddenInput
        ref={ref}
        type="checkbox"
        checked={isHiddenChecked}
        onChange={hiddenOnChange}
      />
      <Slider $ischecked={isHiddenChecked} />
    </Switch>
  );
}
