import styled from 'styled-components';

export const StudioViewport = styled.div`
  height: 100dvh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  background: #0b0d10;
  color: #f3f4f6;
  overflow: hidden;
`;

export const StudioBody = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
`;

export const InspectorRoot = styled.aside`
  width: clamp(350px, 32vw, 430px);
  flex-shrink: 0;
  height: 100%;
  background: #13161d;
  border-left: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  @media (max-width: 1100px) {
    width: 340px;
  }
`;

export const InspectorHeader = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
`;

export const InspectorTitle = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #f3f4f6;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const InspectorScroll = styled.div`
  flex: 1;
  min-height: 0;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
`;

export const SubTabBar = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: #0b0d10;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
`;

export const SubTabBtn = styled.button<{$active?: boolean}>`
  flex: 1;
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid
    ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.45)' : 'transparent')};
  background: ${(p) => (p.$active ? '#1a2234' : 'transparent')};
  color: ${(p) => (p.$active ? '#93c5fd' : '#9ca3af')};
  font-size: 12px;
  font-weight: ${(p) => (p.$active ? 500 : 400)};
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, color 140ms ease;

  &:hover {
    color: #f3f4f6;
    background: ${(p) => (p.$active ? '#1a2234' : 'rgba(255, 255, 255, 0.04)')};
  }

  &:focus-visible {
    outline: 2px solid rgba(59, 130, 246, 0.7);
    outline-offset: 2px;
  }
`;

export const Card = styled.section`
  background: #171b24;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const CardTitle = styled.h4`
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: #e5e7eb;
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

export const MutedText = styled.span`
  font-size: 12px;
  color: #9ca3af;
  line-height: 1.4;
`;

export const MonoPill = styled.span<{$accent?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  background: ${(p) =>
    p.$accent ? 'rgba(59, 130, 246, 0.16)' : 'rgba(255, 255, 255, 0.05)'};
  border: 1px solid
    ${(p) =>
      p.$accent ? 'rgba(59, 130, 246, 0.4)' : 'rgba(255, 255, 255, 0.08)'};
  color: ${(p) => (p.$accent ? '#93c5fd' : '#d1d5db')};
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
`;

export const PrimaryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #3b82f6;
  background: #2563eb;
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  transition: background-color 140ms ease, opacity 140ms ease;

  &:hover:not(:disabled) {
    background: #1d4ed8;
  }

  &:focus-visible {
    outline: 2px solid rgba(59, 130, 246, 0.7);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }
`;

export const StudioBtn = styled.button<{$active?: boolean; $danger?: boolean}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid
    ${(p) =>
      p.$danger
        ? 'rgba(239, 68, 68, 0.42)'
        : p.$active
          ? 'rgba(59, 130, 246, 0.55)'
          : 'rgba(255, 255, 255, 0.09)'};
  background: ${(p) =>
    p.$danger
      ? 'rgba(239, 68, 68, 0.12)'
      : p.$active
        ? 'rgba(59, 130, 246, 0.18)'
        : '#1d222d'};
  color: ${(p) =>
    p.$danger ? '#fca5a5' : p.$active ? '#93c5fd' : '#e5e7eb'};
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  transition: border-color 140ms ease, background-color 140ms ease;

  &:hover:not(:disabled) {
    border-color: ${(p) =>
      p.$danger ? 'rgba(239, 68, 68, 0.7)' : 'rgba(59, 130, 246, 0.65)'};
  }

  &:focus-visible {
    outline: 2px solid rgba(59, 130, 246, 0.7);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const TileGrid = styled.div<{$cols?: number}>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$cols ?? 3}, minmax(0, 1fr));
  gap: 8px;
`;

export const ActionTile = styled.button<{$active?: boolean}>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 4px;
  min-height: 40px;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid
    ${(p) =>
      p.$active ? 'rgba(59, 130, 246, 0.6)' : 'rgba(255, 255, 255, 0.08)'};
  background: ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.14)' : '#12151c')};
  color: ${(p) => (p.$active ? '#93c5fd' : '#e5e7eb')};
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 120ms ease, background-color 120ms ease;

  &:hover:not(:disabled) {
    border-color: rgba(59, 130, 246, 0.55);
    background: #1a202c;
  }

  &:focus-visible {
    outline: 2px solid rgba(59, 130, 246, 0.7);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const InputField = styled.input`
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0f1218;
  color: #f3f4f6;
  font-size: 12px;
  outline: none;
  min-width: 0;

  &:focus {
    border-color: #3b82f6;
  }
`;

export const SelectInput = styled.select`
  height: 32px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0f1218;
  color: #f3f4f6;
  font-size: 12px;
  outline: none;
  min-width: 0;
  cursor: pointer;

  &:focus {
    border-color: #3b82f6;
  }
`;

export const RowWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

export const SpaceBetween = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;
