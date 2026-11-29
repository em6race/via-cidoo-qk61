import React from 'react';
import {useMemo} from 'react';
import {shallowEqual} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {getIsOfflineDeviceSelected} from 'src/store/devicesSlice';
import {
  getSelectedCustomMenuData,
  getSelectedStudioTelemetry,
} from 'src/store/menusSlice';
import {getLiveRgbPreviewEnabled} from 'src/store/settingsSlice';
import {hsToRgb} from 'src/utils/color-math';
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
  left: 4px;
  top: 16px;
  width: 5px;
  height: 54px;
  border-radius: 999px;
  pointer-events: none;
  z-index: 2;
  background: ${(p) =>
    p.$rainbow
      ? `linear-gradient(180deg,
          rgba(255, 72, 118, ${(0.92 * p.$alpha).toFixed(2)}),
          rgba(56, 189, 248, ${(0.96 * p.$alpha).toFixed(2)}),
          rgba(168, 85, 247, ${(0.92 * p.$alpha).toFixed(2)}))`
      : `rgba(${p.$rgb}, ${(0.94 * p.$alpha).toFixed(2)})`};
  box-shadow: ${(p) =>
    `0 0 ${Math.round(7 + 12 * p.$alpha)}px rgba(${p.$rgb}, ${(
      0.88 * p.$alpha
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
    const selectedCustomMenuData = useAppSelector(getSelectedCustomMenuData);
    const liveRgbPreviewEnabled = useAppSelector(getLiveRgbPreviewEnabled);
    const studioTelemetry = useAppSelector(getSelectedStudioTelemetry);
    const isOffline = useAppSelector(getIsOfflineDeviceSelected);
    const outsideColor = '#171C26';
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
    const [stp1, stp2, stp3] = ['#0D1016', '#0A0C11', '#0D1016'];

    const rgbPreview = useMemo(() => {
      if (!props.showRgbPreview || !liveRgbPreviewEnabled) {
        return null;
      }
      const snapOverride =
        !isOffline &&
        studioTelemetry?.snapTapSupported &&
        studioTelemetry.snapTapEnabled;
      const snapRgb = studioTelemetry?.snapTapColor ?? [255, 68, 0];

      const menuData =
        selectedCustomMenuData && typeof selectedCustomMenuData === 'object'
          ? selectedCustomMenuData
          : null;
      const hasLightingMenu = Boolean(
        menuData &&
          ('id_qmk_rgb_matrix_effect' in menuData ||
            'id_qmk_rgblight_effect' in menuData),
      );
      if (!hasLightingMenu && !snapOverride) {
        return null;
      }
      const blEffect = Number(menuData?.id_qmk_rgb_matrix_effect?.[0] ?? 0);
      const blBrightness = Number(
        menuData?.id_qmk_rgb_matrix_brightness?.[0] ?? 0,
      );
      const blColor = menuData?.id_qmk_rgb_matrix_color ?? [0, 0];
      const [blR, blG, blB] = hsToRgb({
        hue: Number(blColor[0] ?? 0),
        sat: Number(blColor[1] ?? 0),
      });
      const blMax = blBrightness > 160 ? 255 : 160;
      const blAlpha =
        blEffect > 0 ? Math.max(0, Math.min(1, blBrightness / blMax)) : 0;

      const lgEffect = Number(menuData?.id_qmk_rgblight_effect?.[0] ?? 0);
      const lgBrightness = Number(
        menuData?.id_qmk_rgblight_brightness?.[0] ?? 0,
      );
      const lgColor = menuData?.id_qmk_rgblight_color ?? [0, 0];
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
        lgRgb: snapOverride
          ? `${snapRgb[0]}, ${snapRgb[1]}, ${snapRgb[2]}`
          : `${lgR}, ${lgG}, ${lgB}`,
        lgAlpha: snapOverride ? 1 : lgAlpha,
        lgRainbow: snapOverride ? false : lgEffect === 1 || lgEffect === 3,
        lgBreathing: snapOverride ? false : lgEffect === 4,
      };
    }, [
      props.showRgbPreview,
      liveRgbPreviewEnabled,
      selectedCustomMenuData,
      isOffline,
      studioTelemetry,
    ]);

    const outerBoxShadow =
      rgbPreview && rgbPreview.blAlpha > 0
        ? `0 0 ${Math.round(14 + 16 * rgbPreview.blAlpha)}px rgba(${
            rgbPreview.blRgb
          }, ${(0.24 * rgbPreview.blAlpha).toFixed(
            2,
          )}), 0 18px 40px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.08)`
        : '0 18px 40px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.08)';

    return (
      <CaseGroup>
        <OuterCase
          background={outsideColor}
          width={outsideWidth}
          height={outsideHeight}
          style={{
            borderRadius: 12,
            border: '1px solid rgba(255, 255, 255, 0.09)',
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
