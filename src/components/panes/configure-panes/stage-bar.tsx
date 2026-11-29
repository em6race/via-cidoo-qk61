import {useState} from 'react';
import styled from 'styled-components';
import {useLocation} from 'wouter';
import {
  faArrowsUpDown,
  faCheck,
  faFloppyDisk,
  faRotateLeft,
  faRotateRight,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getSelectedDefinition} from 'src/store/definitionsSlice';
import {
  getLoadProgress,
  getRedoCount,
  getUndoCount,
  redoKeymap,
  saveKeymapSuccess,
  undoKeymap,
} from 'src/store/keymapSlice';
import {getStageHeight, updateStageHeight} from 'src/store/settingsSlice';
import {
  getConnectedRealDevices,
  getIsOfflineDeviceSelected,
} from 'src/store/devicesSlice';
import {
  reloadConnectedDevices,
  saveConnectedDeviceToOfflineDraft,
  syncOfflineDraftToUsbDevice,
} from 'src/store/devicesThunks';
import {
  OFFLINE_QK61_DEVICE_PATH,
  rawLayersToStateLayers,
  resetOfflineDraft,
} from 'src/utils/offline-studio';
import {updateSelectedCustomMenuData} from 'src/store/menusSlice';
import {loadMacrosSuccess} from 'src/store/macrosSlice';
import {
  expressionToSequence,
  optimizedSequenceToRawSequence,
} from 'src/utils/macro-api/macro-api.common';
import {LayerControl} from './layer-control';
import {HostKeyboardLayoutBadge} from './host-keyboard-layout-badge';
import {Badge} from './badge';

const Bar = styled.div`
  width: 100%;
  min-height: 44px;
  padding: 6px 18px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  background: var(--bg_menu);
  border-bottom: 1px solid var(--border_color_cell);
  flex-shrink: 0;
  z-index: 15;

  @media (max-width: 760px) {
    padding: 6px 12px;
  }
`;

const RightControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
`;

const ControlButton = styled.button<{$accent?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid
    ${(props) =>
      props.$accent ? 'var(--color_accent)' : 'var(--border_color_cell)'};
  background: ${(props) =>
    props.$accent ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$accent
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  opacity: ${(props) => (props.disabled ? 0.42 : 1)};
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  transition: border-color 0.14s ease, opacity 0.14s ease;

  &:hover {
    border-color: var(--color_accent);
  }
`;

const Divider = styled.span`
  width: 1px;
  height: 18px;
  background: var(--border_color_cell);
  margin: 0 2px;
`;

export const ConfigureStageBar = () => {
  const [location] = useLocation();
  const dispatch = useAppDispatch();
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const loadProgress = useAppSelector(getLoadProgress);
  const stageHeight = useAppSelector(getStageHeight);
  const undoCount = useAppSelector(getUndoCount);
  const redoCount = useAppSelector(getRedoCount);
  const isOffline = useAppSelector(getIsOfflineDeviceSelected);
  const realDevices = useAppSelector(getConnectedRealDevices);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (location !== '/' || !selectedDefinition || loadProgress !== 1) {
    return null;
  }

  const presetLabel =
    stageHeight === null
      ? 'Auto'
      : stageHeight <= 250
        ? 'Compact'
        : `${stageHeight}px`;

  const cyclePreset = () => {
    if (stageHeight === null) {
      dispatch(updateStageHeight(240));
    } else if (stageHeight <= 250) {
      dispatch(updateStageHeight(380));
    } else {
      dispatch(updateStageHeight(null));
    }
  };

  const showNotice = (msg: string) => {
    setStatusLabel(msg);
    setTimeout(() => setStatusLabel(null), 2200);
  };

  const handleSyncToUsb = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (realDevices.length === 0) {
        const count = await dispatch(reloadConnectedDevices(true));
        showNotice(count > 0 ? 'USB connected!' : 'No USB device selected');
        return;
      }
      const ok = await dispatch(syncOfflineDraftToUsbDevice());
      showNotice(ok ? 'Synced to USB!' : 'Sync failed');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      showNotice(
        msg.toLowerCase().includes('macro')
          ? 'Macros exceed 338B EEPROM'
          : 'USB sync failed',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveToDraft = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const ok = await dispatch(saveConnectedDeviceToOfflineDraft());
      if (ok) {
        showNotice('Saved to Draft!');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetDraft = () => {
    const fresh = resetOfflineDraft();
    dispatch(
      saveKeymapSuccess({
        layers: rawLayersToStateLayers(fresh.layers),
        devicePath: OFFLINE_QK61_DEVICE_PATH,
        recordHistory: true,
      }),
    );
    dispatch(
      loadMacrosSuccess({
        ast: fresh.macros.map((m) =>
          optimizedSequenceToRawSequence(expressionToSequence(m)),
        ),
        macroBufferSize: 338,
        macroCount: fresh.macros.length,
      }),
    );
    dispatch(
      updateSelectedCustomMenuData({
        devicePath: OFFLINE_QK61_DEVICE_PATH,
        menuData: fresh.menuData,
      }),
    );
    showNotice('Draft reset');
  };

  return (
    <Bar>
      <LayerControl />
      <RightControls>
        <ControlButton
          type="button"
          disabled={undoCount === 0}
          onClick={() => dispatch(undoKeymap())}
          title="Undo keymap change (Ctrl+Z)"
          aria-label="Undo keymap change"
        >
          <FontAwesomeIcon size="xs" icon={faRotateLeft} />
          <span>{undoCount > 0 ? undoCount : ''}</span>
        </ControlButton>
        <ControlButton
          type="button"
          disabled={redoCount === 0}
          onClick={() => dispatch(redoKeymap())}
          title="Redo keymap change (Ctrl+Shift+Z)"
          aria-label="Redo keymap change"
        >
          <FontAwesomeIcon size="xs" icon={faRotateRight} />
          <span>{redoCount > 0 ? redoCount : ''}</span>
        </ControlButton>

        <Divider />

        {isOffline ? (
          <>
            <ControlButton
              type="button"
              $accent={realDevices.length > 0}
              disabled={busy}
              onClick={handleSyncToUsb}
              title={
                realDevices.length > 0
                  ? 'Flash offline draft (keymap, macros, lighting) to connected USB keyboard'
                  : 'Connect & authorize USB keyboard to sync draft'
              }
            >
              <FontAwesomeIcon
                size="xs"
                icon={statusLabel === 'Synced to USB!' ? faCheck : faUpload}
              />
              <span>
                {statusLabel ||
                  (realDevices.length > 0 ? 'Sync Draft to USB' : 'Connect USB')}
              </span>
            </ControlButton>
            <ControlButton
              type="button"
              onClick={handleResetDraft}
              title="Reset offline draft back to CIDOO QK61 V2 factory layout"
            >
              <span>Reset Draft</span>
            </ControlButton>
          </>
        ) : (
          <ControlButton
            type="button"
            disabled={busy}
            onClick={handleSaveToDraft}
            title="Snapshot current USB keyboard layout, macros & lighting to Offline Draft"
          >
            <FontAwesomeIcon
              size="xs"
              icon={statusLabel ? faCheck : faFloppyDisk}
            />
            <span>{statusLabel || 'Save to Draft'}</span>
          </ControlButton>
        )}

        <Divider />

        <ControlButton
          type="button"
          onClick={cyclePreset}
          title="Cycle keyboard stage height (Auto / Compact / Tall)"
          aria-label="Cycle keyboard stage height"
        >
          <FontAwesomeIcon size="xs" icon={faArrowsUpDown} />
          <span>{presetLabel}</span>
        </ControlButton>
        <HostKeyboardLayoutBadge />
        <Badge />
      </RightControls>
    </Bar>
  );
};
