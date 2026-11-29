import React, {useCallback, useEffect, useRef, useState} from 'react';
import styled from 'styled-components';
import {useAppDispatch} from 'src/store/hooks';
import {disableGlobalHotKeys, enableGlobalHotKeys} from 'src/store/settingsSlice';
import {getHex, getHSV, getRGB} from 'src/utils/color-math';
import {InputField, MonoPill, RowWrap} from '../StudioStyles';

const WheelLayout = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const WheelWrap = styled.div`
  position: relative;
  width: 132px;
  height: 132px;
  flex-shrink: 0;
  cursor: crosshair;
  touch-action: none;
`;

const WheelDot = styled.div`
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.75);
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const SideColumn = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Swatches = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 5px;
`;

const Swatch = styled.button<{$bg: string; $active: boolean}>`
  width: 100%;
  height: 22px;
  border-radius: 5px;
  background: ${(p) => p.$bg};
  border: ${(p) =>
    p.$active ? '2px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.14)'};
  cursor: pointer;
`;

export const CALIBRATED_HS_SWATCHES: {label: string; hs: [number, number]}[] = [
  {label: 'Pure White', hs: [0, 0]},
  {label: 'Warm Ivory', hs: [18, 65]},
  {label: 'Rose', hs: [232, 240]},
  {label: 'Crimson', hs: [0, 245]},
  {label: 'Amber', hs: [26, 240]},
  {label: 'Ice Cyan', hs: [132, 210]},
  {label: 'Cobalt Blue', hs: [160, 240]},
  {label: 'Indigo', hs: [182, 235]},
  {label: 'Neon Pink', hs: [224, 245]},
  {label: 'Mint', hs: [96, 225]},
];

export const HsvColorWheel: React.FC<{
  hue: number; // 0..255
  sat: number; // 0..255
  onChange: (hue: number, sat: number) => void;
}> = ({hue, sat, onChange}) => {
  const dispatch = useAppDispatch();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentHex = getHex({hue, sat}).toUpperCase();
  const [hexDraft, setHexDraft] = useState(currentHex);

  useEffect(() => {
    setHexDraft(currentHex);
  }, [currentHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = 132;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 2;
    ctx.clearRect(0, 0, size, size);

    for (let deg = 0; deg < 360; deg += 2) {
      const start = ((deg - 1) * Math.PI) / 180;
      const end = ((deg + 2) * Math.PI) / 180;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, `hsl(${deg}, 100%, 50%)`);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }, []);

  const pickAt = useCallback(
    (clientX: number, clientY: number) => {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const radius = rect.width / 2 - 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.min(radius, Math.hypot(dx, dy));
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      const nextHue = Math.round((deg / 360) * 255);
      const nextSat = Math.round((dist / radius) * 255);
      onChange(nextHue, nextSat);
    },
    [onChange],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    pickAt(e.clientX, e.clientY);
    const onMove = (me: PointerEvent) => pickAt(me.clientX, me.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const commitHex = () => {
    const clean = hexDraft.trim().replace(/^#/, '');
    if (/^([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(clean)) {
      const full =
        clean.length === 3
          ? clean
              .split('')
              .map((c) => c + c)
              .join('')
          : clean;
      const [h, s] = getHSV(full);
      onChange(Math.round((255 * h) / 360), Math.round(255 * s));
    } else {
      setHexDraft(currentHex);
    }
  };

  const angleRad = ((hue / 255) * 360 * Math.PI) / 180;
  const distPx = (sat / 255) * (132 / 2 - 2);
  const dotX = 66 + Math.cos(angleRad) * distPx;
  const dotY = 66 + Math.sin(angleRad) * distPx;

  return (
    <WheelLayout>
      <WheelWrap onPointerDown={onPointerDown}>
        <canvas
          ref={canvasRef}
          style={{width: 132, height: 132, borderRadius: '50%'}}
        />
        <WheelDot
          style={{
            left: dotX,
            top: dotY,
            backgroundColor: getRGB({hue, sat}),
          }}
        />
      </WheelWrap>

      <SideColumn>
        <Swatches>
          {CALIBRATED_HS_SWATCHES.map((sw) => (
            <Swatch
              key={sw.label}
              type="button"
              title={sw.label}
              aria-label={sw.label}
              $bg={getRGB({hue: sw.hs[0], sat: sw.hs[1]})}
              $active={
                Math.abs(hue - sw.hs[0]) <= 4 && Math.abs(sat - sw.hs[1]) <= 8
              }
              onClick={() => onChange(sw.hs[0], sw.hs[1])}
            />
          ))}
        </Swatches>

        <RowWrap>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: currentHex,
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          />
          <InputField
            type="text"
            value={hexDraft}
            style={{
              flex: 1,
              fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase',
            }}
            aria-label="HEX"
            onFocus={() => dispatch(disableGlobalHotKeys())}
            onBlur={() => {
              dispatch(enableGlobalHotKeys());
              commitHex();
            }}
            onChange={(e) => setHexDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitHex();
            }}
          />
        </RowWrap>
        <MonoPill style={{alignSelf: 'flex-start'}}>
          HSV {Math.round((hue / 255) * 360)}° · {Math.round((sat / 255) * 100)}%
        </MonoPill>
      </SideColumn>
    </WheelLayout>
  );
};
