import styled from 'styled-components';

export const Grid = styled.div`
  flex: 1;
  min-height: 0;
  width: 100%;
  display: grid;
  grid-template-columns: min-content min-content minmax(0, 1fr);

  > div {
    pointer-events: all;
  }
`;

export const Cell = styled.div`
  border-right: 1px solid var(--border_color_cell);
`;

export const MenuCell = styled(Cell)`
  background: var(--bg_menu);
  border-top: 1px solid var(--border_color_cell);
  min-height: 0;
  min-width: 176px;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 12px 8px;
  box-sizing: border-box;

  @media (max-width: 760px) {
    min-width: 56px;
    padding: 8px;
  }
`;

export const OverflowCell = styled(Cell)`
  border-top: 1px solid var(--border_color_cell);
  border-right: none;
  min-height: 0;
  overflow: auto;
`;

export const SpanOverflowCell = styled(Cell)`
  border-top: 1px solid var(--border_color_cell);
  border-right: none;
  min-height: 0;
  overflow: auto;
  grid-column: span 2;
`;

export const SubmenuCell = styled(Cell)`
  border-top: 1px solid var(--border_color_cell);
  background: var(--bg_outside-accent);
  min-height: 0;
`;

export const SubmenuOverflowCell = styled(SubmenuCell)`
  min-width: 152px;
  padding: 12px 8px;
  box-sizing: border-box;
  overflow: auto;
  overflow-x: hidden;

  @media (max-width: 760px) {
    min-width: 112px;
  }
`;

export const SinglePaneFlexCell = styled(Cell)`
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
`;

export const ConfigureFlexCell = styled(SinglePaneFlexCell)`
  pointer-events: none;
  height: 500px;
`;

export const CategoryIconContainer = styled.span<{$selected?: boolean}>`
  position: relative;
  color: var(--color_icon-top, var(--color_inside-accent));
  height: 36px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  border-radius: 8px;
  width: 40px;

  &:hover {
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_accent-text, var(--color_accent))'};

    & .tooltip {
      transform: scale(1) translateX(0px);
      opacity: 1;
    }
  }

  .tooltip {
    transform: translateX(-4px) scale(0.92);
    opacity: 0;
  }
`;

export const IconContainer = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  flex-shrink: 0;
  position: relative;
`;

export const ControlRow = styled.div`
  position: relative;
  width: 100%;
  max-width: 840px;
  border-bottom: 1px solid var(--border_color_cell);
  font-size: 14px;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  display: flex;
  line-height: 1.45;
  min-height: 48px;
  box-sizing: border-box;
  padding: 12px 8px;
`;

export const IndentedControlRow = styled(ControlRow)`
  padding-left: 20px;
`;

export const Label = styled.label`
  color: var(--color_label-highlighted);
  font-size: 14px;
  font-weight: 500;
`;

export const SubLabel = styled(Label)`
  font-size: 13px;
  color: var(--color_label);
  font-weight: 400;
`;

export const Detail = styled.span`
  color: var(--color_label-highlighted);
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;

export const Row = styled.div<{$selected: boolean}>`
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  margin-bottom: 4px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  line-height: 1.3;
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);

  svg {
    height: 16px;
    width: 16px;
    vertical-align: middle;
  }

  &:hover {
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
  }
`;

export const SubmenuRow = styled(Row)`
  background: ${(props) =>
    props.$selected ? 'var(--bg_control)' : 'transparent'};
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  min-width: min-content;
  margin-bottom: 4px;
  color: ${(props) =>
    props.$selected
      ? 'var(--color_accent-text, var(--color_accent))'
      : 'var(--color_label-highlighted)'};
  border-radius: 6px;

  &:hover {
    background: var(--bg_control);
    color: ${(props) =>
      props.$selected
        ? 'var(--color_accent-text, var(--color_accent))'
        : 'var(--color_label-highlighted)'};
  }
`;
