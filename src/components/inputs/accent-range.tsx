import React, {useState, useEffect, useRef} from 'react';
import styled from 'styled-components';
import {useAppSelector} from 'src/store/hooks';
import {getShowSliderValuesMode} from 'src/store/settingsSlice';
import {NumberInput} from 'src/components/panes/configure-panes/submenus/macros/keycode-sequence-components';

const Container = styled.span<{$mode?: number}>`
  display: inline-flex;
  align-items: center;
  line-height: initial;
  gap: 12px;
  width: ${(props) => {
    switch (props.$mode) {
      case 0:
        return '200px';
      case 1:
        return 'auto';
      case 2:
        return '280px';
      default:
        return '200px';
    }
  }};
`;

const SliderInput = styled.input.attrs({type: 'range'})<{
  $mode?: number;
  $progress?: number;
}>`
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  border-radius: 4px;
  outline: none;
  cursor: pointer;
  background: ${(props) => {
    const pct = Math.max(0, Math.min(100, props.$progress ?? 0));
    return `linear-gradient(90deg, var(--color_accent-text, var(--color_accent)) ${pct}%, var(--bg_control) ${pct}%)`;
  }};
  border: 1px solid var(--border_color_cell);
  width: ${(props) => {
    switch (props.$mode) {
      case 0:
        return '100%';
      case 1:
        return '200px';
      case 2:
        return '180px';
      default:
        return '100%';
    }
  }};
  flex: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 4px;
    background: var(--color_accent);
    border: 1px solid var(--border_color_icon);
    cursor: pointer;
    transition: transform 120ms var(--ease-out);
  }

  &::-webkit-slider-thumb:hover {
    transform: scale(1.06);
  }

  &::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    background: var(--color_accent);
    border: 1px solid var(--border_color_icon);
    cursor: pointer;
  }
`;

export const RangeValueDisplay = styled.span`
  text-align: right;
  font-size: 14px;
  font-weight: 500;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--color_label-highlighted);
  white-space: nowrap;
  min-width: 40px;
`;

const StyledNumberInput = styled(NumberInput)`
  width: 80px;
  flex: none;
`;

export const AccentRange: React.FC<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
    onChange: (x: number) => void;
  }
> = (props) => {
  const displayMode = useAppSelector(getShowSliderValuesMode);

  const numericMode =
    displayMode === 'Slider Only'
      ? 0
      : displayMode === 'Slider & Show Value'
        ? 1
        : displayMode === 'Slider & Input Field'
          ? 2
          : 0;

  const {
    defaultValue: _defaultValue,
    value: _value,
    type: _type,
    onChange,
    ...restProps
  } = props;

  const currentValue = Number(_value ?? _defaultValue ?? props.min ?? 0);
  const minVal = Number(props.min ?? 0);
  const maxVal = Number(props.max ?? 100);
  const progress =
    maxVal > minVal ? ((currentValue - minVal) / (maxVal - minVal)) * 100 : 0;

  const [draftValue, setDraftValue] = useState(String(currentValue));
  const isEditing = useRef(false);
  const cancelDraft = useRef(false);

  useEffect(() => {
    if (!isEditing.current) {
      setDraftValue(String(currentValue));
    }
  }, [currentValue]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(+e.target.value);
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraftValue(e.target.value);
  };

  const handleNumberInputBlur = () => {
    isEditing.current = false;
    if (cancelDraft.current) {
      cancelDraft.current = false;
      setDraftValue(String(currentValue));
      return;
    }

    const parsedValue = Number(draftValue);
    if (
      draftValue.trim() === '' ||
      !Number.isFinite(parsedValue) ||
      !Number.isInteger(parsedValue)
    ) {
      setDraftValue(String(currentValue));
      return;
    }
    if (parsedValue !== currentValue) {
      setDraftValue(String(currentValue));
      onChange(parsedValue);
    } else {
      setDraftValue(String(currentValue));
    }
  };

  const handleNumberInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      cancelDraft.current = true;
      e.currentTarget.blur();
    }
  };

  return (
    <Container $mode={numericMode}>
      {numericMode === 1 && (
        <RangeValueDisplay>{currentValue}</RangeValueDisplay>
      )}

      <SliderInput
        {...restProps}
        $mode={numericMode}
        $progress={progress}
        value={currentValue}
        onChange={handleSliderChange}
      />

      {numericMode === 2 && (
        <StyledNumberInput
          {...restProps}
          type="number"
          value={draftValue}
          onFocus={() => {
            isEditing.current = true;
          }}
          onChange={handleNumberInputChange}
          onBlur={handleNumberInputBlur}
          onKeyDown={handleNumberInputKeyDown}
        />
      )}
    </Container>
  );
};
