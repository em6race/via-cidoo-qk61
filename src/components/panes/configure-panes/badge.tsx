import React, {useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faAngleDown, faPlus} from '@fortawesome/free-solid-svg-icons';
import {HID} from '../../../shims/node-hid';
import type {VIADefinitionV2, VIADefinitionV3} from '@the-via/reader';
import type {ConnectedDevice} from '../../../types/types';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getDefinitions,
  getSelectedDefinition,
} from 'src/store/definitionsSlice';
import {
  getConnectedDevices,
  getSelectedDevicePath,
} from 'src/store/devicesSlice';
import {selectConnectedDeviceByPath} from 'src/store/devicesThunks';
import {isElectron} from 'src/utils/running-context';
import {useTranslation} from 'react-i18next';
import {
  getConnectedDefinitionNames,
  getSelectedDefinitionName,
} from 'src/store/definitionNameSlice';
import {
  isOfflineDevicePath,
  OFFLINE_QK61_DEVICE_PATH,
} from 'src/utils/offline-studio';

const Container = styled.div`
  position: relative;
  font-size: 13px;
  font-weight: 500;
  flex: 0 0 auto;
`;

const KeyboardTitle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  background: var(--color_accent);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color_inside-accent);
  padding: 0 12px;
  border: 1px solid var(--color_accent);
  cursor: pointer;
  transition: opacity 140ms var(--ease-out), transform 120ms var(--ease-out);
  white-space: nowrap;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }
`;

const KeyboardList = styled.ul<{$show: boolean}>`
  padding: 4px;
  border: 1px solid var(--border_color_cell);
  min-width: 220px;
  max-width: 340px;
  border-radius: 10px;
  background-color: var(--bg_menu);
  box-shadow: var(--shadow-popover);
  margin: 0;
  top: calc(100% + 8px);
  right: 0;
  position: absolute;
  pointer-events: ${(props) => (props.$show ? 'all' : 'none')};
  transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out);
  z-index: 30;
  opacity: ${(props) => (props.$show ? 1 : 0)};
  overflow: hidden;
  transform: ${(props) => (props.$show ? 'translateY(0)' : 'translateY(-4px)')};
`;

const KeyboardButton = styled.button<{$selected?: boolean}>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  outline: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  padding: 0 12px;
  transition: background-color 120ms var(--ease-out),
    color 120ms var(--ease-out);

  &:hover {
    border: none;
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
  }
`;

const ClickCover = styled.div`
  position: fixed;
  z-index: 25;
  pointer-events: all;
  inset: 0;
`;

type ConnectedKeyboardDefinition = [
  string,
  VIADefinitionV2 | VIADefinitionV3,
  string,
];

const KeyboardSelectors: React.FC<{
  show: boolean;
  keyboards: ConnectedKeyboardDefinition[];
  selectedPath: string;
  onClickOut: () => void;
  selectKeyboard: (kb: string) => void;
}> = (props) => {
  const {t} = useTranslation();

  const requestAndChangeDevice = async () => {
    const device = await HID.requestDevice();

    if (device) {
      props.selectKeyboard((device as any).__path);
    }
  };

  return (
    <>
      {props.show && <ClickCover onClick={props.onClickOut} />}

      <KeyboardList $show={props.show}>
        {props.keyboards.map(([path, , name]) => {
          return (
            <KeyboardButton
              $selected={path === props.selectedPath}
              key={path}
              onClick={() => props.selectKeyboard(path as string)}
            >
              {isOfflineDevicePath(path) ? `${name} (Offline)` : name}
            </KeyboardButton>
          );
        })}

        {!props.keyboards.some(([path]) => isOfflineDevicePath(path)) && (
          <KeyboardButton
            onClick={() => props.selectKeyboard(OFFLINE_QK61_DEVICE_PATH)}
          >
            <span>QK61 V2 Offline Studio</span>
          </KeyboardButton>
        )}

        {!isElectron && (
          <KeyboardButton onClick={requestAndChangeDevice}>
            <span>{t('Connect USB (QK61 V2)')}</span>
            <FontAwesomeIcon size="sm" icon={faPlus} />
          </KeyboardButton>
        )}
      </KeyboardList>
    </>
  );
};

export const Badge = () => {
  const dispatch = useAppDispatch();
  const definitions = useAppSelector(getDefinitions);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const selectedDefinitionName = useAppSelector(getSelectedDefinitionName);
  const getConnectedDefinitionName = useAppSelector(
    getConnectedDefinitionNames,
  );
  const connectedDevices = useAppSelector(getConnectedDevices);
  const selectedPath = useAppSelector(getSelectedDevicePath);
  const [showList, setShowList] = useState(false);

  const connectedKeyboardDefinitions: ConnectedKeyboardDefinition[] = useMemo(
    () =>
      Object.entries(connectedDevices)
        .map<ConnectedKeyboardDefinition>(([path, device]) => {
          const connectedDevice = device as ConnectedDevice;

          return [
            path,
            definitions[connectedDevice.vendorProductId] &&
              definitions[connectedDevice.vendorProductId][
                connectedDevice.requiredDefinitionVersion
              ],
            getConnectedDefinitionName(connectedDevice),
          ];
        })
        .filter((i) => i[1]),
    [connectedDevices, definitions, getConnectedDefinitionName],
  );

  if (!selectedDefinition || !selectedPath) {
    return null;
  }

  return (
    <Container>
      <KeyboardTitle type="button" onClick={() => setShowList(!showList)}>
        <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>
          {isOfflineDevicePath(selectedPath)
            ? `${selectedDefinitionName} · Offline`
            : selectedDefinitionName}
        </span>

        <FontAwesomeIcon
          icon={faAngleDown}
          style={{
            transform: showList ? 'rotate(180deg)' : '',
            transition: 'transform 160ms var(--ease-out)',
            flexShrink: 0,
          }}
        />
      </KeyboardTitle>

      <KeyboardSelectors
        show={showList}
        selectedPath={selectedPath}
        keyboards={connectedKeyboardDefinitions}
        onClickOut={() => setShowList(false)}
        selectKeyboard={(path) => {
          dispatch(selectConnectedDeviceByPath(path));
          setShowList(false);
        }}
      />
    </Container>
  );
};
