import {useState} from 'react';
import {Pane} from './pane';
import styled from 'styled-components';
import {ControlRow, Label, Detail, SpanOverflowCell} from './grid';
import {AccentSlider} from '../inputs/accent-slider';
import {useDispatch} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {
  getShowDesignTab,
  getShowConsoleTab,
  getDisableFastRemap,
  getShowSliderValuesMode,
  toggleCreatorMode,
  toggleConsoleTab,
  toggleFastRemap,
  updateShowSliderValuesMode,
  getThemeMode,
  toggleThemeMode,
  getThemeName,
  updateThemeName,
  getRenderMode,
  updateRenderMode,
  getStageHeight,
  updateStageHeight,
} from 'src/store/settingsSlice';
import {AccentSelect} from '../inputs/accent-select';
import {THEMES} from 'src/utils/themes';
import {getSelectedConnectedDevice} from 'src/store/devicesSlice';
import {ErrorMessage} from '../styled';
import {webGLIsAvailable} from 'src/utils/test-webgl';
import {useTranslation} from 'react-i18next';
import {AccentButton} from '../inputs/accent-button';

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 24px 20px 32px;
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 100%;
  max-width: 840px;
  margin: 0 auto;
`;

const SectionHeader = styled.h3`
  width: 100%;
  max-width: 840px;
  margin: 24px 0 8px;
  padding: 0 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color_label);
  box-sizing: border-box;

  &:first-child {
    margin-top: 0;
  }
`;

const DiagnosticContainer = styled(Container)`
  margin-top: 8px;
`;

const SettingsErrorMessage = styled(ErrorMessage)`
  margin: 0;
  font-size: 13px;
`;

export const Settings = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const showDesignTab = useAppSelector(getShowDesignTab);
  const showConsoleTab = useAppSelector(getShowConsoleTab);
  const disableFastRemap = useAppSelector(getDisableFastRemap);
  const ShowSliderValuesMode = useAppSelector(getShowSliderValuesMode);
  const themeMode = useAppSelector(getThemeMode);
  const themeName = useAppSelector(getThemeName);
  const renderMode = useAppSelector(getRenderMode);
  const stageHeight = useAppSelector(getStageHeight);
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);

  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const themeSelectOptions = Object.keys(THEMES).map((k) => ({
    label: t(k.replaceAll('_', ' ')),
    value: k,
  }));
  const themeDefaultValue = themeSelectOptions.find(
    (opt) => opt.value === themeName,
  );

  const ShowSliderModeOptions = webGLIsAvailable
    ? [
        {
          label: t('Slider Only'),
          value: 'Slider Only',
        },
        {
          label: t('Slider & Show Value'),
          value: 'Slider & Show Value',
        },
        {
          label: t('Slider & Input Field'),
          value: 'Slider & Input Field',
        },
      ]
    : [{label: t('Slider Only'), value: 'Slider Only'}];
  const showSliderModeDefaultValue = ShowSliderModeOptions.find(
    (opt) => opt.value === ShowSliderValuesMode,
  );

  const renderModeOptions = webGLIsAvailable
    ? [
        {
          label: t('2D'),
          value: '2D',
        },
        {
          label: t('3D'),
          value: '3D',
        },
      ]
    : [{label: t('2D'), value: '2D'}];
  const renderModeDefaultValue = renderModeOptions.find(
    (opt) => opt.value === renderMode,
  );
  return (
    <Pane>
      <ScrollArea>
        <Container>
          <SectionHeader>{t('Appearance & Layout')}</SectionHeader>
          <ControlRow>
            <Label>{t('Light Mode')}</Label>
            <Detail>
              <AccentSlider
                onChange={() => dispatch(toggleThemeMode())}
                isChecked={themeMode === 'light'}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Keycap Theme')}</Label>
            <Detail>
              <AccentSelect
                defaultValue={themeDefaultValue}
                options={themeSelectOptions}
                onChange={(option: any) => {
                  option && dispatch(updateThemeName(option.value));
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Render Mode')}</Label>
            <Detail>
              <AccentSelect
                value={renderModeDefaultValue}
                options={renderModeOptions}
                onChange={(option: any) => {
                  option && dispatch(updateRenderMode(option.value));
                }}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Keyboard Stage Height')}</Label>
            <Detail>
              <AccentButton
                disabled={stageHeight === null}
                onClick={() => dispatch(updateStageHeight(null))}
              >
                {stageHeight === null
                  ? t('Auto')
                  : `${t('Reset')} (${stageHeight}px)`}
              </AccentButton>
            </Detail>
          </ControlRow>

          <SectionHeader>{t('Workspace & Controls')}</SectionHeader>
          <ControlRow>
            <Label>{t('Show Design tab')}</Label>
            <Detail>
              <AccentSlider
                onChange={() => dispatch(toggleCreatorMode())}
                isChecked={showDesignTab}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Show HID Console tab')}</Label>
            <Detail>
              <AccentSlider
                onChange={() => dispatch(toggleConsoleTab())}
                isChecked={showConsoleTab}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Fast Key Mapping')}</Label>
            <Detail>
              <AccentSlider
                onChange={() => dispatch(toggleFastRemap())}
                isChecked={!disableFastRemap}
              />
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Slider Mode')}</Label>
            <Detail>
              <AccentSelect
                defaultValue={showSliderModeDefaultValue}
                options={ShowSliderModeOptions}
                onChange={(option: any) => {
                  option && dispatch(updateShowSliderValuesMode(option.value));
                }}
              />
            </Detail>
          </ControlRow>

          <SectionHeader>{t('Diagnostics')}</SectionHeader>
          <ControlRow>
            <Label>{t('Show Diagnostic Information')}</Label>

            <Detail>
              {selectedDevice ? (
                <AccentSlider
                  onChange={() => setShowDiagnostics(!showDiagnostics)}
                  isChecked={showDiagnostics}
                />
              ) : (
                <SettingsErrorMessage>
                  {t('Requires connected device')}
                </SettingsErrorMessage>
              )}
            </Detail>
          </ControlRow>
        </Container>
        {showDiagnostics && selectedDevice ? (
          <DiagnosticContainer>
            <ControlRow>
              <Label>{t('VIA Firmware Protocol')}</Label>
              <Detail>{selectedDevice.protocol}</Detail>
            </ControlRow>
          </DiagnosticContainer>
        ) : null}
      </ScrollArea>
    </Pane>
  );
};
