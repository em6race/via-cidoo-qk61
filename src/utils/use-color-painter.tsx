import {ThreeEvent} from '@react-three/fiber';
import {VIAKey} from '@the-via/reader';
import {useCallback} from 'react';
import {getSelectedKeyboardAPI} from 'src/store/devicesSlice';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getPerKeyBrushColor,
  getPerKeyStreamActive,
  getSelectedCustomRgbSupport,
} from 'src/store/menusSlice';
import {getPerKeyPattern, setPerKeySingleKey} from 'src/store/settingsSlice';

export const useColorPainter = (keys: VIAKey[]) => {
  const dispatch = useAppDispatch();
  const api = useAppSelector(getSelectedKeyboardAPI);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const brushColor = useAppSelector(getPerKeyBrushColor);
  const streamActive = useAppSelector(getPerKeyStreamActive);
  const customSupport = useAppSelector(getSelectedCustomRgbSupport);

  const onKeycapPointerHandler = useCallback(
    (evt: ThreeEvent<MouseEvent> | React.MouseEvent, idx: number) => {
      const buttons =
        'nativeEvent' in evt && evt.nativeEvent
          ? evt.nativeEvent.buttons
          : evt.buttons;
      if (buttons !== 1) return;
      if (idx < 0 || idx >= keys.length) return;

      dispatch(setPerKeySingleKey({index: idx, color: brushColor}));

      if (api && streamActive && customSupport?.supported) {
        const nextPattern = perKeyPattern.map((c, i) =>
          i === idx ? brushColor : c,
        );
        void api.streamPerKeyRgb(nextPattern);
      }
    },
    [
      api,
      brushColor,
      customSupport?.supported,
      dispatch,
      keys.length,
      perKeyPattern,
      streamActive,
    ],
  );

  return {
    keyColors: perKeyPattern,
    onKeycapPointerDown: onKeycapPointerHandler,
    onKeycapPointerOver: onKeycapPointerHandler,
  };
};
