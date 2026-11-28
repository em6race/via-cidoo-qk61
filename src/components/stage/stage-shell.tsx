import React, {useCallback, useRef} from 'react';
import styled from 'styled-components';
import {useAppDispatch} from 'src/store/hooks';
import {updateStageHeight} from 'src/store/settingsSlice';

export const DEFAULT_STAGE_HEIGHT = 'clamp(200px, 36vh, 380px)';
export const MIN_STAGE_HEIGHT = 176;

export function clampStageHeight(height: number): number {
  const maxAllowed =
    typeof window !== 'undefined'
      ? Math.max(256, window.innerHeight - 240)
      : 640;
  return (
    Math.round(Math.min(maxAllowed, Math.max(MIN_STAGE_HEIGHT, height)) / 4) * 4
  );
}

const HandleTrack = styled.div`
  position: relative;
  height: 12px;
  width: 100%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg_outside-accent);
  border-top: 1px solid var(--border_color_cell);
  border-bottom: 1px solid var(--border_color_cell);
  cursor: row-resize;
  user-select: none;
  touch-action: none;
  z-index: 6;
  transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);

  &:hover,
  &:active {
    background: var(--bg_control);
  }

  &:hover > div,
  &:active > div {
    background: var(--color_label);
  }
`;

const HandleGrip = styled.div`
  width: 48px;
  height: 4px;
  border-radius: 4px;
  background: var(--border_color_icon);
  transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
`;

export const StageResizeHandle: React.FC<{
  containerRef: React.RefObject<HTMLDivElement | null>;
}> = ({containerRef}) => {
  const dispatch = useAppDispatch();
  const rafRef = useRef<number | null>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const container = containerRef.current;
      if (!container) return;

      e.preventDefault();
      const startY = e.clientY;
      const startHeight = container.getBoundingClientRect().height;

      const onMove = (moveEvent: PointerEvent) => {
        const nextHeight = clampStageHeight(
          startHeight + (moveEvent.clientY - startY),
        );
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }
        rafRef.current = requestAnimationFrame(() => {
          dispatch(updateStageHeight(nextHeight));
        });
      };

      const onUp = () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [containerRef, dispatch],
  );

  return (
    <HandleTrack
      role="separator"
      aria-orientation="horizontal"
      aria-label="Resize keyboard stage"
      title="Drag to resize keyboard area (double-click to reset)"
      onPointerDown={onPointerDown}
      onDoubleClick={() => dispatch(updateStageHeight(null))}
    >
      <HandleGrip />
    </HandleTrack>
  );
};
