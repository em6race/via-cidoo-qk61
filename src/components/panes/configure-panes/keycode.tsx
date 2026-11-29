import {FC, useState, useEffect, useMemo} from 'react';
import styled from 'styled-components';
import {Button} from '../../inputs/button';
import {KeycodeModal} from '../../inputs/custom-keycode-modal';
import {title, component} from '../../icons/keyboard';
import {
  CustomKeyBuilder,
  usePhysicalKeyCapture,
} from './custom-key-builder';
import {anyKeycodeToString} from 'src/utils/advanced-keys';
import {
  keycodeInMaster,
  getByteForCode,
  getKeycodes,
  getOtherMenu,
  IKeycode,
  IKeycodeMenu,
  categoriesForKeycodeModule,
  getQMKLightingKeycodes,
} from '../../../utils/key';
import {ErrorMessage} from '../../styled';
import {isVIADefinitionV3, VIADefinitionV3} from '@the-via/reader';
import {OverflowCell, SubmenuOverflowCell, SubmenuRow} from '../grid';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getBasicKeyToByte,
  getSelectedDefinition,
  getSelectedKeyDefinitions,
} from 'src/store/definitionsSlice';
import {getSelectedConnectedDevice} from 'src/store/devicesSlice';
import {
  getSelectedKey,
  getSelectedKeymap,
  swapKeys,
  updateKey as updateKeyAction,
  updateSelectedKey,
} from 'src/store/keymapSlice';
import {getMacroCount} from 'src/store/macrosSlice';
import {
  disableGlobalHotKeys,
  enableGlobalHotKeys,
  getDisableFastRemap,
  getHostKeyboardLayout,
  getMacroMetaMap,
} from 'src/store/settingsSlice';
import {keymapExtras} from 'src/utils/keymap-extras';
import {getNextKey} from 'src/utils/keyboard-rendering';
import {useTranslation} from 'react-i18next';

const KeycodeList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(56px, 64px));
  grid-auto-rows: 56px;
  justify-content: start;
  grid-gap: 8px;
`;

const MenuContainer = styled.div`
  display: flex;
  flex-direction: column;
`;

const Keycode = styled(Button)<{disabled: boolean}>`
  width: 100%;
  height: 56px;
  line-height: 1.2;
  font-size: 13px;
  border: 1px solid var(--border_color_icon);
  border-bottom-width: 2px;
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  margin: 0;
  box-shadow: none;
  position: relative;
  border-radius: 6px;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out),
    transform 120ms var(--ease-out);
  &:hover:not(:disabled) {
    transform: none;
    border-color: var(--color_accent-text, var(--color_accent));
    background: var(--bg_outside-accent);
  }
  &:active:not(:disabled) {
    transform: scale(0.98);
  }
  ${(props: any) => props.disabled && `cursor:not-allowed;filter:opacity(45%);`}
`;

const KeycodeContent = styled.div`
  text-overflow: ellipsis;
  overflow: hidden;
  padding: 0 4px;
`;

const CustomKeycode = styled(Button)`
  width: 100%;
  height: 56px;
  line-height: 1.2;
  border-radius: 6px;
  font-size: 13px;
  border: 1px solid var(--color_accent);
  border-bottom-width: 2px;
  background: var(--color_accent);
  color: var(--color_inside-accent);
  margin: 0;
  box-shadow: none;
  transition: opacity 140ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover {
    transform: none;
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }
`;

const KeycodeContainer = styled.div`
  padding: 16px 16px 24px;
`;

const KeycodeToolbar = styled.div`
  position: sticky;
  top: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg_menu);
  border-bottom: 1px solid var(--border_color_cell);
`;

const SearchInputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 320px;
`;

const SearchInput = styled.input`
  width: 100%;
  height: 36px;
  padding: 0 32px 0 12px;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  box-sizing: border-box;
  transition: border-color 140ms var(--ease-out);

  &::placeholder {
    color: var(--color_muted, var(--color_label));
  }

  &:focus {
    outline: none;
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const ClearSearchButton = styled.button`
  position: absolute;
  right: 8px;
  background: transparent;
  border: none;
  color: var(--color_label);
  cursor: pointer;
  font-size: 14px;
  padding: 4px 6px;

  &:hover {
    color: var(--color_label-highlighted);
  }
`;

const KeycodeDesc = styled.div`
  position: sticky;
  bottom: 0;
  background: var(--bg_menu);
  border-top: 1px solid var(--border_color_cell);
  color: var(--color_label);
  font-family: var(--font-mono);
  box-sizing: border-box;
  min-height: 32px;
  width: 100%;
  line-height: 1.4;
  padding: 8px 16px;
  font-size: 12px;
`;

const ToolbarActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
`;

const QuickActionBtn = styled.button<{$active?: boolean}>`
  height: 30px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid
    ${(p) => (p.$active ? 'var(--color_accent)' : 'var(--border_color_icon)')};
  background: ${(p) => (p.$active ? 'var(--color_accent)' : 'var(--bg_control)')};
  color: ${(p) =>
    p.$active ? 'var(--color_inside-accent)' : 'var(--color_label-highlighted)'};
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out);

  &:hover:not(:disabled) {
    border-color: var(--color_accent);
  }
  &:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }
`;

const CurrentKeyBadge = styled.span`
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  color: var(--color_accent);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
`;

const EmptySearch = styled.div`
  padding: 24px 8px;
  font-size: 14px;
  color: var(--color_label);
`;

const generateKeycodeCategories = (
  basicKeyToByte: Record<string, number>,
  numMacros: number = 16,
) =>
  getKeycodes(numMacros)
    .concat(getOtherMenu(basicKeyToByte))
    .concat([
      {
        id: 'combo_builder',
        label: 'Combos & Tap-Hold',
        keycodes: [],
      },
    ]);

export const Pane: FC = () => {
  const dispatch = useAppDispatch();
  useEffect(
    () => () => {
      dispatch(updateSelectedKey(null));
    },
    [],
  );

  return <KeycodePane />;
};

export const KeycodePane: FC = () => {
  const {t, i18n} = useTranslation();
  const uk = i18n.language?.startsWith('uk');
  const dispatch = useAppDispatch();
  const macros = useAppSelector((state: any) => state.macros);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const matrixKeycodes = useAppSelector(getSelectedKeymap);
  const selectedKey = useAppSelector(getSelectedKey);
  const disableFastRemap = useAppSelector(getDisableFastRemap);
  const selectedKeyDefinitions = useAppSelector(getSelectedKeyDefinitions);
  const {basicKeyToByte, byteToKey} = useAppSelector(getBasicKeyToByte);
  const macroCount = useAppSelector(getMacroCount);
  const macroMetaMap = useAppSelector(getMacroMetaMap);
  const hostKeyboardLayout = useAppSelector(getHostKeyboardLayout);
  const keycodeLUT = keymapExtras[hostKeyboardLayout]?.keycodeLUT;

  const KeycodeCategories = useMemo(
    () =>
      generateKeycodeCategories(basicKeyToByte, macroCount).map((category) =>
        category.id === 'qmk_lighting' && selectedDefinition && selectedDevice
          ? {
              ...category,
              keycodes: getQMKLightingKeycodes(
                selectedDefinition,
                selectedDevice.protocol,
              ),
            }
          : category,
      ),
    [basicKeyToByte, macroCount, selectedDefinition, selectedDevice],
  );

  const [selectedCategory, setSelectedCategory] = useState(
    KeycodeCategories[0].id,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mouseOverDesc, setMouseOverDesc] = useState<string | null>(null);
  const [showKeyTextInputModal, setShowKeyTextInputModal] = useState(false);
  const [copiedByte, setCopiedByte] = useState<number | null>(null);
  const [swapSourceIndex, setSwapSourceIndex] = useState<number | null>(null);
  const [isQuickCapturing, setIsQuickCapturing] = useState(false);

  const getEnabledMenusV3 = (definition: VIADefinitionV3): IKeycodeMenu[] => {
    const keycodes = ['default' as const, ...(definition.keycodes || [])];
    const allowedKeycodes = keycodes.flatMap((keycodeName) =>
      categoriesForKeycodeModule(keycodeName),
    );
    if ((definition.customKeycodes || []).length !== 0) {
      allowedKeycodes.push('custom');
    }
    allowedKeycodes.push('combo_builder');
    return KeycodeCategories.filter((category) =>
      allowedKeycodes.includes(category.id),
    );
  };

  const enabledMenus = useMemo((): IKeycodeMenu[] => {
    if (!selectedDefinition || !isVIADefinitionV3(selectedDefinition)) {
      return [];
    }
    return getEnabledMenusV3(selectedDefinition);
  }, [selectedDefinition, KeycodeCategories]);

  usePhysicalKeyCapture(
    isQuickCapturing,
    basicKeyToByte,
    (result) => {
      if (selectedKey !== null) {
        dispatch(updateKeyAction(selectedKey, result.byte));
        dispatch(
          updateSelectedKey(
            disableFastRemap || !selectedKeyDefinitions
              ? null
              : getNextKey(selectedKey, selectedKeyDefinitions),
          ),
        );
      }
    },
    () => setIsQuickCapturing(false),
  );

  useEffect(() => {
    if (
      swapSourceIndex !== null &&
      selectedKey !== null &&
      selectedKey !== swapSourceIndex
    ) {
      const targetIndex = selectedKey;
      const sourceIndex = swapSourceIndex;
      setSwapSourceIndex(null);
      dispatch(swapKeys(sourceIndex, targetIndex));
      dispatch(updateSelectedKey(targetIndex));
    }
  }, [selectedKey, swapSourceIndex, dispatch]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedSearch || !selectedDefinition) {
      return [];
    }
    const seen = new Set<string>();
    const allKeycodes: IKeycode[] = [];
    for (const menu of enabledMenus) {
      if (menu.id === 'custom' && selectedDefinition.customKeycodes) {
        selectedDefinition.customKeycodes.forEach((keycode, idx) => {
          allKeycodes.push({...keycode, code: `CUSTOM(${idx})`});
        });
        allKeycodes.push({
          name: 'Snap Tap',
          code: 'ST_SNAP',
          shortName: 'SNAP',
          title: 'Toggle FACEIT Snap Tap (SOCD · Last Input Priority)',
        });
      } else {
        allKeycodes.push(...menu.keycodes);
      }
    }
    return allKeycodes.filter((kc) => {
      if (seen.has(kc.code)) return false;
      seen.add(kc.code);
      const lutEntry = keycodeLUT && kc.code ? keycodeLUT[kc.code] : undefined;
      const displayName = (lutEntry ? lutEntry.name : kc.name) || '';
      const macroMatch = kc.code.match(/^MACRO\((\d+)\)$/);
      const macroCustom = macroMatch ? macroMetaMap[Number(macroMatch[1])] : undefined;
      const haystack = `${displayName} ${kc.shortName || ''} ${kc.code} ${
        lutEntry?.title || kc.title || ''
      } ${macroCustom?.name || ''} ${macroCustom?.note || ''}`.toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [normalizedSearch, enabledMenus, selectedDefinition, keycodeLUT, macroMetaMap]);

  if (!selectedDefinition || !selectedDevice || !matrixKeycodes) {
    return null;
  }

  const renderMacroError = () => {
    return (
      <ErrorMessage>
        {t(
          'Your current firmware does not support macros. Install the latest firmware for your device.',
        )}
      </ErrorMessage>
    );
  };

  const renderCategories = () => {
    return (
      <MenuContainer>
        {enabledMenus.map(({id, label}) => (
          <SubmenuRow
            $selected={!searchQuery.trim() && id === selectedCategory}
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory(id);
            }}
            key={id}
          >
            {t(label)}
          </SubmenuRow>
        ))}
      </MenuContainer>
    );
  };

  const renderKeyInputModal = () => {
    dispatch(disableGlobalHotKeys());

    return (
      <KeycodeModal
        defaultValue={
          selectedKey !== null ? matrixKeycodes[selectedKey] : undefined
        }
        onExit={() => {
          dispatch(enableGlobalHotKeys());
          setShowKeyTextInputModal(false);
        }}
        onConfirm={(keycode) => {
          dispatch(enableGlobalHotKeys());
          updateKey(keycode);
          setShowKeyTextInputModal(false);
        }}
      />
    );
  };

  const updateKey = (value: number) => {
    if (selectedKey !== null) {
      dispatch(updateKeyAction(selectedKey, value));
      dispatch(
        updateSelectedKey(
          disableFastRemap || !selectedKeyDefinitions
            ? null
            : getNextKey(selectedKey, selectedKeyDefinitions),
        ),
      );
    }
  };

  const handleClick = (code: string) => {
    if (code == 'text') {
      setShowKeyTextInputModal(true);
    } else {
      return (
        keycodeInMaster(code, basicKeyToByte) &&
        updateKey(getByteForCode(code, basicKeyToByte))
      );
    }
  };

  const renderKeycode = (keycode: IKeycode) => {
    const {code} = keycode;
    const lutEntry = keycodeLUT && code ? keycodeLUT[code] : undefined;
    const macroMatch = code.match(/^MACRO\((\d+)\)$/);
    const macroCustom = macroMatch
      ? macroMetaMap[Number(macroMatch[1])]
      : undefined;
    const name = macroCustom?.name
      ? `${keycode.name}\n${macroCustom.name}`
      : lutEntry
        ? lutEntry.name
        : keycode.name;
    const title = macroCustom?.name
      ? `${macroCustom.name}${macroCustom.note ? ` — ${macroCustom.note}` : ''}`
      : lutEntry?.title ?? keycode.title;
    return (
      <Keycode
        key={code}
        disabled={!keycodeInMaster(code, basicKeyToByte) && code != 'text'}
        onClick={() => handleClick(code)}
        onMouseOver={() => setMouseOverDesc(title ? `${code}: ${title}` : code)}
        onMouseOut={() => setMouseOverDesc(null)}
      >
        <KeycodeContent style={{whiteSpace: 'pre-line'}}>{name}</KeycodeContent>
      </Keycode>
    );
  };

  const renderCustomKeycode = () => {
    return (
      <CustomKeycode
        key="customKeycode"
        onClick={() => selectedKey !== null && handleClick('text')}
        onMouseOver={() => setMouseOverDesc(t('Enter any QMK Keycode'))}
        onMouseOut={() => setMouseOverDesc(null)}
      >
        Any
      </CustomKeycode>
    );
  };

  const renderSelectedCategory = (
    keycodes: IKeycode[],
    selectedCategory: string,
  ) => {
    const keycodeListItems = keycodes.map((keycode) => renderKeycode(keycode));
    switch (selectedCategory) {
      case 'macro': {
        return !macros.isFeatureSupported ? (
          renderMacroError()
        ) : (
          <KeycodeList>{keycodeListItems}</KeycodeList>
        );
      }
      case 'special': {
        return (
          <KeycodeList>
            {keycodeListItems.concat(renderCustomKeycode())}
          </KeycodeList>
        );
      }
      case 'combo_builder': {
        return (
          <CustomKeyBuilder
            basicKeyToByte={basicKeyToByte}
            selectedKey={selectedKey}
            onAssignByte={updateKey}
          />
        );
      }
      case 'custom': {
        if (
          !isVIADefinitionV3(selectedDefinition) ||
          !selectedDefinition.customKeycodes
        ) {
          return null;
        }
        return (
          <KeycodeList>
            {selectedDefinition.customKeycodes.map((keycode, idx) => {
              return renderKeycode({
                ...keycode,
                code: `CUSTOM(${idx})`,
              });
            })}
            {renderKeycode({
              name: 'Snap Tap',
              code: 'ST_SNAP',
              shortName: 'SNAP',
              title: 'Toggle FACEIT Snap Tap (SOCD · Last Input Priority)',
            })}
          </KeycodeList>
        );
      }
      default: {
        return <KeycodeList>{keycodeListItems}</KeycodeList>;
      }
    }
  };

  const selectedCategoryKeycodes = KeycodeCategories.find(
    ({id}) => id === selectedCategory,
  )?.keycodes as IKeycode[];

  return (
    <>
      <SubmenuOverflowCell>{renderCategories()}</SubmenuOverflowCell>
      <OverflowCell
        style={{display: 'flex', flexDirection: 'column', minHeight: 0}}
      >
        <KeycodeToolbar>
          <SearchInputWrapper>
            <SearchInput
              type="text"
              value={searchQuery}
              placeholder={t('Search keycodes')}
              aria-label="Search keycodes"
              onFocus={() => dispatch(disableGlobalHotKeys())}
              onBlur={() => dispatch(enableGlobalHotKeys())}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <ClearSearchButton
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ×
              </ClearSearchButton>
            )}
          </SearchInputWrapper>
          <ToolbarActions>
            {selectedKey !== null && (
              <CurrentKeyBadge
                title={
                  uk
                    ? 'Поточний QMK-код вибраної клавіші'
                    : 'Current QMK binding for selected key'
                }
              >
                {anyKeycodeToString(
                  matrixKeycodes[selectedKey],
                  basicKeyToByte,
                  byteToKey,
                ) || `0x${matrixKeycodes[selectedKey].toString(16).toUpperCase()}`}
              </CurrentKeyBadge>
            )}
            <QuickActionBtn
              type="button"
              $active={isQuickCapturing}
              disabled={selectedKey === null}
              onClick={() => setIsQuickCapturing((v) => !v)}
              title={
                uk
                  ? 'Натисніть клавішу або комбінацію на фізичній клавіатурі'
                  : 'Press any key or shortcut on your keyboard to bind it'
              }
            >
              {isQuickCapturing
                ? uk
                  ? 'Натисніть...'
                  : 'Press key...'
                : uk
                  ? 'Захопити'
                  : 'Capture'}
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              $active={swapSourceIndex !== null}
              disabled={selectedKey === null}
              onClick={() =>
                setSwapSourceIndex((prev) =>
                  prev !== null ? null : selectedKey,
                )
              }
              title={
                uk
                  ? 'Натисніть, а потім оберіть другу клавішу для обміну місцями'
                  : 'Click then select another key to swap their bindings'
              }
            >
              {swapSourceIndex !== null
                ? uk
                  ? 'Оберіть 2-гу...'
                  : 'Pick 2nd...'
                : uk
                  ? 'Обміняти'
                  : 'Swap'}
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              disabled={selectedKey === null}
              onClick={() => {
                if (selectedKey !== null) {
                  setCopiedByte(matrixKeycodes[selectedKey]);
                }
              }}
              title={uk ? 'Скопіювати призначення клавіші' : 'Copy selected key binding'}
            >
              {uk ? 'Копіювати' : 'Copy'}
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              disabled={selectedKey === null || copiedByte === null}
              onClick={() => {
                if (copiedByte !== null) {
                  updateKey(copiedByte);
                }
              }}
              title={uk ? 'Вставити скопійоване призначення' : 'Paste copied key binding'}
            >
              {uk ? 'Вставити' : 'Paste'}
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              disabled={selectedKey === null}
              onClick={() => handleClick('KC_TRNS')}
              title={
                uk
                  ? 'Прозора клавіша (передає натискання на нижчий шар)'
                  : 'Transparent key (fall through to lower layer)'
              }
            >
              ▽
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              disabled={selectedKey === null}
              onClick={() => handleClick('KC_NO')}
              title={uk ? 'Вимкнути клавішу (KC_NO)' : 'Disable selected key (KC_NO)'}
            >
              {uk ? 'Очистити' : 'Clear'}
            </QuickActionBtn>
            <QuickActionBtn
              type="button"
              disabled={selectedKey === null}
              onClick={() => setShowKeyTextInputModal(true)}
              title={
                uk
                  ? 'Ввести будь-який QMK-код або 0xHEX'
                  : 'Enter any raw QMK keycode or 0xHEX code'
              }
            >
              Any (QMK)
            </QuickActionBtn>
          </ToolbarActions>
        </KeycodeToolbar>
        <KeycodeContainer style={{flex: 1}}>
          {normalizedSearch ? (
            searchResults.length > 0 ? (
              <KeycodeList>
                {searchResults.map((kc) => renderKeycode(kc))}
              </KeycodeList>
            ) : (
              <EmptySearch>No keycodes match “{searchQuery}”</EmptySearch>
            )
          ) : (
            renderSelectedCategory(selectedCategoryKeycodes, selectedCategory)
          )}
        </KeycodeContainer>
        <KeycodeDesc>{mouseOverDesc || '\u00A0'}</KeycodeDesc>
        {showKeyTextInputModal && renderKeyInputModal()}
      </OverflowCell>
    </>
  );
};

export const Icon = component;
export const Title = title;
