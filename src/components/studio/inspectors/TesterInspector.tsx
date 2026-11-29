import React, {useEffect, useRef, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faRotateLeft, faVial, faVolumeHigh} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getIsOfflineDeviceSelected} from 'src/store/devicesSlice';
import {getSelectedStudioTelemetry} from 'src/store/menusSlice';
import {
  getIsTestMatrixEnabled,
  getStudioBehaviors,
  getTestKeyboardSoundsSettings,
  setTestKeyboardSoundsSettings,
  setTestMatrixEnabled,
} from 'src/store/settingsSlice';
import {
  Card,
  CardHeader,
  CardTitle,
  InspectorHeader,
  InspectorRoot,
  InspectorScroll,
  InspectorTitle,
  MonoPill,
  MutedText,
  PrimaryBtn,
  RowWrap,
  SelectInput,
  SpaceBetween,
  StudioBtn,
} from '../StudioStyles';
import {TestKeyboardSoundsMode} from 'src/components/void/test-keyboard-sounds';

const SliderTrack = styled.input`
  width: 100%;
  accent-color: #3b82f6;
  cursor: pointer;
`;

export const TesterInspector: React.FC<{
  testedCount: number;
  lastKeyLabel: string | null;
  onResetTest: () => void;
}> = ({testedCount, lastKeyLabel, onResetTest}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const isMatrixEnabled = useAppSelector(getIsTestMatrixEnabled);
  const soundSettings = useAppSelector(getTestKeyboardSoundsSettings);
  const telemetry = useAppSelector(getSelectedStudioTelemetry);
  const behaviors = useAppSelector(getStudioBehaviors);

  const [lastTapHoldMs, setLastTapHoldMs] = useState<number | null>(null);
  const [minRepeatGapMs, setMinRepeatGapMs] = useState<number | null>(null);
  const downAtRef = useRef<Map<string, number>>(new Map());
  const prevDownAtRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const now = performance.now();
      downAtRef.current.set(e.code, now);
      const prev = prevDownAtRef.current.get(e.code);
      if (prev !== undefined) {
        const gap = Math.max(0, Math.round(now - prev));
        setMinRepeatGapMs((cur) => (cur === null ? gap : Math.min(cur, gap)));
      }
      prevDownAtRef.current.set(e.code, now);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const start = downAtRef.current.get(e.code);
      if (start !== undefined) {
        downAtRef.current.delete(e.code);
        setLastTapHoldMs(Math.max(0, Math.round(performance.now() - start)));
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, []);

  const handleReset = () => {
    downAtRef.current.clear();
    prevDownAtRef.current.clear();
    setLastTapHoldMs(null);
    setMinRepeatGapMs(null);
    onResetTest();
  };

  const activeDebounceMode = telemetry?.v4Supported
    ? telemetry.debounceMode
    : (behaviors.debounceMode ?? 0);
  const activeDebounceMs = telemetry?.v4Supported
    ? telemetry.debounceMs
    : (behaviors.debounceMs ?? 5);

  return (
    <InspectorRoot>
      <InspectorHeader>
        <InspectorTitle>
          <FontAwesomeIcon size="xs" icon={faVial} style={{color: '#60a5fa'}} />
          <span>{t('studio.tester.title')}</span>
        </InspectorTitle>
        <MonoPill $accent>{testedCount} / 61</MonoPill>
      </InspectorHeader>

      <InspectorScroll>
        <Card>
          <RowWrap>
            <StudioBtn
              type="button"
              style={{flex: 1}}
              $active={!isMatrixEnabled}
              onClick={() => dispatch(setTestMatrixEnabled(false))}
            >
              {t('studio.tester.modeOs')}
            </StudioBtn>
            <StudioBtn
              type="button"
              style={{flex: 1}}
              disabled={isOffline}
              $active={isMatrixEnabled}
              onClick={() => dispatch(setTestMatrixEnabled(true))}
            >
              {t('studio.tester.modeMatrix')}
            </StudioBtn>
          </RowWrap>
          <MutedText>
            {isMatrixEnabled
              ? t('studio.tester.hintMatrix')
              : t('studio.tester.hintOs')}
          </MutedText>
        </Card>

        <Card>
          <SpaceBetween>
            <MutedText>{t('studio.tester.testedCount')}</MutedText>
            <MonoPill $accent style={{fontSize: 13}}>
              {testedCount} / 61
            </MonoPill>
          </SpaceBetween>
          <SpaceBetween>
            <MutedText>{t('studio.tester.lastKey')}</MutedText>
            <MonoPill>{lastKeyLabel || '—'}</MonoPill>
          </SpaceBetween>
          <SpaceBetween>
            <MutedText>{t('studio.tester.lastTapHold')}</MutedText>
            <MonoPill>
              {lastTapHoldMs !== null ? `${lastTapHoldMs} ms` : '—'}
            </MonoPill>
          </SpaceBetween>
          <SpaceBetween>
            <MutedText>{t('studio.tester.minGap')}</MutedText>
            <MonoPill
              style={
                minRepeatGapMs !== null && minRepeatGapMs < 35
                  ? {color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.45)'}
                  : undefined
              }
            >
              {minRepeatGapMs !== null ? `${minRepeatGapMs} ms` : '—'}
            </MonoPill>
          </SpaceBetween>
          <SpaceBetween>
            <MutedText>{t('studio.tester.activeDebounce')}</MutedText>
            <MonoPill $accent>
              {activeDebounceMode === 1 ? 'Sym Defer' : 'Asym Eager'} ·{' '}
              {activeDebounceMs} ms
            </MonoPill>
          </SpaceBetween>
          <PrimaryBtn type="button" onClick={handleReset}>
            <FontAwesomeIcon size="xs" icon={faRotateLeft} />
            <span>{t('studio.tester.reset')}</span>
          </PrimaryBtn>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <FontAwesomeIcon size="xs" icon={faVolumeHigh} />
              <span>{t('Key Sounds')}</span>
            </CardTitle>
            <StudioBtn
              type="button"
              $active={soundSettings.isEnabled}
              style={{height: 25, padding: '0 9px', fontSize: 11}}
              onClick={() =>
                dispatch(
                  setTestKeyboardSoundsSettings({
                    isEnabled: !soundSettings.isEnabled,
                  }),
                )
              }
            >
              {soundSettings.isEnabled ? t('Yes') : t('No')}
            </StudioBtn>
          </CardHeader>

          <div>
            <SpaceBetween style={{marginBottom: 3}}>
              <MutedText>{t('Volume')}</MutedText>
              <MonoPill>{soundSettings.volume}%</MonoPill>
            </SpaceBetween>
            <SliderTrack
              type="range"
              min={0}
              max={100}
              value={soundSettings.volume}
              onChange={(e) =>
                dispatch(
                  setTestKeyboardSoundsSettings({volume: Number(e.target.value)}),
                )
              }
            />
          </div>

          <div>
            <SpaceBetween style={{marginBottom: 3}}>
              <MutedText>{t('Transpose')}</MutedText>
              <MonoPill>{soundSettings.transpose}</MonoPill>
            </SpaceBetween>
            <SliderTrack
              type="range"
              min={-24}
              max={24}
              value={soundSettings.transpose}
              onChange={(e) =>
                dispatch(
                  setTestKeyboardSoundsSettings({
                    transpose: Number(e.target.value),
                  }),
                )
              }
            />
          </div>

          <SpaceBetween>
            <MutedText>{t('Waveform')}</MutedText>
            <SelectInput
              style={{width: 140}}
              value={soundSettings.waveform}
              onChange={(e) =>
                dispatch(
                  setTestKeyboardSoundsSettings({
                    waveform: e.target.value as OscillatorType,
                  }),
                )
              }
            >
              <option value="sine">{t('Sine')}</option>
              <option value="triangle">{t('Triangle')}</option>
              <option value="sawtooth">{t('Sawtooth')}</option>
              <option value="square">{t('Square')}</option>
            </SelectInput>
          </SpaceBetween>

          <SpaceBetween>
            <MutedText>{t('Mode')}</MutedText>
            <SelectInput
              style={{width: 140}}
              value={soundSettings.mode}
              onChange={(e) =>
                dispatch(
                  setTestKeyboardSoundsSettings({
                    mode: Number(e.target.value) as TestKeyboardSoundsMode,
                  }),
                )
              }
            >
              <option value={TestKeyboardSoundsMode.WickiHayden}>
                {t('Wicki-Hayden')}
              </option>
              <option value={TestKeyboardSoundsMode.Chromatic}>
                {t('Chromatic')}
              </option>
              <option value={TestKeyboardSoundsMode.Random}>
                {t('Random')}
              </option>
            </SelectInput>
          </SpaceBetween>
        </Card>
      </InspectorScroll>
    </InspectorRoot>
  );
};
