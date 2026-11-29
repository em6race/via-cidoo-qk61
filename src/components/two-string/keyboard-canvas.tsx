import React, {useMemo} from 'react';
import {shallowEqual} from 'react-redux';
import {
  calculateKeyboardFrameDimensions,
  CSSVarObject,
} from 'src/utils/keyboard-rendering';
import styled from 'styled-components';
import {
  DisplayMode,
  KeyboardCanvasProps,
  KeyboardCanvasContentProps,
} from 'src/types/keyboard-rendering';
import {Case} from './case';
import {KeyGroup} from './key-group';
export const KeyboardCanvas: React.FC<KeyboardCanvasProps<React.MouseEvent>> = (
  props,
) => {
  const {containerDimensions, shouldHide, ...otherProps} = props;
  const {width, height} = useMemo(
    () => calculateKeyboardFrameDimensions(otherProps.keys),
    [otherProps.keys],
  );
  const containerHeight = containerDimensions?.height || 0;
  const containerWidth = containerDimensions?.width || 0;
  const pureWidth =
    (CSSVarObject.keyWidth + CSSVarObject.keyXSpacing) * width -
    CSSVarObject.keyXSpacing +
    CSSVarObject.insideBorder * 3;
  const pureHeight =
    (CSSVarObject.keyHeight + CSSVarObject.keyYSpacing) * height -
    CSSVarObject.keyYSpacing +
    CSSVarObject.insideBorder * 3;
  const computedRatio =
    containerWidth > 0 && containerHeight > 0
      ? Math.min(
          1.75,
          (containerWidth - 28) / pureWidth,
          (containerHeight - 28) / pureHeight,
        )
      : 1;
  const ratio = computedRatio > 0 ? computedRatio : 1;

  return (
    <div
      style={{
        transform: `scale(${ratio}, ${ratio})`,
        transformOrigin: 'center center',
        opacity: shouldHide ? 0 : 1,
        position: 'relative',
        width: pureWidth,
        height: pureHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: shouldHide ? 'none' : 'all',
      }}
    >
      <KeyboardCanvasContent {...otherProps} width={width} height={height} />
    </div>
  );
};
const KeyboardGroup = styled.div`
  position: relative;
`;

const KeyboardCanvasContent: React.FC<
  KeyboardCanvasContentProps<React.MouseEvent>
> = React.memo((props) => {
  const {
    matrixKeycodes,
    keys,
    definition,
    pressedKeys,
    mode,
    selectable,
    width,
    height,
  } = props;

  return (
    <KeyboardGroup>
      <Case
        width={width}
        height={height}
        showRgbPreview={
          mode === DisplayMode.Configure ||
          mode === DisplayMode.ConfigureColors
        }
      />
      <KeyGroup
        {...props}
        keys={keys}
        mode={mode}
        matrixKeycodes={matrixKeycodes}
        selectable={selectable}
        definition={definition}
        pressedKeys={pressedKeys}
      />
    </KeyboardGroup>
  );
}, shallowEqual);
