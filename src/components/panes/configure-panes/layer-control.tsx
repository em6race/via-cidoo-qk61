import {useMemo} from 'react';
import {useDispatch} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {
  getNumberOfLayers,
  getSelectedLayerIndex,
  setLayer,
} from 'src/store/keymapSlice';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';

const Container = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const Label = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: var(--color_label);
  margin-right: 4px;
`;

const LayerPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
`;

const LayerButton = styled.button<{$selected?: boolean}>`
  outline: none;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_icon)'};
  border-bottom-width: 2px;
  border-radius: 6px;
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_outside-accent)'};
  }

  &:active {
    transform: scale(0.98);
  }
`;

export const LayerControl = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const numberOfLayers = useAppSelector(getNumberOfLayers);
  const selectedLayerIndex = useAppSelector(getSelectedLayerIndex);

  const Layers = useMemo(
    () =>
      new Array(numberOfLayers)
        .fill(0)
        .map((_, idx) => idx)
        .map((layerLabel) => (
          <LayerButton
            type="button"
            key={layerLabel}
            $selected={layerLabel === selectedLayerIndex}
            aria-pressed={layerLabel === selectedLayerIndex}
            onClick={() => dispatch(setLayer(layerLabel))}
          >
            {layerLabel}
          </LayerButton>
        )),
    [numberOfLayers, selectedLayerIndex, dispatch],
  );

  return (
    <Container>
      <Label>{t('Layer')}</Label>
      <LayerPills>{Layers}</LayerPills>
    </Container>
  );
};
