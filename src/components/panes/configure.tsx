import React, {useState, useEffect} from 'react';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import styled from 'styled-components';
import ChippyLoader from '../chippy-loader';
import LoadingText from '../loading-text';
import {CenterPane, ConfigureBasePane} from './pane';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  CustomFeaturesV2,
  getLightingDefinition,
  isVIADefinitionV2,
  isVIADefinitionV3,
  VIADefinitionV2,
  VIADefinitionV3,
} from '@the-via/reader';
import {Grid, Row, IconContainer, MenuCell} from './grid';
import * as Keycode from './configure-panes/keycode';
import * as Lighting from './configure-panes/lighting';
import * as Macros from './configure-panes/macros';
import * as SaveLoad from './configure-panes/save-load';
import * as Layouts from './configure-panes/layouts';
import * as RotaryEncoder from './configure-panes/custom/satisfaction75';
import {makeCustomMenus} from './configure-panes/custom/menu-generator';
import {AccentButton, AccentButtonLarge} from '../inputs/accent-button';
import {useAppSelector, useAppDispatch} from 'src/store/hooks';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {
  getLoadProgress,
  getNumberOfLayers,
  setConfigureKeyboardIsSelectable,
} from 'src/store/keymapSlice';
import {useDispatch} from 'react-redux';
import {
  activateOfflineStudio,
  reloadConnectedDevices,
} from 'src/store/devicesThunks';
import {
  redoKeymap,
  undoKeymap,
} from 'src/store/keymapSlice';
import {getV3MenuComponents} from 'src/store/menusSlice';
import {getIsMacroFeatureSupported} from 'src/store/macrosSlice';
import {getConnectedDevices, getSupportedIds} from 'src/store/devicesSlice';
import {isElectron} from 'src/utils/running-context';
import {getRenderMode, getSelectedTheme} from 'src/store/settingsSlice';
import {useTranslation} from 'react-i18next';
import {Link} from 'wouter';

const MenuContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const SidebarLabel = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 760px) {
    display: none;
  }
`;

const LoaderHint = styled.p`
  margin: 0;
  max-width: 440px;
  text-align: center;
  font-size: 14px;
  line-height: 1.5;
  color: var(--color_label);
`;

const LoaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
`;

const SecondaryActionLarge = styled(AccentButton)`
  height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
`;

const SecondaryLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  font-weight: 500;
  opacity: 1;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_outside-accent);
  }
`;

const Rows = [
  Keycode,
  Macros,
  Layouts,
  Lighting,
  SaveLoad,
  RotaryEncoder,
  ...makeCustomMenus([]),
];

function getCustomPanes(customFeatures: CustomFeaturesV2[]) {
  if (
    customFeatures.find((feature) => feature === CustomFeaturesV2.RotaryEncoder)
  ) {
    return [RotaryEncoder];
  }

  return [];
}

const getRowsForKeyboard = (): typeof Rows => {
  const showMacros = useAppSelector(getIsMacroFeatureSupported);
  const v3Menus = useAppSelector(getV3MenuComponents);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const numberOfLayers = useAppSelector(getNumberOfLayers);

  if (!selectedDefinition) {
    return [];
  } else if (isVIADefinitionV2(selectedDefinition)) {
    return getRowsForKeyboardV2(selectedDefinition, showMacros, numberOfLayers);
  } else if (isVIADefinitionV3(selectedDefinition)) {
    return [
      ...filterInferredRows(selectedDefinition, showMacros, numberOfLayers, [
        Keycode,
        Layouts,
        Macros,
        SaveLoad,
      ]),
      ...v3Menus,
    ];
  } else {
    return [];
  }
};

const filterInferredRows = (
  selectedDefinition: VIADefinitionV3 | VIADefinitionV2,
  showMacros: boolean,
  numberOfLayers: number,
  rows: typeof Rows,
): typeof Rows => {
  const {layouts} = selectedDefinition;
  let removeList: typeof Rows = [];

  if (
    !(layouts.optionKeys && Object.entries(layouts.optionKeys).length !== 0)
  ) {
    removeList = [...removeList, Layouts];
  }

  if (numberOfLayers === 0) {
    removeList = [...removeList, Keycode, SaveLoad];
  }

  if (!showMacros) {
    removeList = [...removeList, Macros];
  }

  let filteredRows = rows.filter(
    (row) => !removeList.includes(row),
  ) as typeof Rows;

  return filteredRows;
};

const getRowsForKeyboardV2 = (
  selectedDefinition: VIADefinitionV2,
  showMacros: boolean,
  numberOfLayers: number,
): typeof Rows => {
  let rows: typeof Rows = [Keycode, Layouts, Macros, SaveLoad];

  if (isVIADefinitionV2(selectedDefinition)) {
    const {lighting, customFeatures} = selectedDefinition;
    const {supportedLightingValues} = getLightingDefinition(lighting);

    if (supportedLightingValues.length !== 0) {
      rows = [...rows, Lighting];
    }

    if (customFeatures) {
      rows = [...rows, ...getCustomPanes(customFeatures)];
    }
  }

  return filterInferredRows(
    selectedDefinition,
    showMacros,
    numberOfLayers,
    rows,
  );
};

const Loader: React.FC<{
  loadProgress: number;
  selectedDefinition: VIADefinitionV2 | VIADefinitionV3 | null;
}> = (props) => {
  const {t} = useTranslation();
  const {loadProgress, selectedDefinition} = props;
  const dispatch = useAppDispatch();
  const theme = useAppSelector(getSelectedTheme);

  const connectedDevices = useAppSelector(getConnectedDevices);
  const supportedIds = useAppSelector(getSupportedIds);
  const noSupportedIds = !Object.values(supportedIds).length;
  const noConnectedDevices = !Object.values(connectedDevices).length;
  const [showButton, setShowButton] = useState<boolean>(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!selectedDefinition) {
        setShowButton(true);
      }
    }, 3000);

    return () => clearTimeout(timeout);
  }, [selectedDefinition]);

  return (
    <LoaderPane>
      <ChippyLoader
        theme={theme}
        width={128}
        progress={loadProgress || null}
      />

      {(showButton || noConnectedDevices) && !noSupportedIds && !isElectron ? (
        <>
          <LoaderActions>
            <AccentButtonLarge onClick={() => dispatch(reloadConnectedDevices())}>
              <span>{t('Authorize device')}</span>
              <FontAwesomeIcon size="sm" icon={faPlus} />
            </AccentButtonLarge>
            <SecondaryActionLarge
              onClick={() => dispatch(activateOfflineStudio())}
            >
              <span>Offline Studio (QK61 V2)</span>
            </SecondaryActionLarge>
          </LoaderActions>
          <LoaderHint>
            {t(
              'Connect your QMK/VIA keyboard via USB or 2.4G and authorize it, or open Manual and Firmware',
            )}
          </LoaderHint>
          <LoaderActions>
            <SecondaryLink to="/firmware">{t('Firmware')}</SecondaryLink>
            <SecondaryLink to="/manual">{t('Manual')}</SecondaryLink>
            <SecondaryLink to="/test">{t('Key Tester')}</SecondaryLink>
          </LoaderActions>
        </>
      ) : (
        <LoadingText isSearching={!selectedDefinition} />
      )}
    </LoaderPane>
  );
};

const LoaderPane = styled(CenterPane)`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  min-height: 0;
`;

export const ConfigurePane = () => {
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const loadProgress = useAppSelector(getLoadProgress);
  const renderMode = useAppSelector(getRenderMode);

  const showLoader = !selectedDefinition || loadProgress !== 1;

  return showLoader ? (
    renderMode === '2D' ? (
      <Loader
        selectedDefinition={selectedDefinition || null}
        loadProgress={loadProgress}
      />
    ) : null
  ) : (
    <ConfigureBasePane>
      <ConfigureGrid />
    </ConfigureBasePane>
  );
};

const ConfigureGrid = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();

  const [selectedRow, setRow] = useState(0);
  const KeyboardRows = getRowsForKeyboard();
  const SelectedPane = KeyboardRows[selectedRow]?.Pane;
  const selectedTitle = KeyboardRows[selectedRow]?.Title;

  useEffect(() => {
    if (selectedTitle !== 'Keymap') {
      dispatch(setConfigureKeyboardIsSelectable(false));
    } else {
      dispatch(setConfigureKeyboardIsSelectable(true));
    }
  }, [selectedTitle]);

  useEffect(() => {
    const handleUndoRedo = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          dispatch(redoKeymap() as any);
        } else {
          dispatch(undoKeymap() as any);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        dispatch(redoKeymap() as any);
      }
    };
    window.addEventListener('keydown', handleUndoRedo);
    return () => window.removeEventListener('keydown', handleUndoRedo);
  }, [dispatch]);

  return (
    <Grid>
      <MenuCell style={{pointerEvents: 'all'}}>
        <MenuContainer>
          {(KeyboardRows || []).map(
            ({Icon, Title}: {Icon: any; Title: string}, idx: number) => (
              <Row
                key={idx}
                onClick={(_) => setRow(idx)}
                $selected={selectedRow === idx}
                title={t(Title)}
              >
                <IconContainer>
                  <Icon />
                </IconContainer>
                <SidebarLabel>{t(Title)}</SidebarLabel>
              </Row>
            ),
          )}
        </MenuContainer>
      </MenuCell>

      {SelectedPane && <SelectedPane />}
    </Grid>
  );
};
