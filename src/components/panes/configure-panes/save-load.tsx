import {FC, useState} from 'react';
import styled from 'styled-components';
import stringify from 'json-stringify-pretty-compact';
import {ErrorMessage, SuccessMessage} from '../../styled';
import {AccentUploadButton} from '../../inputs/accent-upload-button';
import {AccentButton} from '../../inputs/accent-button';
import {getByteForCode, getCodeForByte} from '../../../utils/key';
import deprecatedKeycodes from '../../../utils/key-to-byte/deprecated-keycodes';
import {title, component} from '../../icons/save';
import {CenterPane} from '../pane';
import {Detail, Label, ControlRow, SpanOverflowCell} from '../grid';
import {
  getBasicKeyToByte,
  getSelectedDefinition,
} from 'src/store/definitionsSlice';
import {
  getSelectedRawLayers,
  saveRawKeymapToDevice,
} from 'src/store/keymapSlice';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getSelectedConnectedDevice} from 'src/store/devicesSlice';
import {getExpressions, saveMacros} from 'src/store/macrosSlice';
import {
  applyCustomMenuMap,
  getSelectedCustomMenuData,
} from 'src/store/menusSlice';
import {
  getCustomLightingScenes,
  getLayerNames,
  getMacroMetaMap,
  getPerKeyPattern,
  importStudioMetadata,
} from 'src/store/settingsSlice';
import type {StudioMetadata} from 'src/utils/studio-metadata';
import {useTranslation} from 'react-i18next';
import {getSelectedDefinitionName} from 'src/store/definitionNameSlice';

type ViaSaveFile = {
  name: string;
  vendorProductId: number;
  layers: string[][];
  macros?: string[];
  lighting?: Record<string, number[] | number[][]>;
  studioMeta?: Partial<StudioMetadata>;
};

const isViaSaveFile = (obj: any): obj is ViaSaveFile =>
  obj && obj.name && obj.layers && obj.vendorProductId;

const SaveLoadPane = styled(CenterPane)`
  min-height: 100%;
  background: transparent;
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 16px;
`;

export const Pane: FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const selectedDefinitionName = useAppSelector(getSelectedDefinitionName);
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const rawLayers = useAppSelector(getSelectedRawLayers);
  const macros = useAppSelector((state) => state.macros);
  const expressions = useAppSelector(getExpressions);
  const selectedMenuData = useAppSelector(getSelectedCustomMenuData);
  const layerNames = useAppSelector(getLayerNames);
  const macroMeta = useAppSelector(getMacroMetaMap);
  const lightingScenes = useAppSelector(getCustomLightingScenes);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const {basicKeyToByte, byteToKey} = useAppSelector(getBasicKeyToByte);

  if (!selectedDefinition || !selectedDevice) {
    return null;
  }

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const saveLayout = async () => {
    const {vendorProductId} = selectedDefinition;
    const name = selectedDefinitionName || 'CIDOO QK61 V2';
    const suggestedName = 'cidoo_qk61_v2.layout.json';
    const saveFile: ViaSaveFile = {
      name,
      vendorProductId,
      macros: [...expressions],
      layers: rawLayers.map((layer: {keymap: number[]}) =>
        layer.keymap.map(
          (keyByte: number) =>
            getCodeForByte(keyByte, basicKeyToByte, byteToKey) || '',
        ),
      ),
      ...(selectedMenuData && typeof selectedMenuData === 'object'
        ? {lighting: selectedMenuData as Record<string, number[] | number[][]>}
        : {}),
      studioMeta: {
        layerNames,
        macroMeta,
        lightingScenes,
        perKeyPattern,
      },
    };

    const content = stringify(saveFile);
    const blob = new Blob([content], {type: 'application/json'});

    try {
      if (typeof window.showSaveFilePicker === 'function') {
        const handle = await window.showSaveFilePicker({suggestedName});
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        setSuccessMessage(t('Saved layout!'));
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = suggestedName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setSuccessMessage(t('Saved layout!'));
  };

  const loadLayout = ([file]: Blob[]) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    const reader = new FileReader();

    reader.onabort = () => setErrorMessage(t('File reading was cancelled.'));
    reader.onerror = () => setErrorMessage(t('Failed to read file.'));

    reader.onload = async () => {
      try {
        const saveFile = JSON.parse((reader as any).result.toString());
        if (!isViaSaveFile(saveFile)) {
          setErrorMessage(t('Could not load file: invalid data.'));
          return;
        }

        if (saveFile.vendorProductId !== selectedDefinition.vendorProductId) {
          setErrorMessage(
            t(
              'Could not import layout. This file was created for a different keyboard: {{name}}',
              {name: saveFile.name},
            ),
          );
          return;
        }

        if (
          saveFile.layers.findIndex(
            (layer, idx) =>
              !rawLayers[idx] || layer.length !== rawLayers[idx].keymap.length,
          ) > -1
        ) {
          setErrorMessage(
            t(
              'Could not import layout: incorrect number of keys in one or more layers.',
            ),
          );
          return;
        }

        if (macros.isFeatureSupported && saveFile.macros) {
          if (saveFile.macros.length !== expressions.length) {
            setErrorMessage(
              t('Could not import layout: incorrect number of macros.'),
            );
            return;
          }

          dispatch(saveMacros(selectedDevice, saveFile.macros));
        }

        const keymap: number[][] = saveFile.layers.map((layer) =>
          layer.map((key) =>
            getByteForCode(`${deprecatedKeycodes[key] ?? key}`, basicKeyToByte),
          ),
        );

        await dispatch(saveRawKeymapToDevice(keymap, selectedDevice));
        if (saveFile.studioMeta && typeof saveFile.studioMeta === 'object') {
          dispatch(importStudioMetadata(saveFile.studioMeta));
        }
        if (saveFile.lighting && typeof saveFile.lighting === 'object') {
          await dispatch(applyCustomMenuMap(saveFile.lighting));
        }
        setSuccessMessage(t('Successfully updated layout!'));
      } catch {
        setErrorMessage(t('Could not load file: invalid data.'));
      }
    };

    reader.readAsBinaryString(file);
  };

  return (
    <SpanOverflowCell>
      <SaveLoadPane>
        <Container>
          <ControlRow>
            <Label>{t('Save Current Layout')}</Label>
            <Detail>
              <AccentButton onClick={saveLayout}>{t('Save')}</AccentButton>
            </Detail>
          </ControlRow>
          <ControlRow>
            <Label>{t('Load Saved Layout')}</Label>
            <Detail>
              <AccentUploadButton onLoad={loadLayout}>
                {t('Load')}
              </AccentUploadButton>
            </Detail>
          </ControlRow>
          {errorMessage ? <ErrorMessage>{errorMessage}</ErrorMessage> : null}
          {successMessage ? (
            <SuccessMessage>{successMessage}</SuccessMessage>
          ) : null}
        </Container>
      </SaveLoadPane>
    </SpanOverflowCell>
  );
};

export const Icon = component;
export const Title = title;
