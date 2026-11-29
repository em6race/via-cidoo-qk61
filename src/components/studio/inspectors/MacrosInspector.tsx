import React, {useCallback, useEffect, useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBolt,
  faCircle,
  faClock,
  faFloppyDisk,
  faRotateLeft,
  faSquare,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getSelectedConnectedDevice,
  getSelectedKeyboardAPI,
} from 'src/store/devicesSlice';
import {getSelectedKeycodesVersion} from 'src/store/firmwareSlice';
import {
  getExpressions,
  getIsDelaySupported,
  getMacroBufferSize,
  getMacroCount,
  saveMacros,
} from 'src/store/macrosSlice';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getMacroEditorSettings,
  getMacroMetaMap,
  setMacroEditorSettings,
  setMacroMeta,
} from 'src/store/settingsSlice';
import {getKeycodes, IKeycode} from 'src/utils/key';
import {getMacroAPI} from 'src/utils/macro-api';
import {
  convertCharacterTaps,
  convertToCharacterStreams,
  expressionToSequence,
  foldKeydownKeyupKeys,
  mergeConsecutiveWaits,
  sequenceToExpression,
  trimLastWait,
} from 'src/utils/macro-api/macro-api.common';
import {
  GroupedKeycodeSequenceAction,
  OptimizedKeycodeSequence,
  RawKeycodeSequence,
  RawKeycodeSequenceAction,
} from 'src/utils/macro-api/types';
import {pipeline} from 'src/utils/pipeline';
import {useKeycodeRecorder} from 'src/utils/use-keycode-recorder';
import {
  Card,
  CardHeader,
  CardTitle,
  InputField,
  InspectorHeader,
  InspectorRoot,
  InspectorScroll,
  InspectorTitle,
  MonoPill,
  MutedText,
  PrimaryBtn,
  RowWrap,
  SpaceBetween,
  StudioBtn,
  SubTabBar,
  SubTabBtn,
} from '../StudioStyles';

const SlotGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 4px;
`;

const SlotChip = styled.button<{$active: boolean; $filled: boolean}>`
  height: 27px;
  border-radius: 6px;
  border: 1px solid
    ${(p) => (p.$active ? '#3b82f6' : 'rgba(255, 255, 255, 0.08)')};
  background: ${(p) =>
    p.$active
      ? '#2563eb'
      : p.$filled
        ? 'rgba(59, 130, 246, 0.12)'
        : '#12151c'};
  color: ${(p) => (p.$active ? '#ffffff' : p.$filled ? '#93c5fd' : '#9ca3af')};
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    border-color: rgba(59, 130, 246, 0.6);
  }
`;

const StepsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 2px;
`;

const StepRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 7px;
  background: #12151c;
  border: 1px solid rgba(255, 255, 255, 0.08);
`;

const ScriptArea = styled.textarea`
  width: 100%;
  min-height: 150px;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0b0d10;
  color: #f3f4f6;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  resize: vertical;
  outline: none;

  &:focus {
    border-color: #3b82f6;
  }
`;

const FooterBar = styled.div`
  padding: 10px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: #13161d;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
`;

const KeycodeMap = getKeycodes()
  .flatMap((m) => m.keycodes)
  .reduce((acc, k) => ({...acc, [k.code]: k}), {} as Record<string, IKeycode>);

const optimizeSequence = (seq: RawKeycodeSequence): OptimizedKeycodeSequence =>
  pipeline(
    seq,
    convertCharacterTaps,
    trimLastWait,
    mergeConsecutiveWaits,
    foldKeydownKeyupKeys,
    convertToCharacterStreams,
  );

export const MacrosInspector: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const connectedDevice = useAppSelector(getSelectedConnectedDevice);
  const api = useAppSelector(getSelectedKeyboardAPI);
  const keycodesVersion = useAppSelector(getSelectedKeycodesVersion);
  const macroExpressions = useAppSelector(getExpressions);
  const macroCount = useAppSelector(getMacroCount) || 16;
  const bufferSize = useAppSelector(getMacroBufferSize) || 338;
  const ast = useAppSelector((state) => state.macros.ast);
  const isDelaySupported = useAppSelector(getIsDelaySupported);
  const macroMetaMap = useAppSelector(getMacroMetaMap);
  const {smartOptimizeEnabled, recordDelaysEnabled} = useAppSelector(
    getMacroEditorSettings,
  );

  const [selectedMacro, setSelectedMacro] = useState(0);
  const [viewMode, setViewMode] = useState<'timeline' | 'script'>('timeline');
  const [isRecording, setIsRecording] = useState(false);
  const [uniformDelayMs, setUniformDelayMs] = useState(50);

  const savedExpression = macroExpressions[selectedMacro] || '';
  const [draftExpr, setDraftExpr] = useState(savedExpression);

  const currentMeta = macroMetaMap[selectedMacro] || {name: '', note: ''};
  const [macroName, setMacroName] = useState(currentMeta.name || '');
  const [macroNote, setMacroNote] = useState(currentMeta.note || '');

  const [recordedSeq, setRecordedSeq] = useKeycodeRecorder(
    isRecording,
    recordDelaysEnabled && isDelaySupported,
  );

  useEffect(() => {
    setDraftExpr(savedExpression);
  }, [savedExpression, selectedMacro]);

  useEffect(() => {
    setMacroName(currentMeta.name || '');
    setMacroNote(currentMeta.note || '');
  }, [selectedMacro, currentMeta.name, currentMeta.note]);

  useEffect(() => {
    if (!isRecording) return;
    setDraftExpr(sequenceToExpression(recordedSeq as OptimizedKeycodeSequence));
  }, [isRecording, recordedSeq]);

  const bytesUsed = useMemo(() => {
    if (!connectedDevice) return 0;
    try {
      const macroApi = getMacroAPI(
        connectedDevice.protocol,
        keycodesVersion,
        api as any,
      );
      return macroApi?.rawKeycodeSequencesToMacroBytes(ast).length ?? 0;
    } catch {
      return 0;
    }
  }, [connectedDevice, keycodesVersion, api, ast]);

  const parsedSteps = useMemo<OptimizedKeycodeSequence>(
    () => expressionToSequence(draftExpr),
    [draftExpr],
  );

  const commitMeta = (name: string, note: string) => {
    dispatch(setMacroMeta({macroIndex: selectedMacro, meta: {name, note}}));
  };

  const toggleRecording = useCallback(async () => {
    if (!isRecording) {
      dispatch(disableGlobalHotKeys());
      try {
        await (navigator as any).keyboard?.lock?.();
      } catch {
        // full lock optional outside fullscreen
      }
      setRecordedSeq([]);
      setDraftExpr('');
      setIsRecording(true);
    } else {
      try {
        (navigator as any).keyboard?.unlock?.();
      } catch {
        // ignore unlock
      }
      dispatch(enableGlobalHotKeys());
      setIsRecording(false);
      const next = smartOptimizeEnabled
        ? optimizeSequence(recordedSeq)
        : recordedSeq;
      setDraftExpr(sequenceToExpression(next as OptimizedKeycodeSequence));
    }
  }, [isRecording, recordedSeq, smartOptimizeEnabled, dispatch, setRecordedSeq]);

  const deleteStepAt = (idx: number) => {
    const next = parsedSteps.filter((_, i) => i !== idx);
    setDraftExpr(sequenceToExpression(next));
  };

  const updateStepDelayAt = (idx: number, ms: number) => {
    const clamped = Math.max(1, Math.min(9999, Math.round(ms) || 1));
    const next = parsedSteps.map((item, i) =>
      i === idx && item[0] === RawKeycodeSequenceAction.Delay
        ? ([RawKeycodeSequenceAction.Delay, clamped] as [
            RawKeycodeSequenceAction,
            number,
          ])
        : item,
    );
    setDraftExpr(sequenceToExpression(next));
  };

  const applyUniformDelay = () => {
    const clamped = Math.max(1, Math.min(9999, Math.round(uniformDelayMs) || 50));
    const hasExistingDelays = parsedSteps.some(
      (s) => s[0] === RawKeycodeSequenceAction.Delay,
    );
    let next: OptimizedKeycodeSequence;
    if (hasExistingDelays) {
      next = parsedSteps.map((s) =>
        s[0] === RawKeycodeSequenceAction.Delay
          ? [RawKeycodeSequenceAction.Delay, clamped]
          : s,
      );
    } else {
      next = [];
      parsedSteps.forEach((s, i) => {
        next.push(s);
        if (i < parsedSteps.length - 1) {
          next.push([RawKeycodeSequenceAction.Delay, clamped]);
        }
      });
    }
    setDraftExpr(sequenceToExpression(next));
  };

  const insertUniformDelay = () => {
    const clamped = Math.max(1, Math.min(9999, Math.round(uniformDelayMs) || 50));
    const next: OptimizedKeycodeSequence = [
      ...parsedSteps,
      [RawKeycodeSequenceAction.Delay, clamped],
    ];
    setDraftExpr(sequenceToExpression(next));
  };

  const saveDraft = () => {
    if (!connectedDevice) return;
    const nextList = macroExpressions.map((oldVal, i) =>
      i === selectedMacro ? draftExpr : oldVal,
    );
    dispatch(saveMacros(connectedDevice, nextList));
  };

  const clearCurrentMacro = () => {
    if (!connectedDevice) return;
    setDraftExpr('');
    const nextList = macroExpressions.map((oldVal, i) =>
      i === selectedMacro ? '' : oldVal,
    );
    dispatch(saveMacros(connectedDevice, nextList));
  };

  const formatStepDesc = (item: OptimizedKeycodeSequence[number]) => {
    const [act, arg] = item;
    if (act === RawKeycodeSequenceAction.CharacterStream) {
      return {tag: 'TXT', val: `"${String(arg)}"`};
    }
    if (act === GroupedKeycodeSequenceAction.Chord) {
      const names = (arg as string[]).map(
        (k) => KeycodeMap[k]?.name || k.replace('KC_', ''),
      );
      return {tag: 'CHORD', val: names.join(' + ')};
    }
    const kcName =
      KeycodeMap[String(arg)]?.name || String(arg).replace('KC_', '');
    if (act === RawKeycodeSequenceAction.Down) return {tag: 'DOWN', val: kcName};
    if (act === RawKeycodeSequenceAction.Up) return {tag: 'UP', val: kcName};
    return {tag: 'TAP', val: kcName};
  };

  const hasChanges = draftExpr !== savedExpression;

  return (
    <InspectorRoot>
      <InspectorHeader>
        <InspectorTitle>
          <FontAwesomeIcon size="xs" icon={faBolt} style={{color: '#60a5fa'}} />
          <span>{t('Macros')}</span>
        </InspectorTitle>
        <MonoPill>
          {bytesUsed} / {bufferSize} B
        </MonoPill>
      </InspectorHeader>

      <SubTabBar>
        <SubTabBtn
          type="button"
          $active={viewMode === 'timeline'}
          onClick={() => setViewMode('timeline')}
        >
          {t('studio.macros.timelineView')}
        </SubTabBtn>
        <SubTabBtn
          type="button"
          $active={viewMode === 'script'}
          onClick={() => setViewMode('script')}
        >
          {t('studio.macros.scriptView')}
        </SubTabBtn>
      </SubTabBar>

      <InspectorScroll>
        <Card>
          <SlotGrid>
            {Array.from({length: macroCount}, (_, i) => (
              <SlotChip
                key={i}
                type="button"
                $active={selectedMacro === i}
                $filled={Boolean(macroExpressions[i])}
                title={macroMetaMap[i]?.name || `M${i}`}
                onClick={() => {
                  if (!isRecording) setSelectedMacro(i);
                }}
              >
                M{i}
              </SlotChip>
            ))}
          </SlotGrid>

          <RowWrap>
            <InputField
              type="text"
              value={macroName}
              placeholder={t('studio.macros.namePlaceholder')}
              style={{flex: 1}}
              onFocus={() => dispatch(disableGlobalHotKeys())}
              onBlur={() => {
                dispatch(enableGlobalHotKeys());
                commitMeta(macroName, macroNote);
              }}
              onChange={(e) => setMacroName(e.target.value)}
            />
          </RowWrap>
          <InputField
            type="text"
            value={macroNote}
            placeholder={t('studio.macros.notePlaceholder')}
            onFocus={() => dispatch(disableGlobalHotKeys())}
            onBlur={() => {
              dispatch(enableGlobalHotKeys());
              commitMeta(macroName, macroNote);
            }}
            onChange={(e) => setMacroNote(e.target.value)}
          />
        </Card>

        {viewMode === 'timeline' ? (
          <>
            <Card>
              <RowWrap>
                <PrimaryBtn
                  type="button"
                  style={{
                    flex: 1,
                    background: isRecording ? '#dc2626' : '#2563eb',
                    borderColor: isRecording ? '#ef4444' : '#3b82f6',
                  }}
                  onClick={toggleRecording}
                >
                  <FontAwesomeIcon
                    size="xs"
                    icon={isRecording ? faSquare : faCircle}
                  />
                  <span>
                    {isRecording
                      ? t('Stop Recording')
                      : t('Record Keystrokes')}
                  </span>
                </PrimaryBtn>
              </RowWrap>

              <RowWrap>
                <StudioBtn
                  type="button"
                  disabled={!isDelaySupported}
                  $active={recordDelaysEnabled && isDelaySupported}
                  style={{height: 25, padding: '0 8px', fontSize: 11}}
                  onClick={() =>
                    dispatch(
                      setMacroEditorSettings({
                        recordDelaysEnabled: !recordDelaysEnabled,
                      }),
                    )
                  }
                >
                  <FontAwesomeIcon size="xs" icon={faClock} />
                  <span>{t('Record Delays')}</span>
                </StudioBtn>
                <StudioBtn
                  type="button"
                  $active={smartOptimizeEnabled}
                  style={{height: 25, padding: '0 8px', fontSize: 11}}
                  onClick={() =>
                    dispatch(
                      setMacroEditorSettings({
                        smartOptimizeEnabled: !smartOptimizeEnabled,
                      }),
                    )
                  }
                >
                  {t('Use Smart Optimization')}
                </StudioBtn>
              </RowWrap>
            </Card>

            <Card>
              <SpaceBetween>
                <CardTitle>{t('studio.macros.uniformDelay')}</CardTitle>
                <MonoPill>{uniformDelayMs} ms</MonoPill>
              </SpaceBetween>
              <RowWrap>
                <InputField
                  type="number"
                  min={1}
                  max={9999}
                  value={uniformDelayMs}
                  style={{width: 74, fontFamily: 'var(--font-mono)'}}
                  onFocus={() => dispatch(disableGlobalHotKeys())}
                  onBlur={() => dispatch(enableGlobalHotKeys())}
                  onChange={(e) =>
                    setUniformDelayMs(Math.max(1, Number(e.target.value) || 1))
                  }
                />
                <StudioBtn
                  type="button"
                  disabled={parsedSteps.length === 0 || isRecording}
                  onClick={applyUniformDelay}
                >
                  {t('studio.macros.applyUniform')}
                </StudioBtn>
                <StudioBtn
                  type="button"
                  disabled={isRecording}
                  onClick={insertUniformDelay}
                >
                  {t('studio.macros.insertDelay')}
                </StudioBtn>
              </RowWrap>
            </Card>

            <Card>
              {parsedSteps.length === 0 ? (
                <MutedText>{t('studio.macros.stepsEmpty')}</MutedText>
              ) : (
                <StepsContainer>
                  {parsedSteps.map((step, idx) => {
                    if (step[0] === RawKeycodeSequenceAction.Delay) {
                      return (
                        <StepRow key={idx}>
                          <RowWrap>
                            <MonoPill>WAIT</MonoPill>
                            <InputField
                              type="number"
                              min={1}
                              max={9999}
                              value={Number(step[1])}
                              style={{
                                width: 68,
                                height: 24,
                                fontFamily: 'var(--font-mono)',
                              }}
                              onFocus={() => dispatch(disableGlobalHotKeys())}
                              onBlur={() => dispatch(enableGlobalHotKeys())}
                              onChange={(e) =>
                                updateStepDelayAt(idx, Number(e.target.value))
                              }
                            />
                            <MutedText>ms</MutedText>
                          </RowWrap>
                          <StudioBtn
                            type="button"
                            disabled={isRecording}
                            style={{height: 24, padding: '0 7px'}}
                            onClick={() => deleteStepAt(idx)}
                          >
                            <FontAwesomeIcon size="xs" icon={faXmark} />
                          </StudioBtn>
                        </StepRow>
                      );
                    }
                    const info = formatStepDesc(step);
                    return (
                      <StepRow key={idx}>
                        <RowWrap>
                          <MonoPill $accent>{info.tag}</MonoPill>
                          <span
                            style={{
                              fontSize: 12,
                              color: '#f3f4f6',
                              fontFamily: 'var(--font-mono)',
                            }}
                          >
                            {info.val}
                          </span>
                        </RowWrap>
                        <StudioBtn
                          type="button"
                          disabled={isRecording}
                          style={{height: 24, padding: '0 7px'}}
                          onClick={() => deleteStepAt(idx)}
                        >
                          <FontAwesomeIcon size="xs" icon={faXmark} />
                        </StudioBtn>
                      </StepRow>
                    );
                  })}
                </StepsContainer>
              )}
            </Card>
          </>
        ) : (
          <Card>
            <ScriptArea
              value={draftExpr}
              placeholder="{+KC_LCTL}{KC_C}{-KC_LCTL}{50}{KC_V}"
              onFocus={() => dispatch(disableGlobalHotKeys())}
              onBlur={() => dispatch(enableGlobalHotKeys())}
              onChange={(e) => setDraftExpr(e.target.value)}
            />
            <MutedText>
              {t('Enter text directly, or wrap')} {'{KC_ENT}, {50}'}
            </MutedText>
          </Card>
        )}
      </InspectorScroll>

      <FooterBar>
        <StudioBtn
          type="button"
          $danger
          disabled={!draftExpr && !savedExpression}
          onClick={clearCurrentMacro}
        >
          <FontAwesomeIcon size="xs" icon={faTrash} />
          <span>{t('Delete Macro')}</span>
        </StudioBtn>
        <RowWrap>
          <StudioBtn
            type="button"
            disabled={!hasChanges}
            onClick={() => setDraftExpr(savedExpression)}
          >
            <FontAwesomeIcon size="xs" icon={faRotateLeft} />
          </StudioBtn>
          <PrimaryBtn
            type="button"
            disabled={!hasChanges || isRecording}
            onClick={saveDraft}
          >
            <FontAwesomeIcon size="xs" icon={faFloppyDisk} />
            <span>{t('Save Changes')}</span>
          </PrimaryBtn>
        </RowWrap>
      </FooterBar>
    </InspectorRoot>
  );
};
