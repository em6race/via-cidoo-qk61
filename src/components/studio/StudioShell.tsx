import React, {useCallback, useEffect, useState} from 'react';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {getLoadProgress} from 'src/store/keymapSlice';
import {activateOfflineStudio} from 'src/store/devicesThunks';
import {getIsOfflineDeviceSelected} from 'src/store/devicesSlice';
import {
  getSelectedStudioTelemetry,
  loadStudioBehaviorsFromDevice,
  updateShowKeyPainter,
} from 'src/store/menusSlice';
import {TopBar} from './TopBar';
import {LeftRail} from './LeftRail';
import {KeyboardStage} from './KeyboardStage';
import {UtilityDrawers} from './UtilityDrawers';
import {RemapInspector} from './inspectors/RemapInspector';
import {RgbInspector} from './inspectors/RgbInspector';
import {MacrosInspector} from './inspectors/MacrosInspector';
import {ProfilesInspector} from './inspectors/ProfilesInspector';
import {TesterInspector} from './inspectors/TesterInspector';
import {StudioBody, StudioViewport} from './StudioStyles';
import type {StudioMode, UtilityDrawer} from './StudioTypes';

export const StudioShell: React.FC = () => {
  const dispatch = useAppDispatch();
  const definition = useAppSelector(getSelectedDefinition);
  const loadProgress = useAppSelector(getLoadProgress);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const telemetry = useAppSelector(getSelectedStudioTelemetry);

  const [mode, setMode] = useState<StudioMode>('remap');
  const [utilityDrawer, setUtilityDrawer] = useState<UtilityDrawer>(null);
  const [testedCount, setTestedCount] = useState(0);
  const [lastKeyIdx, setLastKeyIdx] = useState<number | null>(null);
  const [testResetSignal, setTestResetSignal] = useState(0);

  // Immediately hydrate Offline Draft if no live device loaded yet so 61-key canvas renders instantly
  useEffect(() => {
    if (!definition || loadProgress !== 1) {
      dispatch(activateOfflineStudio());
    }
  }, [definition, loadProgress, dispatch]);

  // Hydrate v3 timing / TD / combo slots once connected device telemetry reports v3
  useEffect(() => {
    if (!isOffline && telemetry?.v3Supported) {
      void dispatch(loadStudioBehaviorsFromDevice());
    }
  }, [isOffline, telemetry?.v3Supported, dispatch]);

  // Ensure key painter turns off when leaving RGB Studio
  useEffect(() => {
    if (mode !== 'rgb') {
      dispatch(updateShowKeyPainter(false));
    }
  }, [mode, dispatch]);

  const handleTestedKeysChange = useCallback(
    (tested: Set<number>, lastIdx: number | null) => {
      setTestedCount(tested.size);
      if (lastIdx !== null) setLastKeyIdx(lastIdx);
    },
    [],
  );

  const handleResetTest = useCallback(() => {
    setTestedCount(0);
    setLastKeyIdx(null);
    setTestResetSignal((n) => n + 1);
  }, []);

  const lastKeyLabel =
    lastKeyIdx !== null && definition?.layouts.keys[lastKeyIdx]
      ? `#${lastKeyIdx + 1}`
      : null;

  return (
    <StudioViewport>
      <TopBar
        activeUtility={utilityDrawer}
        onToggleUtility={setUtilityDrawer}
      />

      <StudioBody>
        <LeftRail mode={mode} onChangeMode={setMode} />

        <KeyboardStage
          mode={mode}
          onTestedKeysChange={handleTestedKeysChange}
          testResetSignal={testResetSignal}
        />

        {mode === 'remap' && <RemapInspector />}
        {mode === 'rgb' && <RgbInspector />}
        {mode === 'macros' && <MacrosInspector />}
        {mode === 'profiles' && <ProfilesInspector />}
        {mode === 'tester' && (
          <TesterInspector
            testedCount={testedCount}
            lastKeyLabel={lastKeyLabel}
            onResetTest={handleResetTest}
          />
        )}
      </StudioBody>

      <UtilityDrawers
        active={utilityDrawer}
        onClose={() => setUtilityDrawer(null)}
      />
    </StudioViewport>
  );
};
