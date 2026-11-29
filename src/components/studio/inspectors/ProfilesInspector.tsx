import React, {useRef, useState} from 'react';
import styled from 'styled-components';
import stringify from 'json-stringify-pretty-compact';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBookmark,
  faCheck,
  faCopy,
  faDownload,
  faFloppyDisk,
  faPlus,
  faRotateLeft,
  faTrash,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getBasicKeyToByte,
  getSelectedDefinition,
} from 'src/store/definitionsSlice';
import {
  getIsOfflineDeviceSelected,
  getSelectedConnectedDevice,
  getSelectedKeyboardAPI,
} from 'src/store/devicesSlice';
import {selectConnectedDeviceByPath} from 'src/store/devicesThunks';
import {
  getSelectedRawLayers,
  saveRawKeymapToDevice,
} from 'src/store/keymapSlice';
import {getExpressions, saveMacros} from 'src/store/macrosSlice';
import {
  applyCustomMenuMap,
  getSelectedCustomMenuData,
  syncBehaviorTimingToDevice,
  syncComboSlotToDevice,
  syncTapDanceSlotToDevice,
} from 'src/store/menusSlice';
import {
  deleteStudioProfile,
  getActiveProfileId,
  getCustomLightingScenes,
  getLayerNames,
  getMacroMetaMap,
  getPerKeyPattern,
  getStudioBehaviors,
  getStudioProfiles,
  getSyncLogoWithBacklight,
  importBehaviorConfig,
  importStudioMetadata,
  setPerKeyPattern,
  setSyncLogoWithBacklight,
  upsertStudioProfile,
  disableGlobalHotKeys,
  enableGlobalHotKeys,
} from 'src/store/settingsSlice';
import {getByteForCode, getCodeForByte} from 'src/utils/key';
import deprecatedKeycodes from 'src/utils/key-to-byte/deprecated-keycodes';
import type {StudioMetadata} from 'src/utils/studio-metadata';
import type {StudioBehaviorConfig, StudioProfile} from 'src/utils/studio-profiles';
import {
  Card,
  CardHeader,
  CardTitle,
  InputField,
  InspectorHeader,
  InspectorRoot,
  InspectorScroll,
  InspectorTitle,
  MonoPill,
  MutedText,
  PrimaryBtn,
  RowWrap,
  SpaceBetween,
  StudioBtn,
} from '../StudioStyles';

const ProfileList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 2px;
`;

const ProfileCard = styled.div<{$active: boolean}>`
  padding: 10px;
  border-radius: 8px;
  background: #12151c;
  border: 1px solid
    ${(p) => (p.$active ? 'rgba(59, 130, 246, 0.6)' : 'rgba(255, 255, 255, 0.08)')};
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

type ExportBundle = {
  name: string;
  vendorProductId: number;
  layers: string[][];
  macros?: string[];
  lighting?: Record<string, number[] | number[][]>;
  studioMeta?: Partial<StudioMetadata>;
  behaviors?: Partial<StudioBehaviorConfig>;
};

export const ProfilesInspector: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const definition = useAppSelector(getSelectedDefinition);
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const api = useAppSelector(getSelectedKeyboardAPI);
  const rawLayers = useAppSelector(getSelectedRawLayers);
  const expressions = useAppSelector(getExpressions);
  const menuData = useAppSelector(getSelectedCustomMenuData);
  const layerNames = useAppSelector(getLayerNames);
  const macroMeta = useAppSelector(getMacroMetaMap);
  const scenes = useAppSelector(getCustomLightingScenes);
  const perKeyPattern = useAppSelector(getPerKeyPattern);
  const syncLogo = useAppSelector(getSyncLogoWithBacklight);
  const behaviors = useAppSelector(getStudioBehaviors);
  const profiles = useAppSelector(getStudioProfiles);
  const activeProfileId = useAppSelector(getActiveProfileId);
  const {basicKeyToByte, byteToKey} = useAppSelector(getBasicKeyToByte);

  const [newName, setNewName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const captureCurrentSnapshot = (id: string, name: string): StudioProfile => ({
    id,
    name,
    updatedAt: Date.now(),
    layers: rawLayers.map((l) => [...l.keymap]),
    macros: [...expressions],
    lighting:
      menuData && typeof menuData === 'object'
        ? (menuData as Record<string, number[]>)
        : {},
    layerNames: {...layerNames},
    macroMeta: {...macroMeta},
    lightingScenes: [...scenes],
    perKeyPattern: perKeyPattern.map((c) => [...c] as [number, number, number]),
    syncLogoWithBacklight: syncLogo,
    behaviors: {
      ...behaviors,
      tapDanceSlots: behaviors.tapDanceSlots.map((s) => ({...s})),
      comboSlots: behaviors.comboSlots.map((s) => ({...s})),
    },
  });

  const handleSaveNew = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    dispatch(
      upsertStudioProfile(
        captureCurrentSnapshot(`prof_${Date.now()}`, trimmed),
      ),
    );
    setNewName('');
  };

  const applyProfile = async (profile: StudioProfile) => {
    if (!selectedDevice) return;
    setErrorMsg(null);
    setStatusMsg(null);
    await dispatch(saveRawKeymapToDevice(profile.layers, selectedDevice, true));
    if (profile.macros?.length === 16) {
      await dispatch(saveMacros(selectedDevice, profile.macros));
    }
    dispatch(
      importStudioMetadata({
        layerNames: profile.layerNames,
        macroMeta: profile.macroMeta,
        lightingScenes: profile.lightingScenes,
        perKeyPattern: profile.perKeyPattern,
      }),
    );
    dispatch(setPerKeyPattern(profile.perKeyPattern));
    dispatch(setSyncLogoWithBacklight(Boolean(profile.syncLogoWithBacklight)));
    if (profile.lighting && Object.keys(profile.lighting).length > 0) {
      await dispatch(applyCustomMenuMap(profile.lighting));
    }
    if (profile.behaviors) {
      dispatch(importBehaviorConfig(profile.behaviors));
      await dispatch(
        syncBehaviorTimingToDevice(
          profile.behaviors.tappingTermMs,
          profile.behaviors.comboTermMs,
        ),
      );
      for (const td of profile.behaviors.tapDanceSlots || []) {
        await dispatch(syncTapDanceSlotToDevice(td));
      }
      for (const c of profile.behaviors.comboSlots || []) {
        await dispatch(syncComboSlotToDevice(c));
      }
    }
    dispatch(upsertStudioProfile({...profile, updatedAt: Date.now()}));
    setStatusMsg(t('studio.profiles.syncSuccess'));
  };

  const exportJson = async () => {
    if (!definition) return;
    const bundle: ExportBundle = {
      name: 'CIDOO QK61 V2',
      vendorProductId: definition.vendorProductId,
      layers: rawLayers.map((layer) =>
        layer.keymap.map(
          (byte) => getCodeForByte(byte, basicKeyToByte, byteToKey) || '',
        ),
      ),
      macros: [...expressions],
      ...(menuData && typeof menuData === 'object'
        ? {lighting: menuData as Record<string, number[] | number[][]>}
        : {}),
      studioMeta: {
        layerNames,
        macroMeta,
        lightingScenes: scenes,
        perKeyPattern,
        syncLogoWithBacklight: syncLogo,
      },
      behaviors,
    };
    const content = stringify(bundle);
    const blob = new Blob([content], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cidoo_qk61_v2.profile.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusMsg(t('Saved layout!'));
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !definition || !selectedDevice) return;
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ExportBundle;
      if (
        !parsed ||
        !Array.isArray(parsed.layers) ||
        parsed.vendorProductId !== definition.vendorProductId
      ) {
        setErrorMsg(t('Could not load file: invalid data.'));
        return;
      }
      const keymap = parsed.layers.map((layer) =>
        layer.map((key) =>
          getByteForCode(`${(deprecatedKeycodes as any)[key] ?? key}`, basicKeyToByte),
        ),
      );
      await dispatch(saveRawKeymapToDevice(keymap, selectedDevice, true));
      if (Array.isArray(parsed.macros) && parsed.macros.length === 16) {
        await dispatch(saveMacros(selectedDevice, parsed.macros));
      }
      if (parsed.studioMeta) {
        dispatch(importStudioMetadata(parsed.studioMeta));
      }
      if (parsed.lighting) {
        await dispatch(applyCustomMenuMap(parsed.lighting));
      }
      if (parsed.behaviors) {
        dispatch(importBehaviorConfig(parsed.behaviors));
      }
      setStatusMsg(t('Successfully updated layout!'));
    } catch {
      setErrorMsg(t('Could not load file: invalid data.'));
    }
  };

  const handleResetEeprom = async () => {
    if (!selectedDevice || !api || isOffline) return;
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    setConfirmReset(false);
    await api.resetEEPROM();
    await dispatch(selectConnectedDeviceByPath(selectedDevice.path));
    setStatusMsg(t('studio.profiles.syncSuccess'));
  };

  return (
    <InspectorRoot>
      <InspectorHeader>
        <InspectorTitle>
          <FontAwesomeIcon size="xs" icon={faBookmark} style={{color: '#60a5fa'}} />
          <span>{t('studio.nav.profiles')}</span>
        </InspectorTitle>
        <MonoPill>{profiles.length}</MonoPill>
      </InspectorHeader>

      <InspectorScroll>
        <Card>
          <CardHeader>
            <CardTitle>{t('studio.profiles.title')}</CardTitle>
          </CardHeader>
          <RowWrap>
            <InputField
              type="text"
              value={newName}
              placeholder={t('studio.profiles.newPlaceholder')}
              style={{flex: 1}}
              onFocus={() => dispatch(disableGlobalHotKeys())}
              onBlur={() => dispatch(enableGlobalHotKeys())}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveNew();
              }}
            />
            <PrimaryBtn
              type="button"
              disabled={!newName.trim()}
              onClick={handleSaveNew}
            >
              <FontAwesomeIcon size="xs" icon={faPlus} />
              <span>{t('studio.profiles.saveNew')}</span>
            </PrimaryBtn>
          </RowWrap>

          {profiles.length === 0 ? (
            <MutedText>{t('studio.profiles.empty')}</MutedText>
          ) : (
            <ProfileList>
              {profiles.map((p) => {
                const isActive = p.id === activeProfileId;
                return (
                  <ProfileCard key={p.id} $active={isActive}>
                    <SpaceBetween>
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: '#f3f4f6',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {p.name}
                      </span>
                      {isActive && (
                        <MonoPill $accent>{t('studio.profiles.activeTag')}</MonoPill>
                      )}
                    </SpaceBetween>
                    <RowWrap>
                      <PrimaryBtn
                        type="button"
                        style={{flex: 1, height: 26, fontSize: 11}}
                        onClick={() => void applyProfile(p)}
                      >
                        <FontAwesomeIcon size="xs" icon={faCheck} />
                        <span>{t('studio.profiles.applySync')}</span>
                      </PrimaryBtn>
                      <StudioBtn
                        type="button"
                        title={t('studio.profiles.update')}
                        style={{height: 26, padding: '0 8px'}}
                        onClick={() =>
                          dispatch(
                            upsertStudioProfile(
                              captureCurrentSnapshot(p.id, p.name),
                            ),
                          )
                        }
                      >
                        <FontAwesomeIcon size="xs" icon={faFloppyDisk} />
                      </StudioBtn>
                      <StudioBtn
                        type="button"
                        title={t('studio.profiles.duplicate')}
                        style={{height: 26, padding: '0 8px'}}
                        onClick={() =>
                          dispatch(
                            upsertStudioProfile({
                              ...p,
                              id: `prof_${Date.now()}`,
                              name: `${p.name} (Copy)`,
                              updatedAt: Date.now(),
                            }),
                          )
                        }
                      >
                        <FontAwesomeIcon size="xs" icon={faCopy} />
                      </StudioBtn>
                      <StudioBtn
                        type="button"
                        $danger
                        title={t('studio.profiles.delete')}
                        style={{height: 26, padding: '0 8px'}}
                        onClick={() => dispatch(deleteStudioProfile(p.id))}
                      >
                        <FontAwesomeIcon size="xs" icon={faTrash} />
                      </StudioBtn>
                    </RowWrap>
                  </ProfileCard>
                );
              })}
            </ProfileList>
          )}
        </Card>

        <Card>
          <CardTitle>{t('studio.profiles.backupTitle')}</CardTitle>
          <RowWrap>
            <StudioBtn
              type="button"
              style={{flex: 1}}
              onClick={() => void exportJson()}
            >
              <FontAwesomeIcon size="xs" icon={faDownload} />
              <span>{t('studio.profiles.exportJson')}</span>
            </StudioBtn>
            <StudioBtn
              type="button"
              style={{flex: 1}}
              onClick={() => fileInputRef.current?.click()}
            >
              <FontAwesomeIcon size="xs" icon={faUpload} />
              <span>{t('studio.profiles.importJson')}</span>
            </StudioBtn>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{display: 'none'}}
              onChange={(e) => void handleImportFile(e)}
            />
          </RowWrap>
          {statusMsg && <MonoPill $accent>{statusMsg}</MonoPill>}
          {errorMsg && (
            <MonoPill
              style={{
                color: '#fca5a5',
                borderColor: 'rgba(239,68,68,0.4)',
                background: 'rgba(239,68,68,0.12)',
              }}
            >
              {errorMsg}
            </MonoPill>
          )}
        </Card>

        <Card>
          <CardTitle>{t('studio.profiles.factoryTitle')}</CardTitle>
          <StudioBtn
            type="button"
            $danger
            disabled={isOffline}
            onClick={() => void handleResetEeprom()}
          >
            <FontAwesomeIcon size="xs" icon={faRotateLeft} />
            <span>
              {confirmReset
                ? t('studio.profiles.confirmEeprom')
                : t('studio.profiles.resetEeprom')}
            </span>
          </StudioBtn>
        </Card>
      </InspectorScroll>
    </InspectorRoot>
  );
};
