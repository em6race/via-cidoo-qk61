import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faArrowRightArrowLeft,
  faCheck,
  faCopy,
  faEarListen,
  faPen,
  faRotateLeft,
  faRotateRight,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import type {VIAKey} from '@the-via/reader';
import {KeyboardCanvas} from 'src/components/two-string/keyboard-canvas';
import {DisplayMode} from 'src/types/keyboard-rendering';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getBasicKeyToByte,
  getSelectedDefinition,
  getSelectedKeyDefinitions,
} from 'src/store/definitionsSlice';
import {
  getSelectedConnectedDevice,
  getSelectedKeyboardAPI,
  getIsOfflineDeviceSelected,
} from 'src/store/devicesSlice';
import {
  clearSelectedKey,
  getIsListening,
  getNumberOfLayers,
  getRedoCount,
  getSelectedKey,
  getSelectedKeymap,
  getSelectedKeymaps,
  getSelectedKeys,
  getSelectedLayerIndex,
  getUndoCount,
  copyLayerToCurrent,
  redoKeymap,
  resetOfflineLayerToDefault,
  setKeySelection,
  setLayer,
  setListening,
  swapKeys,
  toggleSelectedKey,
  undoKeymap,
  updateKeysBatch,
} from 'src/store/keymapSlice';
import {
  getPerKeyBrushColor,
  getPerKeyStreamActive,
  getShowKeyPainter,
} from 'src/store/menusSlice';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getIsTestMatrixEnabled,
  getLayerHighlightEnabled,
  getLayerNames,
  getPerKeyPattern,
  getTestKeyboardSoundsSettings,
  setLayerName,
  setPerKeySingleKey,
} from 'src/store/settingsSlice';
import {useSize} from 'src/utils/use-size';
import {useGlobalKeys} from 'src/utils/use-global-keys';
import {useMatrixTest} from 'src/utils/use-matrix-test';
import {usePhysicalKeyCapture} from 'src/components/panes/configure-panes/custom-key-builder';
import {CIDOO_QK61_V2_VIA_DEFINITION} from 'src/config/cidoo-qk61-v2';
import {QK61_TEST_KEYCODES} from 'src/utils/offline-studio';
import {TestKeyState} from 'src/types/types';
import {getKeyboardRowPartitions} from 'src/utils/keyboard-rendering';
import {TestKeyboardSounds} from 'src/components/void/test-keyboard-sounds';
import {KEY_GROUPS, type StudioMode} from './StudioTypes';
import {MonoPill, StudioBtn} from './StudioStyles';

const StageContainer = styled.main`
  flex: 1;
  min-width: 0;
  height: 100%;
  background: #0b0d10;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 10px 18px 12px;
  gap: 8px;
`;

const StageTopStrip = styled.div`
  min-height: 30px;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-shrink: 0;
  overflow-x: auto;
`;

const GroupBar = styled.div`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;

  button {
    height: 26px;
    padding: 0 8px;
    font-size: 11px;
  }
`;

const CanvasArea = styled.div`
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: radial-gradient(
    ellipse at center,
    rgba(255, 255, 255, 0.025) 0%,
    rgba(11, 13, 16, 0) 70%
  );
  border: 1px solid rgba(255, 255, 255, 0.05);
  overflow: hidden;
  user-select: none;
`;

const MarqueeBox = styled.div`
  position: absolute;
  border: 1px solid #60a5fa;
  background: rgba(59, 130, 246, 0.16);
  border-radius: 4px;
  pointer-events: none;
  z-index: 25;
`;

const LayerDock = styled.div`
  min-height: 40px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  background: #13161d;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  flex-shrink: 0;
`;

const LayerTabs = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
`;

const LayerTab = styled.button<{$active: boolean}>`
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid
    ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.6)' : 'rgba(255, 255, 255, 0.08)')};
  background: ${(p) => (p.$active ? '#2563eb' : '#171b24')};
  color: ${(p) => (p.$active ? '#ffffff' : '#d1d5db')};
  font-size: 12px;
  font-weight: ${(p) => (p.$active ? 600 : 500)};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    border-color: rgba(59, 130, 246, 0.6);
  }
`;

const RenameField = styled.input`
  height: 28px;
  width: 112px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid #3b82f6;
  background: #0b0d10;
  color: #f3f4f6;
  font-size: 12px;
  outline: none;
`;

type DragRect = {
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  active: boolean;
};

export const KeyboardStage: React.FC<{
  mode: StudioMode;
  onTestedKeysChange?: (tested: Set<number>, lastIdx: number | null) => void;
  testResetSignal?: number;
}> = ({mode, onTestedKeysChange, testResetSignal}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const definition = useAppSelector(getSelectedDefinition);
  const keyDefinitions = useAppSelector(getSelectedKeyDefinitions);
  const allLayerKeymaps = useAppSelector(getSelectedKeymaps);
  const currentMatrixKeycodes = useAppSelector(getSelectedKeymap) || [];
  const selectedLayerIndex = useAppSelector(getSelectedLayerIndex);
  const numberOfLayers = useAppSelector(getNumberOfLayers);
  const layerNames = useAppSelector(getLayerNames);
  const selectedKey = useAppSelector(getSelectedKey);
  const selectedKeys = useAppSelector(getSelectedKeys);
  const isListening = useAppSelector(getIsListening);
  const undoCount = useAppSelector(getUndoCount);
  const redoCount = useAppSelector(getRedoCount);
  const layerHighlightEnabled = useAppSelector(getLayerHighlightEnabled);

  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const connectedDevice = useAppSelector(getSelectedConnectedDevice);
  const api = useAppSelector(getSelectedKeyboardAPI);
  const {basicKeyToByte} = useAppSelector(getBasicKeyToByte);

  const showKeyPainter = useAppSelector(getShowKeyPainter);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const perKeyBrushColor = useAppSelector(getPerKeyBrushColor);
  const streamActive = useAppSelector(getPerKeyStreamActive);

  const isTestMatrixEnabled = useAppSelector(getIsTestMatrixEnabled);
  const testSounds = useAppSelector(getTestKeyboardSoundsSettings);

  const [swapPending, setSwapPending] = useState(false);
  const [renamingLayer, setRenamingLayer] = useState<number | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [dragBox, setDragBox] = useState<DragRect | null>(null);

  const paintDragRef = useRef(false);
  const testedSetRef = useRef<Set<number>>(new Set());
  const stageRef = useRef<HTMLDivElement>(null);
  const containerDimensions = useSize(stageRef);

  const isTestMode = mode === 'tester';
  const isRgbPaintMode = mode === 'rgb' && showKeyPainter;

  const [globalPressedKeys, setGlobalPressedKeys] = useGlobalKeys(
    !isTestMatrixEnabled && isTestMode,
  );
  const [matrixPressedKeys, setMatrixPressedKeys] = useMatrixTest(
    isTestMatrixEnabled && isTestMode,
    api as any,
    connectedDevice as any,
    definition as any,
  );

  useEffect(() => {
    testedSetRef.current = new Set();
    setGlobalPressedKeys({});
    setMatrixPressedKeys([]);
    onTestedKeysChange?.(new Set(), null);
  }, [testResetSignal, isTestMode]);

  useEffect(() => {
    if (mode !== 'remap' && isListening) {
      dispatch(setListening(false));
    }
    if (mode !== 'remap' && swapPending) {
      setSwapPending(false);
    }
  }, [mode, isListening, swapPending, dispatch]);

  const stopListening = useCallback(() => {
    dispatch(setListening(false));
  }, [dispatch]);

  usePhysicalKeyCapture(
    mode === 'remap' && isListening && selectedKeys.length > 0,
    basicKeyToByte,
    (result) => {
      if (selectedKeys.length > 0) {
        dispatch(updateKeysBatch(selectedKeys, result.byte));
      }
    },
    stopListening,
  );

  useEffect(() => {
    const up = () => {
      paintDragRef.current = false;
    };
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, []);

  const paintKeyAt = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= perKeyPattern.length) return;
      dispatch(setPerKeySingleKey({index: idx, color: perKeyBrushColor}));
      if (streamActive && !isOffline && api) {
        const nextPattern = perKeyPattern.map((c, i) =>
          i === idx ? perKeyBrushColor : c,
        );
        void api.streamPerKeyRgb(nextPattern);
      }
    },
    [dispatch, perKeyBrushColor, perKeyPattern, streamActive, isOffline, api],
  );

  const handleKeyClick = useCallback(
    (evt: React.MouseEvent, idx: number) => {
      if (isRgbPaintMode || isTestMode) return;

      if (mode === 'remap' && swapPending && selectedKey !== null) {
        if (selectedKey !== idx) {
          dispatch(swapKeys(selectedKey, idx));
          dispatch(setKeySelection({keys: [idx], primary: idx, listening: false}));
        }
        setSwapPending(false);
        return;
      }

      if (evt.shiftKey || evt.ctrlKey || evt.metaKey) {
        dispatch(toggleSelectedKey(idx));
        return;
      }

      if (mode === 'remap') {
        const alreadyListeningSame =
          isListening && selectedKeys.length === 1 && selectedKeys[0] === idx;
        dispatch(
          setKeySelection({
            keys: [idx],
            primary: idx,
            listening: !alreadyListeningSame,
          }),
        );
      } else {
        dispatch(setKeySelection({keys: [idx], primary: idx, listening: false}));
      }
    },
    [
      isRgbPaintMode,
      isTestMode,
      mode,
      swapPending,
      selectedKey,
      isListening,
      selectedKeys,
      dispatch,
    ],
  );

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isRgbPaintMode || isTestMode) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    setDragBox({startX, startY, currX: startX, currY: startY, active: false});
  };

  useEffect(() => {
    if (!dragBox) return;
    const onMove = (e: PointerEvent) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const currX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const currY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      const dist = Math.hypot(currX - dragBox.startX, currY - dragBox.startY);
      setDragBox((prev) =>
        prev ? {...prev, currX, currY, active: prev.active || dist > 6} : null,
      );
    };
    const onUp = () => {
      if (dragBox.active && stageRef.current) {
        const stageRect = stageRef.current.getBoundingClientRect();
        const boxLeft = Math.min(dragBox.startX, dragBox.currX) + stageRect.left;
        const boxRight = Math.max(dragBox.startX, dragBox.currX) + stageRect.left;
        const boxTop = Math.min(dragBox.startY, dragBox.currY) + stageRect.top;
        const boxBottom = Math.max(dragBox.startY, dragBox.currY) + stageRect.top;
        const hits: number[] = [];
        stageRef.current
          .querySelectorAll<HTMLElement>('[data-key-index]')
          .forEach((el) => {
            const kr = el.getBoundingClientRect();
            const intersects =
              kr.right >= boxLeft &&
              kr.left <= boxRight &&
              kr.bottom >= boxTop &&
              kr.top <= boxBottom;
            if (intersects) {
              const id = Number(el.dataset.keyIndex);
              if (Number.isInteger(id)) hits.push(id);
            }
          });
        if (hits.length > 0) {
          dispatch(
            setKeySelection({
              keys: hits,
              primary: hits[0],
              listening: false,
            }),
          );
        }
      }
      setDragBox(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragBox, dispatch]);

  const matrixPressedKeysMapped = useMemo(() => {
    if (!isTestMatrixEnabled || !keyDefinitions || !definition) return [];
    return keyDefinitions.map(
      ({row, col}) =>
        matrixPressedKeys[row * definition.matrix.cols + col],
    );
  }, [isTestMatrixEnabled, keyDefinitions, definition, matrixPressedKeys]);

  const testPressedKeys: TestKeyState[] = useMemo(() => {
    if (isTestMatrixEnabled) {
      return matrixPressedKeysMapped as TestKeyState[];
    }
    const map = globalPressedKeys as Record<number, TestKeyState>;
    const keyCount = CIDOO_QK61_V2_VIA_DEFINITION.layouts.keys.length;
    return Array.from(
      {length: keyCount},
      (_, idx) => map[idx] ?? TestKeyState.Initial,
    );
  }, [isTestMatrixEnabled, matrixPressedKeysMapped, globalPressedKeys]);

  useEffect(() => {
    if (!isTestMode) return;
    let lastHit: number | null = null;
    let changed = false;
    testPressedKeys.forEach((st, idx) => {
      if (st === TestKeyState.KeyDown || st === TestKeyState.KeyUp) {
        if (!testedSetRef.current.has(idx)) {
          testedSetRef.current.add(idx);
          changed = true;
        }
        if (st === TestKeyState.KeyDown) lastHit = idx;
      }
    });
    if (changed || lastHit !== null) {
      onTestedKeysChange?.(new Set(testedSetRef.current), lastHit);
    }
  }, [isTestMode, testPressedKeys, onTestedKeysChange]);

  const testKeys = isTestMatrixEnabled
    ? keyDefinitions
    : CIDOO_QK61_V2_VIA_DEFINITION.layouts.keys;

  const {partitionedKeys} = useMemo(
    () => getKeyboardRowPartitions((testKeys || []) as VIAKey[]),
    [testKeys],
  );

  const partitionedPressedKeys = useMemo(() => {
    if (!isTestMode || !definition) return [];
    if (isTestMatrixEnabled) {
      return partitionedKeys.map((rowArr) =>
        rowArr.map(
          ({row, col}) =>
            (matrixPressedKeys as TestKeyState[])[
              row * definition.matrix.cols + col
            ],
        ),
      );
    }
    let cursor = 0;
    return partitionedKeys.map((rowArr) =>
      rowArr.map(() => {
        const val = testPressedKeys[cursor] ?? TestKeyState.Initial;
        cursor += 1;
        return val;
      }),
    );
  }, [
    isTestMode,
    isTestMatrixEnabled,
    partitionedKeys,
    matrixPressedKeys,
    testPressedKeys,
    definition,
  ]);

  const baseMatrixKeycodes = useMemo(() => {
    if (selectedLayerIndex === 0 || !allLayerKeymaps) return undefined;
    return selectedLayerIndex === 3
      ? allLayerKeymaps[1] ?? allLayerKeymaps[0]
      : allLayerKeymaps[0];
  }, [selectedLayerIndex, allLayerKeymaps]);

  const displayMode = isTestMode
    ? DisplayMode.Test
    : isRgbPaintMode
      ? DisplayMode.ConfigureColors
      : DisplayMode.Configure;

  const layerDefaultLabel = (idx: number) => {
    if (idx === 0) return t('studio.stage.layerDefault0');
    if (idx === 1) return t('studio.stage.layerDefault1');
    if (idx === 2) return t('studio.stage.layerDefault2');
    if (idx === 3) return t('studio.stage.layerDefault3');
    return `${t('Layer')} ${idx}`;
  };

  const commitRename = () => {
    if (renamingLayer !== null) {
      dispatch(setLayerName({layerIndex: renamingLayer, name: renameDraft}));
      setRenamingLayer(null);
      dispatch(enableGlobalHotKeys());
    }
  };

  const selectGroup = (indices: readonly number[]) => {
    dispatch(
      setKeySelection({
        keys: [...indices],
        primary: indices[0] ?? null,
        listening: false,
      }),
    );
  };

  return (
    <StageContainer>
      <StageTopStrip>
        <GroupBar>
          {!isTestMode && (
            <>
              <StudioBtn
                type="button"
                onClick={() => selectGroup(KEY_GROUPS.wasd)}
              >
                {t('studio.stage.groups.wasd')}
              </StudioBtn>
              <StudioBtn
                type="button"
                onClick={() => selectGroup(KEY_GROUPS.mods)}
              >
                {t('studio.stage.groups.mods')}
              </StudioBtn>
              <StudioBtn
                type="button"
                onClick={() => selectGroup(KEY_GROUPS.numbers)}
              >
                {t('studio.stage.groups.numbers')}
              </StudioBtn>
              <StudioBtn
                type="button"
                onClick={() => selectGroup(KEY_GROUPS.letters)}
              >
                {t('studio.stage.groups.letters')}
              </StudioBtn>
              <StudioBtn
                type="button"
                onClick={() => selectGroup(KEY_GROUPS.all)}
              >
                {t('studio.stage.groups.all')}
              </StudioBtn>
              {selectedKeys.length > 0 && (
                <StudioBtn
                  type="button"
                  onClick={() => dispatch(clearSelectedKey())}
                >
                  <FontAwesomeIcon size="xs" icon={faXmark} />
                  <span>{t('studio.stage.groups.clear')}</span>
                </StudioBtn>
              )}
            </>
          )}
        </GroupBar>

        <GroupBar>
          {mode === 'remap' && (
            <>
              {isListening ? (
                <MonoPill
                  $accent
                  style={{cursor: 'pointer'}}
                  onClick={stopListening}
                >
                  <FontAwesomeIcon size="xs" icon={faEarListen} />
                  <span>{t('studio.stage.listening')}</span>
                  <FontAwesomeIcon size="xs" icon={faXmark} />
                </MonoPill>
              ) : selectedKeys.length > 0 ? (
                <StudioBtn
                  type="button"
                  $active
                  onClick={() => dispatch(setListening(true))}
                >
                  <FontAwesomeIcon size="xs" icon={faEarListen} />
                  <span>{t('studio.stage.listenBtn')}</span>
                </StudioBtn>
              ) : (
                <span style={{fontSize: 11.5, color: '#9ca3af'}}>
                  {t('studio.stage.noneSelected')}
                </span>
              )}

              <StudioBtn
                type="button"
                disabled={selectedKey === null}
                $active={swapPending}
                onClick={() => setSwapPending((v) => !v)}
              >
                <FontAwesomeIcon size="xs" icon={faArrowRightArrowLeft} />
                <span>
                  {swapPending
                    ? t('studio.stage.swapping')
                    : t('studio.stage.swap')}
                </span>
              </StudioBtn>

              <StudioBtn
                type="button"
                disabled={undoCount === 0}
                title={t('studio.stage.undo')}
                onClick={() => dispatch(undoKeymap())}
              >
                <FontAwesomeIcon size="xs" icon={faRotateLeft} />
              </StudioBtn>
              <StudioBtn
                type="button"
                disabled={redoCount === 0}
                title={t('studio.stage.redo')}
                onClick={() => dispatch(redoKeymap())}
              >
                <FontAwesomeIcon size="xs" icon={faRotateRight} />
              </StudioBtn>
            </>
          )}

          {mode === 'rgb' && selectedKeys.length > 0 && (
            <MonoPill $accent>
              {t('studio.stage.selectedMany', {count: selectedKeys.length})}
            </MonoPill>
          )}
        </GroupBar>
      </StageTopStrip>

      <CanvasArea
        ref={stageRef}
        onPointerDown={handleCanvasPointerDown}
        onClick={(e) => {
          if (e.target === stageRef.current && !dragBox?.active) {
            dispatch(clearSelectedKey());
          }
        }}
      >
        {containerDimensions && definition && (
          <KeyboardCanvas
            definition={
              isTestMode && !isTestMatrixEnabled
                ? CIDOO_QK61_V2_VIA_DEFINITION
                : definition
            }
            keys={
              isTestMode
                ? (testKeys as VIAKey[])
                : (keyDefinitions as VIAKey[])
            }
            matrixKeycodes={
              isTestMode && !isTestMatrixEnabled
                ? QK61_TEST_KEYCODES
                : currentMatrixKeycodes
            }
            baseMatrixKeycodes={isTestMode ? undefined : baseMatrixKeycodes}
            pressedKeys={isTestMode ? testPressedKeys : undefined}
            selectedKey={selectedKey ?? undefined}
            selectedKeys={isTestMode ? undefined : selectedKeys}
            isListening={mode === 'remap' && isListening}
            layerHighlightEnabled={
              mode === 'rgb' ? layerHighlightEnabled : false
            }
            keyColors={
              isRgbPaintMode ? (perKeyPattern as number[][]) : undefined
            }
            selectable={!isTestMode}
            mode={displayMode}
            containerDimensions={containerDimensions}
            onKeyClick={handleKeyClick}
            onKeycapPointerDown={
              isRgbPaintMode
                ? (_e, idx) => {
                    paintDragRef.current = true;
                    paintKeyAt(idx);
                  }
                : undefined
            }
            onKeycapPointerOver={
              isRgbPaintMode
                ? (_e, idx) => {
                    if (paintDragRef.current) paintKeyAt(idx);
                  }
                : undefined
            }
          />
        )}

        {dragBox?.active && (
          <MarqueeBox
            style={{
              left: Math.min(dragBox.startX, dragBox.currX),
              top: Math.min(dragBox.startY, dragBox.currY),
              width: Math.abs(dragBox.currX - dragBox.startX),
              height: Math.abs(dragBox.currY - dragBox.startY),
            }}
          />
        )}

        {isTestMode && testSounds.isEnabled && partitionedPressedKeys.length > 0 && (
          <TestKeyboardSounds pressedKeys={partitionedPressedKeys} />
        )}
      </CanvasArea>

      <LayerDock>
        <LayerTabs>
          {Array.from({length: numberOfLayers}, (_, idx) => {
            const label = layerNames[idx] || layerDefaultLabel(idx);
            const active = selectedLayerIndex === idx;
            return renamingLayer === idx ? (
              <RenameField
                key={idx}
                value={renameDraft}
                autoFocus
                maxLength={18}
                onFocus={() => dispatch(disableGlobalHotKeys())}
                onChange={(e) => setRenameDraft(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') {
                    setRenamingLayer(null);
                    dispatch(enableGlobalHotKeys());
                  }
                }}
              />
            ) : (
              <LayerTab
                key={idx}
                type="button"
                $active={active}
                onClick={() => dispatch(setLayer(idx))}
                onDoubleClick={() => {
                  setRenameDraft(label);
                  setRenamingLayer(idx);
                }}
              >
                <span style={{fontFamily: 'var(--font-mono)', opacity: 0.78}}>
                  L{idx}
                </span>
                <span>{label}</span>
              </LayerTab>
            );
          })}

          <StudioBtn
            type="button"
            title={t('studio.stage.renameLayer')}
            onClick={() => {
              const cur =
                layerNames[selectedLayerIndex] ||
                layerDefaultLabel(selectedLayerIndex);
              setRenameDraft(cur);
              setRenamingLayer(selectedLayerIndex);
            }}
          >
            <FontAwesomeIcon size="xs" icon={faPen} />
          </StudioBtn>
        </LayerTabs>

        <GroupBar style={{position: 'relative'}}>
          <span style={{fontSize: 11.5, color: '#9ca3af', marginRight: 4}}>
            {selectedLayerIndex === 0
              ? t('studio.stage.layerHintBase')
              : t('studio.stage.layerHintSecondary')}
          </span>

          <StudioBtn
            type="button"
            title={t('studio.stage.copyLayerFrom')}
            onClick={() => setCopyMenuOpen((v) => !v)}
          >
            <FontAwesomeIcon size="xs" icon={faCopy} />
            <span>{t('studio.stage.copyLayerFrom')}</span>
          </StudioBtn>

          {copyMenuOpen && (
            <div
              style={{
                position: 'absolute',
                bottom: 'calc(100% + 6px)',
                right: 0,
                background: '#171b24',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 8,
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                zIndex: 40,
                boxShadow: '0 12px 28px rgba(0,0,0,0.48)',
              }}
            >
              {Array.from({length: numberOfLayers}, (_, i) => i)
                .filter((i) => i !== selectedLayerIndex)
                .map((i) => (
                  <StudioBtn
                    key={i}
                    type="button"
                    style={{justifyContent: 'flex-start', border: 'none'}}
                    onClick={() => {
                      dispatch(copyLayerToCurrent(i));
                      setCopyMenuOpen(false);
                    }}
                  >
                    <FontAwesomeIcon size="xs" icon={faCheck} style={{opacity: 0}} />
                    L{i} · {layerNames[i] || layerDefaultLabel(i)}
                  </StudioBtn>
                ))}
            </div>
          )}

          {isOffline && (
            <StudioBtn
              type="button"
              title={t('studio.stage.resetLayer')}
              onClick={() => dispatch(resetOfflineLayerToDefault())}
            >
              <FontAwesomeIcon size="xs" icon={faRotateLeft} />
              <span>{t('Reset')}</span>
            </StudioBtn>
          )}
        </GroupBar>
      </LayerDock>
    </StageContainer>
  );
};
