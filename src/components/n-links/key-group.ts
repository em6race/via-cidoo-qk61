import {getBoundingBox, Result, VIAKey} from '@the-via/reader';
import {useAppDispatch} from 'src/store/hooks';
import {updateSelectedKey} from 'src/store/keymapSlice';
import {
  KeycapSharedProps,
  KeyGroupProps,
  KeysKeys,
} from 'src/types/keyboard-rendering';
import {getRGB} from 'src/utils/color-math';
import {getByteToKey} from 'src/utils/key';
import {getBasicKeyDict} from 'src/utils/key-to-byte/dictionary-store';
import {
  calculatePointPosition,
  getKeyboardRowPartitions,
  getKeyId,
  getLabel,
  getMeshName,
  getScale,
  KeycapMetric,
} from 'src/utils/keyboard-rendering';
import {
  getContrastTextColor,
  rgbToHex,
  type RgbTuple,
} from 'src/utils/qk61-led-map';
import {Color} from 'three';

export function keyColorsToPalette(
  keyColors: number[][],
  toLinearSRGB = false,
): {c: string; t: string}[] {
  return keyColors.map((entry) => {
    if (entry.length >= 3) {
      const rgb: RgbTuple = [entry[0], entry[1], entry[2]];
      const hex = rgbToHex(rgb);
      const legend = getContrastTextColor(rgb);
      const c = toLinearSRGB
        ? `#${new Color(hex).convertSRGBToLinear().getHexString()}`
        : hex;
      const t = toLinearSRGB
        ? `#${new Color(legend).convertSRGBToLinear().getHexString()}`
        : legend;
      return {c, t};
    }
    const [hue, sat] = entry;
    const rgbStr = getRGB({
      hue: Math.round((255 * hue) / 360),
      sat: Math.round(255 * sat),
    });
    const color = new Color(rgbStr);
    const hex = `#${(toLinearSRGB ? color.convertSRGBToLinear() : color).getHexString()}`;
    return {c: hex, t: hex};
  });
}

export function getKeycapSharedProps<T>(
  k: VIAKey,
  i: number,
  props: KeyGroupProps<T>,
  keysKeys: KeysKeys<T>,
  selectedKeyIndex: number | null,
  labels: any[],
  skipFontCheck: boolean,
): KeycapSharedProps<T> {
  const {
    position,
    rotation,
    scale,
    color,
    idx,
    onClick,
    onPointerDown,
    onPointerOver,
  } = keysKeys.coords[i];
  const isEncoder = k['ei'] !== undefined;
  const selectedSet =
    props.selectedKeys && props.selectedKeys.length > 0
      ? new Set(props.selectedKeys)
      : selectedKeyIndex !== null
        ? new Set([selectedKeyIndex])
        : new Set<number>();
  const kc = props.matrixKeycodes[i];
  const hasSecondaryBase = Boolean(
    props.baseMatrixKeycodes && props.baseMatrixKeycodes.length > i,
  );
  const isTransparent = kc === 0x0001 || kc === 0x0000;
  const isOverride =
    hasSecondaryBase && kc !== 0x0001 && kc !== 0x0000;
  const isLayerHighlighted =
    Boolean(props.layerHighlightEnabled) && kc !== 0x0001 && kc !== 0x0000;
  return {
    mode: props.mode,
    position: position,
    rotation: rotation,
    scale: getScale(k, scale),
    textureWidth: k.w,
    textureHeight: k.h,
    textureOffsetX: !!k.w2 ? Math.abs(k.w2 - k.w) : 0,
    color: color,
    shouldRotate: isEncoder,
    onPointerDown: onPointerDown,
    onPointerOver: onPointerOver,
    keyState: props.pressedKeys ? props.pressedKeys[i] : -1,
    disabled: !props.selectable,
    selected: selectedSet.has(i),
    isTransparent,
    isOverride,
    isListening: Boolean(props.isListening) && selectedSet.has(i),
    layerHighlight: isLayerHighlighted,
    underglowColor: props.keyColors ? color?.c : undefined,
    idx: idx,
    label: labels[i],
    onClick: onClick,
    key: keysKeys.indices[i],
    skipFontCheck,
  };
}

const getKeysKeysIndices =
  (vendorProductId: number) => (k: VIAKey, i: number) => {
    const isEncoder = k['ei'] !== undefined;
    return `${vendorProductId}-${i}-${k.w}-${k.h}-${isEncoder}`;
  };

export function getLabels<T>(
  props: KeyGroupProps<T>,
  macroExpressions: string[],
  basicKeyToByte: ReturnType<typeof getBasicKeyDict>,
  byteToKey: ReturnType<typeof getByteToKey>,
  keycodeLUT?: Record<string, {name: string; title?: string}>,
) {
  return !props.matrixKeycodes.length
    ? []
    : props.keys.map((k, i) => {
        const currentByte = props.matrixKeycodes[i];
        if (currentByte === 0x0000) {
          return {
            label: '—',
            centerLabel: '—',
            tooltipLabel: 'Disabled (None)',
            key: 'disabled-none',
            size: 1.0,
            offset: [0, 0] as [number, number],
          };
        }
        if (currentByte === 0x0001) {
          const fallbackByte = props.baseMatrixKeycodes?.[i];
          if (fallbackByte && fallbackByte !== 0x0001 && fallbackByte !== 0x0000) {
            const baseLabel = getLabel(
              fallbackByte,
              k.w,
              macroExpressions,
              props.definition,
              basicKeyToByte,
              byteToKey,
              keycodeLUT,
            );
            if (baseLabel && typeof baseLabel === 'object') {
              return {
                ...baseLabel,
                tooltipLabel: `${baseLabel.tooltipLabel || baseLabel.label || ''} (Inherited)`,
                key: `trns-${baseLabel.key}`,
              };
            }
          }
          return {
            label: 'TRNS',
            centerLabel: 'TRNS',
            tooltipLabel: 'Transparent (Inherit Base Layer)',
            key: 'trns-fallback',
            size: 0.72,
            offset: [0, 0] as [number, number],
          };
        }
        return getLabel(
          currentByte,
          k.w,
          macroExpressions,
          props.definition,
          basicKeyToByte,
          byteToKey,
          keycodeLUT,
        );
      });
}

export function getKeysKeys<T>(
  props: KeyGroupProps<T>,
  keyColorPalette: any,
  dispatch: ReturnType<typeof useAppDispatch>,
  getPosition: (x: number, y: number) => [number, number, number],
): KeysKeys<T> {
  const {keys} = props;
  const {rowMap} = getKeyboardRowPartitions(keys);
  const boxes = (keys as unknown as Result[]).map(getBoundingBox);
  const [minX, minY] = [
    Math.min(...boxes.map((p) => p.xStart)),
    Math.min(...boxes.map((p) => p.yStart)),
  ];
  const positions = keys
    .map((k) => {
      const key = {...k};
      if (minX < 0) {
        key.x = key.x - minX;
      }
      if (minY < 0) {
        key.y = key.y - minY;
      }
      return key;
    })
    .map(calculatePointPosition);
  return {
    indices: keys.map(getKeysKeysIndices(props.definition.vendorProductId)),
    coords: keys.map((k, i) => {
      // x & y are pixel positioned
      const [x, y] = positions[i];
      const r = (k.r * (2 * Math.PI)) / 360;
      // The 1.05mm in-between keycaps but normalized by a keycap width/height
      const normalizedKeyXSpacing =
        KeycapMetric.keyXSpacing / KeycapMetric.keyWidth;
      const normalizedKeyYSpacing =
        KeycapMetric.keyYSpacing / KeycapMetric.keyHeight;
      const normalizedWidth =
        (1 + normalizedKeyXSpacing) * (k.w2 || k.w) - normalizedKeyXSpacing;
      const normalizedHeight =
        k.h * (1 + normalizedKeyYSpacing) - normalizedKeyYSpacing;
      const meshKey = getMeshName(k, rowMap[getKeyId(k)], false);
      const paletteKey = props.keyColors ? i : k.color;
      const color = (keyColorPalette as any)[paletteKey];

      return {
        position: getPosition(x + minX, y + minY),
        rotation: [0, 0, -r],
        scale: [normalizedWidth, normalizedHeight, 1],
        color,
        meshKey,
        idx: i,
        onClick: (evt: any, idx: number) => {
          evt.stopPropagation();
          if (props.onKeyClick) {
            props.onKeyClick(evt, idx);
          } else {
            dispatch(updateSelectedKey(idx));
          }
        },
        onPointerDown: props.onKeycapPointerDown,
        onPointerOver: props.onKeycapPointerOver,
      };
    }),
  };
}
