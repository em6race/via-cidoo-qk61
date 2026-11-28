import {useState, FC, useRef, Dispatch, DragEvent, useMemo} from 'react';
import {Pane} from './pane';
import styled from 'styled-components';
import {ErrorMessage} from '../styled';
import {AccentSelect} from '../inputs/accent-select';
import {AccentSlider} from '../inputs/accent-slider';
import {AccentUploadButton} from '../inputs/accent-upload-button';
import Layouts from '../Layouts';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCircleInfo, faUpload, faXmark} from '@fortawesome/free-solid-svg-icons';
import {
  keyboardDefinitionV2ToVIADefinitionV2,
  isVIADefinitionV2,
  isKeyboardDefinitionV2,
  keyboardDefinitionV3ToVIADefinitionV3,
  isVIADefinitionV3,
  isKeyboardDefinitionV3,
  DefinitionVersionMap,
  BuiltInKeycodeModule,
  VIADefinitionV2,
  VIADefinitionV3,
} from '@the-via/reader';
import type {DefinitionVersion} from '@the-via/reader';
import {resolveDefinitionName} from 'src/utils/definition-name';
import {
  ControlRow,
  Label,
  SubLabel,
  Detail,
  IndentedControlRow,
  SpanOverflowCell,
} from './grid';
import {useDispatch} from 'react-redux';
import {selectDevice, ensureSupportedIds} from 'src/store/devicesSlice';
import {reloadConnectedDevices} from 'src/store/devicesThunks';
import {useAppSelector} from 'src/store/hooks';
import {
  getCustomDefinitions,
  loadCustomDefinitions,
  storeCustomDefinitions,
  unloadCustomDefinition,
} from 'src/store/definitionsSlice';
import {
  getSelectedDefinitionIndex,
  getShowMatrix,
  updateSelectedDefinitionIndex,
  updateSelectedOptionKeys,
  updateShowMatrix,
} from 'src/store/designSlice';
import {IconButtonUnfilledContainer} from '../inputs/icon-button';
import {formatNumberAsHex} from 'src/utils/format';
import {
  getDesignDefinitionVersion,
  updateDesignDefinitionVersion,
} from 'src/store/settingsSlice';
import {useTranslation} from 'react-i18next';

const DesignErrorMessage = styled(ErrorMessage)`
  margin: 0;
  font-size: 13px;
`;

const DesignWarningMessage = styled(ErrorMessage)`
  margin: 0;
  font-size: 13px;
  color: var(--color_warning);
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 100%;
  max-width: 840px;
  margin: 0 auto;
`;

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 24px 20px 32px;
`;

const InfoBanner = styled.div`
  width: 100%;
  max-width: 840px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 12px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  color: var(--color_label-highlighted);
  font-size: 13px;
  line-height: 1.45;
`;

const InfoContent = styled.span`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const DesignPane = styled(Pane)`
  display: flex;
  flex: 1;
  min-height: 0;
  width: 100%;
  flex-direction: column;
`;

const UploadIcon = styled.div`
  height: 144px;
  width: 100%;
  max-width: 840px;
  cursor: pointer;
  border-radius: 12px;
  border: 1px dashed var(--border_color_icon);
  background: var(--bg_menu);
  margin: 0 0 16px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  justify-content: center;
  color: var(--color_label);
  font-size: 14px;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_control);
    color: var(--color_label-highlighted);

    svg {
      color: var(--color_accent-text, var(--color_accent));
    }
  }

  svg {
    color: var(--color_muted, var(--color_label));
    font-size: 28px;
    transition: color 140ms var(--ease-out);
  }
`;

const MonoId = styled.span`
  font-family: var(--font-mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--color_label);
`;

const makeReaderPromise = (file: File): Promise<[string, string]> => {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (!reader.result) return rej();
      res([file.name, reader.result.toString()]);
    };
    reader.onerror = rej;
    reader.onabort = rej;
    reader.readAsBinaryString(file);
  });
};

const isVIADefinition = (
  definition: VIADefinitionV2 | VIADefinitionV3 | null | undefined,
): definition is VIADefinitionV2 | VIADefinitionV3 => {
  return isVIADefinitionV2(definition) || isVIADefinitionV3(definition);
};

const formatDefinitionError = (
  fileName: string,
  error: {
    instancePath?: string;
    dataPath?: string;
    schemaPath?: string;
    keyword?: string;
    message?: string;
  },
) => {
  if (error.keyword === 'not' && error.schemaPath === '#/allOf/0/not') {
    return `${fileName} keycodes: qmk_lighting cannot be combined with explicit QMK lighting keycode modules`;
  }

  const path = error.instancePath || error.dataPath;
  return `${fileName} ${path ? path + ': ' : 'Object: '}${error.message}`;
};

const STANDARD_LIGHTING_MENU_IDS = [
  'qmk_rgblight',
  'qmk_backlight_rgblight',
  'qmk_rgb_matrix',
  'qmk_backlight',
];

const getDefinitionWarnings = (
  definition: VIADefinitionV2 | VIADefinitionV3,
) => {
  if ('lighting' in definition) {
    return [];
  }

  const modules = definition.keycodes ?? [];
  const menuIds = definition.menus.filter(
    (menu): menu is string => typeof menu === 'string',
  );
  const warnings: string[] = [];

  if (
    modules.includes(BuiltInKeycodeModule.QMKLighting) &&
    !menuIds.some((menuId) => STANDARD_LIGHTING_MENU_IDS.includes(menuId))
  ) {
    warnings.push(
      'This definition uses qmk_lighting, but its lighting subsystem cannot be determined from standardized menus. On VIA protocol 13, both UG_* and RM_* keycodes will be shown. Consider using an explicit QMK lighting keycode module.',
    );
  }

  const hasBacklightRGBLightModule = modules.includes(
    BuiltInKeycodeModule.QMKBacklightRGBLightKeycodes,
  );
  const hasRGBLightModule =
    hasBacklightRGBLightModule ||
    modules.includes(BuiltInKeycodeModule.QMKRGBLightKeycodes);
  const hasRGBMatrixModule = modules.includes(
    BuiltInKeycodeModule.QMKRGBMatrixKeycodes,
  );
  const hasRGBLightMenu =
    menuIds.includes('qmk_rgblight') ||
    menuIds.includes('qmk_backlight_rgblight');
  const hasRGBMatrixMenu = menuIds.includes('qmk_rgb_matrix');
  const hasSubsystemMismatch =
    (hasRGBLightMenu && hasRGBMatrixModule && !hasRGBLightModule) ||
    (hasRGBMatrixMenu && hasRGBLightModule && !hasRGBMatrixModule);

  if (hasSubsystemMismatch) {
    warnings.push(
      'The selected QMK lighting keycode module does not match the standardized lighting menu. Verify whether this keyboard uses RGBLight or RGB Matrix.',
    );
  }

  return warnings;
};

function importDefinitions(
  files: File[],
  version: DefinitionVersion,
  dispatch: Dispatch<any>,
  setErrors: (errors: string[]) => void,
) {
  Promise.all(files.map(makeReaderPromise)).then((results) => {
    let errors: string[] = [];
    setErrors([]);
    const definitions = results
      .map(([fileName, result]) => {
        if (errors.length > 0) {
          return null;
        }
        try {
          const res = JSON.parse(result.toString());
          const isValid =
            version === 'v2'
              ? isKeyboardDefinitionV2(res) || isVIADefinitionV2(res)
              : isKeyboardDefinitionV3(res) || isVIADefinitionV3(res);
          if (isValid) {
            const definition =
              version === 'v2'
                ? isVIADefinitionV2(res)
                  ? res
                  : keyboardDefinitionV2ToVIADefinitionV2(res)
                : isVIADefinitionV3(res)
                  ? res
                  : keyboardDefinitionV3ToVIADefinitionV3(res);
            return definition;
          } else {
            errors = (
              version === 'v2'
                ? isKeyboardDefinitionV2.errors ||
                  isVIADefinitionV2.errors ||
                  []
                : isKeyboardDefinitionV3.errors ||
                  isVIADefinitionV3.errors ||
                  []
            ).map((e) => formatDefinitionError(fileName, e));
          }
        } catch (err: any) {
          if (err.name) {
            errors.push(`${err.name}: ${err.message}`);
          } else {
            errors.push(`${err}`);
          }
        }
      })
      .filter(isVIADefinition);

    if (errors.length) {
      setErrors(errors);
    } else {
      dispatch(loadCustomDefinitions({definitions, version}));
      dispatch(storeCustomDefinitions({definitions, version}));
      dispatch(
        ensureSupportedIds({
          productIds: definitions.map((d) => d.vendorProductId),
          version,
        }),
      );
      dispatch(selectDevice(null));
      dispatch(reloadConnectedDevices());
    }
  });
}

function onDrop(
  evt: DragEvent<HTMLElement>,
  version: DefinitionVersion,
  dispatch: Dispatch<any>,
  setErrors: (errors: string[]) => void,
) {
  evt.preventDefault();
  const {dataTransfer} = evt;
  if (dataTransfer?.items) {
    const items = Array.from(dataTransfer.items)
      .filter((item) => {
        return item.kind === 'file' && item.type === 'application/json';
      })
      .map((item) => item.getAsFile())
      .filter((item) => item !== null);
    if (items.length) {
      importDefinitions(items as File[], version, dispatch, setErrors);
    }
  }
}

export const DesignTab: FC = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const localDefinitions = Object.values(useAppSelector(getCustomDefinitions));
  const definitionVersion = useAppSelector(getDesignDefinitionVersion);
  const selectedDefinitionIndex = useAppSelector(getSelectedDefinitionIndex);
  const showMatrix = useAppSelector(getShowMatrix);
  const [errors, setErrors] = useState<string[]>([]);
  const [showInfoBanner, setShowInfoBanner] = useState(
    () => sessionStorage.getItem('hideDesignWarning') !== '1',
  );
  const versionDefinitions: DefinitionVersionMap[] = useMemo(
    () =>
      localDefinitions.filter(
        (definitionMap) => definitionMap[definitionVersion],
      ),
    [localDefinitions, definitionVersion],
  );

  const options = versionDefinitions.map((definitionMap, index) => ({
    label: resolveDefinitionName(definitionMap[definitionVersion].name),
    value: index.toString(),
  }));

  const definition =
    versionDefinitions[selectedDefinitionIndex] &&
    versionDefinitions[selectedDefinitionIndex][definitionVersion];
  const definitionWarnings = useMemo(
    () => (definition ? getDefinitionWarnings(definition) : []),
    [definition],
  );
  const uploadButton = useRef<HTMLInputElement>();
  return (
    <DesignPane
      onDragOver={(evt: DragEvent) => {
        evt.dataTransfer.effectAllowed = 'copyMove';
        evt.dataTransfer.dropEffect = 'none';
        evt.preventDefault();
        evt.stopPropagation();
      }}
    >
      <ScrollArea>
        <Container>
          {showInfoBanner && (
            <InfoBanner>
              <InfoContent>
                <FontAwesomeIcon
                  icon={faCircleInfo}
                  color="var(--color_accent-text, var(--color_accent))"
                />
                <span>
                  {t(
                    'Sideload a keyboard definition JSON file provided by your keyboard manufacturer or for local development',
                  )}
                </span>
              </InfoContent>
              <IconButtonUnfilledContainer
                onClick={() => {
                  sessionStorage.setItem('hideDesignWarning', '1');
                  setShowInfoBanner(false);
                }}
                aria-label="Dismiss info"
              >
                <FontAwesomeIcon size="sm" icon={faXmark} />
              </IconButtonUnfilledContainer>
            </InfoBanner>
          )}
          {!definition && (
            <UploadIcon
              onClick={() => {
                uploadButton.current && uploadButton.current.click();
              }}
              onDrop={(evt) =>
                onDrop(evt, definitionVersion, dispatch, setErrors)
              }
              onDragOver={(evt) => {
                evt.dataTransfer.effectAllowed = 'copyMove';
                evt.dataTransfer.dropEffect = 'copy';
                evt.preventDefault();
                evt.stopPropagation();
              }}
            >
              <FontAwesomeIcon icon={faUpload} />
              <span>
                {t('Drop a VIA keyboard JSON file here or click to browse')}
              </span>
            </UploadIcon>
          )}
          <ControlRow>
            <Label>{t('Load Draft Definition')}</Label>
            <Detail>
              <AccentUploadButton
                multiple
                inputRef={uploadButton}
                onLoad={(files) => {
                  importDefinitions(
                    Array.from(files),
                    definitionVersion,
                    dispatch,
                    setErrors,
                  );
                }}
              >
                {t('Load')}
              </AccentUploadButton>
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Use V2 definitions (deprecated)')}</Label>
            <Detail>
              <AccentSlider
                isChecked={definitionVersion === 'v2'}
                onChange={(val) =>
                  dispatch(updateDesignDefinitionVersion(val ? 'v2' : 'v3'))
                }
              />
            </Detail>
          </ControlRow>
          {definition && (
            <>
              <ControlRow>
                <Label>{t('Shown Keyboard Definition')}</Label>
                <Detail>
                  <AccentSelect
                    onChange={(option: any) => {
                      dispatch(updateSelectedOptionKeys([]));

                      if (option) {
                        dispatch(updateSelectedDefinitionIndex(+option.value));
                      }
                    }}
                    value={options[selectedDefinitionIndex]}
                    options={options}
                  />
                </Detail>
              </ControlRow>
            </>
          )}
          {definition && (
            <Layouts
              definition={definition}
              onLayoutChange={(newSelectedOptionKeys) => {
                dispatch(updateSelectedOptionKeys(newSelectedOptionKeys));
              }}
            />
          )}
          {definition && (
            <ControlRow>
              <Label>{t('Show Matrix')}</Label>
              <Detail>
                <AccentSlider
                  isChecked={showMatrix}
                  onChange={(val) => {
                    dispatch(updateShowMatrix(val));
                  }}
                />
              </Detail>
            </ControlRow>
          )}
          {errors.map((error: string) => (
            <IndentedControlRow key={error}>
              <DesignErrorMessage>{error}</DesignErrorMessage>
            </IndentedControlRow>
          ))}
          {definitionWarnings.map((warning) => (
            <IndentedControlRow key={warning}>
              <DesignWarningMessage>{warning}</DesignWarningMessage>
            </IndentedControlRow>
          ))}
          <ControlRow>
            <Label>{t('Draft Definitions')}</Label>
            <Detail>
              {Object.values(versionDefinitions).length}{' '}
              {t('definitions').toLowerCase()}
            </Detail>
          </ControlRow>
          {versionDefinitions.map((definition) => {
            return (
              <IndentedControlRow
                key={`${definitionVersion}-${definition[definitionVersion].vendorProductId}`}
              >
                <SubLabel>
                  {resolveDefinitionName(definition[definitionVersion].name)}
                </SubLabel>
                <Detail>
                  <MonoId>
                    {formatNumberAsHex(
                      definition[definitionVersion].vendorProductId,
                      8,
                    )}
                  </MonoId>
                  <IconButtonUnfilledContainer
                    onClick={() => {
                      dispatch(
                        unloadCustomDefinition({
                          id: definition[definitionVersion].vendorProductId,
                          version: definitionVersion,
                        }),
                      );
                    }}
                    aria-label="Remove definition"
                  >
                    <FontAwesomeIcon icon={faXmark} size="sm" />
                  </IconButtonUnfilledContainer>
                </Detail>
              </IndentedControlRow>
            );
          })}
        </Container>
      </ScrollArea>
    </DesignPane>
  );
};
