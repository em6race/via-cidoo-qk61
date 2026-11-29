import React, {useState, useEffect} from 'react';
import styled from 'styled-components';
import {ConfigureBasePane} from './pane';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {isVIADefinitionV3, VIADefinitionV2, VIADefinitionV3} from '@the-via/reader';
import {Grid, Row, IconContainer, MenuCell} from './grid';
import * as Keycode from './configure-panes/keycode';
import * as Macros from './configure-panes/macros';
import * as SaveLoad from './configure-panes/save-load';
import {makeCustomMenus} from './configure-panes/custom/menu-generator';
import {DeviceConnectHub} from './connect-hub';
import {useAppSelector} from 'src/store/hooks';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {
  getLoadProgress,
  getNumberOfLayers,
  setConfigureKeyboardIsSelectable,
} from 'src/store/keymapSlice';
import {useDispatch} from 'react-redux';
import {
  redoKeymap,
  undoKeymap,
} from 'src/store/keymapSlice';
import {getV3MenuComponents} from 'src/store/menusSlice';
import {getIsMacroFeatureSupported} from 'src/store/macrosSlice';
import {useTranslation} from 'react-i18next';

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

export const ConfigurePane = () => {
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const loadProgress = useAppSelector(getLoadProgress);

  const showLoader = !selectedDefinition || loadProgress !== 1;

  return showLoader ? (
    <DeviceConnectHub />
  ) : (
    <ConfigureBasePane>
      <ConfigureGrid />
    </ConfigureBasePane>
  );
};

const Rows = [
  Keycode,
  Macros,
  SaveLoad,
  ...makeCustomMenus([]),
];

const getRowsForKeyboard = (): typeof Rows => {
  const showMacros = useAppSelector(getIsMacroFeatureSupported);
  const v3Menus = useAppSelector(getV3MenuComponents);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const numberOfLayers = useAppSelector(getNumberOfLayers);

  if (!selectedDefinition || !isVIADefinitionV3(selectedDefinition)) {
    return [];
  }

  return [
    ...filterInferredRows(showMacros, numberOfLayers, [
      Keycode,
      Macros,
      SaveLoad,
    ]),
    ...v3Menus,
  ];
};

const filterInferredRows = (
  showMacros: boolean,
  numberOfLayers: number,
  rows: typeof Rows,
): typeof Rows => {
  const removeList: typeof Rows = [];

  if (numberOfLayers === 0) {
    removeList.push(Keycode, SaveLoad);
  }

  if (!showMacros) {
    removeList.push(Macros);
  }

  return rows.filter((row) => !removeList.includes(row)) as typeof Rows;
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
