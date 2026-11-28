import React, {FC, useContext} from 'react';
import {CIDOO_QK61_V2_VIA_DEFINITION} from 'src/config/cidoo-qk61-v2';
import {isOfflineDevicePath} from 'src/utils/offline-studio';
import {Pane} from './pane';
import styled from 'styled-components';
import {PROTOCOL_GAMMA} from '../../utils/keyboard-api';
import {ControlRow, Label, Detail, SpanOverflowCell} from './grid';
import {AccentSlider} from '../inputs/accent-slider';
import {AccentButton} from '../inputs/accent-button';
import {useDispatch} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {getSelectedConnectedDevice} from 'src/store/devicesSlice';
import {
  getSelectedDefinition,
  getSelectedKeyDefinitions,
} from 'src/store/definitionsSlice';
import {
  getIsTestMatrixEnabled,
  setTestMatrixEnabled,
  getTestKeyboardSoundsSettings,
  setTestKeyboardSoundsSettings,
} from 'src/store/settingsSlice';
import {useProgress} from '@react-three/drei';
import {AccentSelect} from '../inputs/accent-select';
import {AccentRange} from '../inputs/accent-range';
import {TestKeyboardSoundsMode} from '../void/test-keyboard-sounds';
import {useTranslation} from 'react-i18next';

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 16px 20px 24px;
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 100%;
  max-width: 840px;
  margin: 0 auto;
`;

const TestPane = styled(Pane)`
  display: flex;
  flex: 1;
  min-height: 0;
  width: 100%;
  flex-direction: column;
`;

export const TestContext = React.createContext([
  {clearTestKeys: () => {}},
  (...a: any[]) => {},
] as const);

export const Test: FC = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const keyDefinitions = useAppSelector(getSelectedKeyDefinitions);
  const isTestMatrixEnabled = useAppSelector(getIsTestMatrixEnabled);
  const testKeyboardSoundsSettings = useAppSelector(
    getTestKeyboardSoundsSettings,
  );

  const [testContextObj] = useContext(TestContext);
  const {progress} = useProgress();

  const hasTestMatrixDevice =
    selectedDevice &&
    !isOfflineDevicePath(selectedDevice.path) &&
    selectedDefinition &&
    keyDefinitions;
  const canUseMatrixState =
    hasTestMatrixDevice && PROTOCOL_GAMMA <= selectedDevice.protocol;

  const testDefinition = isTestMatrixEnabled
    ? selectedDefinition
    : CIDOO_QK61_V2_VIA_DEFINITION;

  if (!testDefinition || typeof testDefinition === 'string') {
    return null;
  }

  const waveformOptions = [
    {
      label: t('Sine'),
      value: 'sine',
    },
    {
      label: t('Triangle'),
      value: 'triangle',
    },
    {
      label: t('Sawtooth'),
      value: 'sawtooth',
    },
    {
      label: t('Square'),
      value: 'square',
    },
  ];
  const waveformDefaultValue = waveformOptions.find(
    (opt) => opt.value === testKeyboardSoundsSettings.waveform,
  );

  const modeOptions = [
    {
      label: t('Wicki-Hayden'),
      value: TestKeyboardSoundsMode.WickiHayden,
    },
    {
      label: t('Chromatic'),
      value: TestKeyboardSoundsMode.Chromatic,
    },
    {
      label: t('Random'),
      value: TestKeyboardSoundsMode.Random,
    },
  ];
  const modeDefaultValue = modeOptions.find(
    (opt) => opt.value === testKeyboardSoundsSettings.mode,
  );

  return progress !== 100 ? null : (
    <TestPane>
      <ScrollArea>
        <Container>
          <ControlRow>
            <Label>{t('Reset Keyboard')}</Label>
            <Detail>
              <AccentButton onClick={testContextObj.clearTestKeys}>
                {t('Reset')}
              </AccentButton>
            </Detail>
          </ControlRow>
          {canUseMatrixState && selectedDefinition ? (
            <ControlRow>
              <Label>{t('Test Matrix')}</Label>
              <Detail>
                <AccentSlider
                  isChecked={isTestMatrixEnabled}
                  onChange={(val) => {
                    dispatch(setTestMatrixEnabled(val));
                    testContextObj.clearTestKeys();
                  }}
                />
              </Detail>
            </ControlRow>
          ) : null}
          <ControlRow>
            <Label>{t('Key Sounds')}</Label>
            <Detail>
              <AccentSlider
                isChecked={testKeyboardSoundsSettings.isEnabled}
                onChange={(val) => {
                  dispatch(
                    setTestKeyboardSoundsSettings({
                      isEnabled: val,
                    }),
                  );
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Volume')}</Label>
            <Detail>
              <AccentRange
                max={100}
                min={0}
                value={testKeyboardSoundsSettings.volume}
                onChange={(value: number) => {
                  dispatch(
                    setTestKeyboardSoundsSettings({
                      volume: value,
                    }),
                  );
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Transpose')}</Label>
            <Detail>
              <AccentRange
                max={24}
                min={-24}
                value={testKeyboardSoundsSettings.transpose}
                onChange={(value: number) => {
                  dispatch(
                    setTestKeyboardSoundsSettings({
                      transpose: value,
                    }),
                  );
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Waveform')}</Label>
            <Detail>
              <AccentSelect
                isSearchable={false}
                value={waveformDefaultValue}
                options={waveformOptions}
                onChange={(option: any) => {
                  option &&
                    dispatch(
                      setTestKeyboardSoundsSettings({
                        waveform: option.value,
                      }),
                    );
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Mode')}</Label>
            <Detail>
              <AccentSelect
                isSearchable={false}
                defaultValue={modeDefaultValue}
                options={modeOptions}
                onChange={(option: any) => {
                  option &&
                    dispatch(
                      setTestKeyboardSoundsSettings({
                        mode: option.value,
                      }),
                    );
                }}
              />
            </Detail>
          </ControlRow>
        </Container>
      </ScrollArea>
    </TestPane>
  );
};
