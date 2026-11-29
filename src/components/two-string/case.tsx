import {KeyColorType} from '@the-via/reader';
import React from 'react';
import {useMemo} from 'react';
import {shallowEqual} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {getSelectedCustomMenuData} from 'src/store/menusSlice';
import {
  getLiveRgbPreviewEnabled,
  getSelectedTheme,
} from 'src/store/settingsSlice';
import {getDarkenedColor, hsToRgb} from 'src/utils/color-math';
import {CSSVarObject} from 'src/utils/keyboard-rendering';
import styled, {css, keyframes} from 'styled-components';

const RAINBOW_PREVIEW_EFFECTS = new Set([
  12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 28, 29, 38, 39, 44, 45,
]);
const BREATHING_PREVIEW_EFFECTS = new Set([5, 26, 27]);

const plateBreath = keyframes`
  0%, 100% {
    opacity: 0.48;
  }
  50% {
    opacity: 1;
  }
`;

const CaseGroup = styled.div`
  position: relative;
`;
const OuterCase = styled.div<{
  background: string;
  height: number;
  width: number;
}>`
  background: ${(props) => props.background};
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  transition: box-shadow 180ms ease;
`;
const InnerCase = styled.div<{
  background: string;
  height: number;
  width: number;
}>`
  background: ${(props) => props.background};
  top: 0;
  left: 0;
  position: absolute;
  overflow: hidden;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
`;

const PlateRgbGlow = styled.div<{
  $rgb: string;
  $alpha: number;
  $rainbow: boolean;
  $breathing: boolean;
}>`
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: 8px;
  background: ${(p) =>
    p.$rainbow
      ? `linear-gradient(125deg,
          rgba(255, 72, 118, ${(0.58 * p.$alpha).toFixed(2)}) 0%,
          rgba(255, 190, 58, ${(0.52 * p.$alpha).toFixed(2)}) 22%,
          rgba(52, 235, 156, ${(0.52 * p.$alpha).toFixed(2)}) 46%,
          rgba(56, 189, 248, ${(0.56 * p.$alpha).toFixed(2)}) 72%,
          rgba(168, 85, 247, ${(0.58 * p.$alpha).toFixed(2)}) 100%)`
      : `radial-gradient(circle at 50% 48%, rgba(${p.$rgb}, ${(
          0.62 * p.$alpha
        ).toFixed(2)}) 0%, rgba(${p.$rgb}, ${(0.34 * p.$alpha).toFixed(
          2,
        )}) 68%, rgba(${p.$rgb}, ${(0.48 * p.$alpha).toFixed(2)}) 100%)`};
  box-shadow: ${(p) =>
    `inset 0 0 18px rgba(${p.$rgb}, ${(0.7 * p.$alpha).toFixed(2)})`};
  transition: background 180ms ease, box-shadow 180ms ease, opacity 180ms ease;
  ${(p) =>
    p.$breathing &&
    css`
      animation: ${plateBreath} 3.4s ease-in-out infinite;
      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `}
`;

const LogoLedStrip = styled.div<{
  $rgb: string;
  $alpha: number;
  $rainbow: boolean;
  $breathing: boolean;
}>`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 3px;
  width: 68px;
  height: 4px;
  border-radius: 999px;
  pointer-events: none;
  z-index: 2;
  background: ${(p) =>
    p.$rainbow
      ? `linear-gradient(90deg,
          rgba(255, 72, 118, ${(0.9 * p.$alpha).toFixed(2)}),
          rgba(56, 189, 248, ${(0.95 * p.$alpha).toFixed(2)}),
          rgba(168, 85, 247, ${(0.9 * p.$alpha).toFixed(2)}))`
      : `rgba(${p.$rgb}, ${(0.92 * p.$alpha).toFixed(2)})`};
  box-shadow: ${(p) =>
    `0 0 ${Math.round(6 + 10 * p.$alpha)}px rgba(${p.$rgb}, ${(
      0.85 * p.$alpha
    ).toFixed(2)})`};
  transition: background 180ms ease, box-shadow 180ms ease;
  ${(p) =>
    p.$breathing &&
    css`
      animation: ${plateBreath} 3.4s ease-in-out infinite;
      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `}
`;

export const CaseInsideBorder = 10;

export const Case = React.memo(
  (props: {width: number; height: number; showRgbPreview?: boolean}) => {
    const theme = useAppSelector(getSelectedTheme);
    const selectedCustomMenuData = useAppSelector(getSelectedCustomMenuData);
    const liveRgbPreviewEnabled = useAppSelector(getLiveRgbPreviewEnabled);
    const outsideColor = useMemo(() => theme[KeyColorType.Accent].c, [theme]);
    const properWidth =
      props.width * CSSVarObject.keyXPos - CSSVarObject.keyXSpacing;
    const properHeight =
      CSSVarObject.keyYPos * props.height - CSSVarObject.keyYSpacing;
    const insideBorder = CSSVarObject.insideBorder;
    const insideWidth = properWidth + insideBorder * 1;
    const outsideWidth = properWidth + insideBorder * 3;
    const [insideHeight, outsideHeight] = [
      properHeight + insideBorder,
      properHeight + insideBorder * 3,
    ];
    const [stp1, stp2, stp3] = [0.15, 0.25, 0.2].map((num) =>
      getDarkenedColor(outsideColor, num),
    );

    const rgbPreview = useMemo(() => {
      if (
        !props.showRgbPreview ||
        !liveRgbPreviewEnabled ||
        !selectedCustomMenuData ||
        typeof selectedCustomMenuData !== 'object'
      ) {
        return null;
      }
      const hasLightingMenu =
        'id_qmk_rgb_matrix_effect' in selectedCustomMenuData ||
        'id_qmk_rgblight_effect' in selectedCustomMenuData;
      if (!hasLightingMenu) {
        return null;
      }
      const blEffect = Number(
        selectedCustomMenuData.id_qmk_rgb_matrix_effect?.[0] ?? 0,
      );
      const blBrightness = Number(
        selectedCustomMenuData.id_qmk_rgb_matrix_brightness?.[0] ?? 0,
      );
      const blColor = selectedCustomMenuData.id_qmk_rgb_matrix_color ?? [0, 0];
      const [blR, blG, blB] = hsToRgb({
        hue: Number(blColor[0] ?? 0),
        sat: Number(blColor[1] ?? 0),
      });
      const blMax = blBrightness > 160 ? 255 : 160;
      const blAlpha =
        blEffect > 0 ? Math.max(0, Math.min(1, blBrightness / blMax)) : 0;

      const lgEffect = Number(
        selectedCustomMenuData.id_qmk_rgblight_effect?.[0] ?? 0,
      );
      const lgBrightness = Number(
        selectedCustomMenuData.id_qmk_rgblight_brightness?.[0] ?? 0,
      );
      const lgColor = selectedCustomMenuData.id_qmk_rgblight_color ?? [0, 0];
      const [lgR, lgG, lgB] = hsToRgb({
        hue: Number(lgColor[0] ?? 0),
        sat: Number(lgColor[1] ?? 0),
      });
      const lgMax = lgBrightness > 160 ? 255 : 160;
      const lgAlpha =
        lgEffect > 0 && lgEffect !== 6
          ? Math.max(0, Math.min(1, lgBrightness / lgMax))
          : 0;

      return {
        blRgb: `${blR}, ${blG}, ${blB}`,
        blAlpha,
        blRainbow: RAINBOW_PREVIEW_EFFECTS.has(blEffect),
        blBreathing: BREATHING_PREVIEW_EFFECTS.has(blEffect),
        lgRgb: `${lgR}, ${lgG}, ${lgB}`,
        lgAlpha,
        lgRainbow: lgEffect === 1 || lgEffect === 3,
        lgBreathing: lgEffect === 4,
      };
    }, [
      props.showRgbPreview,
      liveRgbPreviewEnabled,
      selectedCustomMenuData,
    ]);

    const outerBoxShadow =
      rgbPreview && rgbPreview.blAlpha > 0
        ? `0 0 ${Math.round(16 + 18 * rgbPreview.blAlpha)}px rgba(${
            rgbPreview.blRgb
          }, ${(0.28 * rgbPreview.blAlpha).toFixed(2)}), var(--box-shadow-keyboard)`
        : 'var(--box-shadow-keyboard)';

    return (
      <CaseGroup>
        <OuterCase
          background={outsideColor}
          width={outsideWidth}
          height={outsideHeight}
          style={{
            borderRadius: 8,
            boxShadow: outerBoxShadow,
          }}
        ></OuterCase>
        <InnerCase
          background={`linear-gradient(200deg,${stp1} 40%,${stp2},${stp3} 80%)`}
          width={insideWidth}
          height={insideHeight}
          style={{
            transform: `translate( ${insideWidth - properWidth}px,
           ${insideHeight - properHeight}px)`,
            boxShadow: 'var(--box-shadow-keyboard)',
            borderRadius: 8,
          }}
        >
          {rgbPreview && rgbPreview.blAlpha > 0 && (
            <PlateRgbGlow
              $rgb={rgbPreview.blRgb}
              $alpha={rgbPreview.blAlpha}
              $rainbow={rgbPreview.blRainbow}
              $breathing={rgbPreview.blBreathing}
            />
          )}
        </InnerCase>
        {rgbPreview && rgbPreview.lgAlpha > 0 && (
          <LogoLedStrip
            $rgb={rgbPreview.lgRgb}
            $alpha={rgbPreview.lgAlpha}
            $rainbow={rgbPreview.lgRainbow}
            $breathing={rgbPreview.lgBreathing}
          />
        )}
      </CaseGroup>
    );
  },
  shallowEqual,
);
