import {useEffect, useMemo, useRef, useState} from 'react';
import {useDispatch} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {
  clearCurrentLayer,
  copyLayerToCurrent,
  getNumberOfLayers,
  getSelectedLayerIndex,
  resetOfflineLayerToDefault,
  setLayer,
} from 'src/store/keymapSlice';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getLayerNames,
  setLayerName,
} from 'src/store/settingsSlice';
import {getIsOfflineDeviceSelected} from 'src/store/devicesSlice';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faCopy,
  faEraser,
  faLayerGroup,
  faPen,
  faRotateLeft,
} from '@fortawesome/free-solid-svg-icons';

const Container = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  position: relative;
`;

const Label = styled.span`
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color_label);
  margin-right: 2px;
`;

const LayerPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
`;

const LayerButton = styled.button<{$selected?: boolean}>`
  outline: none;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_cell)'};
  border-radius: 7px;
  min-width: 28px;
  height: 28px;
  padding: 0 9px;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  cursor: pointer;
  font-size: 12px;
  font-weight: ${(props) => (props.$selected ? 600 : 400)};
  transition: background-color 0.14s ease, border-color 0.14s ease;

  &:hover {
    border-color: var(--color_accent);
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_outside-accent)'};
  }
`;

const LayerAlias = styled.span<{$selected?: boolean}>`
  font-size: 11px;
  opacity: ${(props) => (props.$selected ? 0.95 : 0.78)};
  max-width: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const RenameInput = styled.input`
  height: 28px;
  width: 110px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--color_accent);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 12px;
  box-sizing: border-box;
`;

const IconActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  min-width: 28px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--border_color_cell);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.14s ease, background-color 0.14s ease;

  &:hover {
    border-color: var(--color_accent);
  }
`;

const ToolsWrapper = styled.div`
  position: relative;
`;

const ToolsMenu = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 220px;
  padding: 6px;
  border-radius: 10px;
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const ToolsSectionTitle = styled.div`
  padding: 4px 8px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color_label);
`;

const ToolsItem = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 9px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--color_label-highlighted);
  font-size: 12px;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: var(--bg_control);
  }
`;

const ClickCover = styled.div`
  position: fixed;
  inset: 0;
  z-index: 35;
`;

export const LayerControl = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const numberOfLayers = useAppSelector(getNumberOfLayers);
  const selectedLayerIndex = useAppSelector(getSelectedLayerIndex);
  const layerNames = useAppSelector(getLayerNames);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);

  const [editingLayer, setEditingLayer] = useState<number | null>(null);
  const [draftName, setDraftName] = useState('');
  const [showTools, setShowTools] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingLayer !== null) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingLayer]);

  const startRename = (idx: number) => {
    setDraftName(layerNames[idx] || '');
    setEditingLayer(idx);
    dispatch(disableGlobalHotKeys());
  };

  const commitRename = () => {
    if (editingLayer !== null) {
      dispatch(setLayerName({layerIndex: editingLayer, name: draftName}));
      setEditingLayer(null);
      dispatch(enableGlobalHotKeys());
    }
  };

  const cancelRename = () => {
    setEditingLayer(null);
    dispatch(enableGlobalHotKeys());
  };

  const Layers = useMemo(
    () =>
      new Array(numberOfLayers)
        .fill(0)
        .map((_, idx) => idx)
        .map((layerIdx) => {
          const customName = layerNames[layerIdx];
          if (editingLayer === layerIdx) {
            return (
              <RenameInput
                key={layerIdx}
                ref={inputRef}
                value={draftName}
                placeholder={`Layer ${layerIdx}`}
                maxLength={16}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    commitRename();
                  } else if (e.key === 'Escape') {
                    cancelRename();
                  }
                }}
              />
            );
          }
          const selected = layerIdx === selectedLayerIndex;
          return (
            <LayerButton
              type="button"
              key={layerIdx}
              $selected={selected}
              aria-pressed={selected}
              title="Click to switch layer, double-click to rename"
              onClick={() => dispatch(setLayer(layerIdx))}
              onDoubleClick={() => startRename(layerIdx)}
            >
              <span>{layerIdx}</span>
              {customName && (
                <LayerAlias $selected={selected}>{customName}</LayerAlias>
              )}
            </LayerButton>
          );
        }),
    [numberOfLayers, selectedLayerIndex, layerNames, editingLayer, draftName, dispatch],
  );

  const otherLayers = Array.from({length: numberOfLayers}, (_, i) => i).filter(
    (idx) => idx !== selectedLayerIndex,
  );

  return (
    <Container>
      <Label>{t('Layer')}</Label>
      <LayerPills>{Layers}</LayerPills>
      <IconActionButton
        type="button"
        title="Rename active layer"
        aria-label="Rename active layer"
        onClick={() => startRename(selectedLayerIndex)}
      >
        <FontAwesomeIcon size="xs" icon={faPen} />
      </IconActionButton>
      <ToolsWrapper>
        <IconActionButton
          type="button"
          title="Layer actions (copy, clear, reset)"
          aria-label="Layer actions"
          onClick={() => setShowTools((prev) => !prev)}
        >
          <FontAwesomeIcon size="xs" icon={faLayerGroup} />
          <span>Tools</span>
        </IconActionButton>
        {showTools && (
          <>
            <ClickCover onClick={() => setShowTools(false)} />
            <ToolsMenu>
              <ToolsSectionTitle>
                Copy into Layer {selectedLayerIndex}
                {layerNames[selectedLayerIndex]
                  ? ` (${layerNames[selectedLayerIndex]})`
                  : ''}
              </ToolsSectionTitle>
              {otherLayers.map((srcIdx) => (
                <ToolsItem
                  key={srcIdx}
                  type="button"
                  onClick={() => {
                    dispatch(copyLayerToCurrent(srcIdx) as any);
                    setShowTools(false);
                  }}
                >
                  <FontAwesomeIcon size="xs" icon={faCopy} />
                  <span>
                    Copy from Layer {srcIdx}
                    {layerNames[srcIdx] ? ` (${layerNames[srcIdx]})` : ''}
                  </span>
                </ToolsItem>
              ))}
              <ToolsSectionTitle>Fill / Clear Layer</ToolsSectionTitle>
              <ToolsItem
                type="button"
                onClick={() => {
                  dispatch(clearCurrentLayer(0x0001) as any);
                  setShowTools(false);
                }}
              >
                <FontAwesomeIcon size="xs" icon={faEraser} />
                <span>Fill with Transparent (▽)</span>
              </ToolsItem>
              <ToolsItem
                type="button"
                onClick={() => {
                  dispatch(clearCurrentLayer(0x0000) as any);
                  setShowTools(false);
                }}
              >
                <FontAwesomeIcon size="xs" icon={faEraser} />
                <span>Clear all keys (KC_NO)</span>
              </ToolsItem>
              {isOffline && (
                <ToolsItem
                  type="button"
                  onClick={() => {
                    dispatch(resetOfflineLayerToDefault(selectedLayerIndex) as any);
                    setShowTools(false);
                  }}
                >
                  <FontAwesomeIcon size="xs" icon={faRotateLeft} />
                  <span>Reset to QK61 V2 Default</span>
                </ToolsItem>
              )}
            </ToolsMenu>
          </>
        )}
      </ToolsWrapper>
    </Container>
  );
};
