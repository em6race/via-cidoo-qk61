# Graph Report - via  (2026-12-01)

## Corpus Check
- 267 files · ~228,682 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 3, .ttf 2, .glb 2)

## Summary
- 2153 nodes · 6131 edges · 99 communities (91 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 216 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Package Dependencies & Vite
- Keyboard Stage & Sound Test
- Keycode & Layout Tables
- Menus & Device State
- QMK Studio v4 Firmware
- 3D Canvas & Stage Shell
- Firmware Pane UI
- VIA HID Command Protocol
- 2D/3D Keycap Rendering
- Lighting Studio & Heart Painter
- Key Layout & Save/Load
- Studio Channel 4 Behaviors
- WebHID Shim & Device IDs
- Connect Hub & Layer Control
- Keycode Picker UI
- Electronic Manual Pane
- Macro API & Serialization
- Dynamic Menu Generator
- Studio Inspectors & Styles
- Studio Profiles & Settings
- Devicesthunks Module
- Custom Control Module
- Stage Bar Module
- Macro Recorder Module
- Keyboard Api Module
- Utilitydrawers Module
- Home Module
- Custom Keycode Modal Module
- Server Module
- Keymapslice Module
- Badge Module
- Rgbinspector Module
- Advanced Keys Module
- Settings Module
- Keycap Module
- Custom Key Builder Module
- Qk61 Led Map Module
- Profilesinspector Module
- Script Mode Module
- Macrosinspector Module
- Keycodes Version Module
- Package Module
- Global Module
- Keycap Module
- Tsconfig Module
- Save Load Module
- Key Module
- Color Picker Module
- Configure Module
- Device Store Module
- Keyboard Api Module
- Build Module
- Macros Module
- Macro Detail Module
- Errorsslice Module
- Definitionsslice Module
- Keycode Sequence Components Module
- Errors Module
- Keyboard Api Module
- Color Picker Module
- Hsvcolorwheel Module
- Offline Studio Module
- Static.D Module
- Color Math Module
- Lighting Studio Module
- Topbar Module
- Case Module
- Index Module
- Macro Api.Common Module
- Loading Text Module
- Accent Range Module
- Color Palette Picker Module
- Icon Button Module
- Host Keyboard Layout Badge Module
- Cidoo Qk61 V2 Module
- Range Constraints Module
- Readme Module
- Qk61 Live Modes Module
- Case Module
- Language Select Module
- Keyboard Values Module
- Note Module
- Chippy Loader Module
- Accent Slider Module
- Grid Module
- Package Module
- Via App Store Module
- Tsconfig.Node Module
- Download Definition Module
- Tooltip Module
- Color Picker Module
- Settingsslice Module
- Custom Keycode Modal Module

## God Nodes (most connected - your core abstractions)
1. `KeyboardAPI` - 94 edges
2. `useAppSelector` - 89 edges
3. `react` - 78 edges
4. `styled-components` - 66 edges
5. `LightingStudioPane()` - 66 edges
6. `useAppDispatch` - 64 edges
7. `FirmwarePane()` - 57 edges
8. `RgbInspector()` - 56 edges
9. `getSelectedConnectedDevice` - 48 edges
10. `getSelectedKeyboardAPI` - 47 edges

## Surprising Connections (you probably didn't know these)
- `Per-Key RGB Heart Painter and Flash 0x1BC00` --conceptually_related_to--> `Custom QMK Firmware Studio v4 (0x53524704)`  [INFERRED]
  README.md → firmware/cidoo-qk61-v2-studio/README.md
- `Oracle VM Private Hub (Cloudflare Tunnel + Cookie Auth)` --conceptually_related_to--> `CIDOO QK61 V2 VIA Studio Web App`  [INFERRED]
  deploy/oracle-private-hub/README.md → README.md
- `getKeysKeys()` --indirect_call--> `calculatePointPosition()`  [INFERRED]
  src/components/n-links/key-group.ts → src/utils/keyboard-rendering.ts
- `Badge()` --indirect_call--> `getConnectedDevices()`  [INFERRED]
  src/components/panes/configure-panes/badge.tsx → src/store/devicesSlice.ts
- `CustomKeyBuilder()` --indirect_call--> `getLayerNames()`  [INFERRED]
  src/components/panes/configure-panes/custom-key-builder.tsx → src/store/settingsSlice.ts

## Import Cycles
- 2-file cycle: `src/components/panes/configure-panes/custom/menu-generator.tsx -> src/store/menusSlice.ts -> src/components/panes/configure-panes/custom/menu-generator.tsx`
- 2-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/errorsSlice.ts`
- 2-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/types/types.ts -> src/components/void/test-keyboard-sounds.ts`
- 3-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/store/settingsSlice.ts -> src/utils/device-store.ts -> src/components/void/test-keyboard-sounds.ts`
- 3-file cycle: `src/components/panes/configure-panes/custom/menu-generator.tsx -> src/components/panes/configure-panes/lighting-studio.tsx -> src/store/menusSlice.ts -> src/components/panes/configure-panes/custom/menu-generator.tsx`
- 3-file cycle: `src/store/index.ts -> src/store/menusSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/store/index.ts -> src/store/keymapSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/store/index.ts -> src/store/macrosSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/devicesSlice.ts`
- 3-file cycle: `src/store/firmwareSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/firmwareSlice.ts`
- 3-file cycle: `src/store/definitionsSlice.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/definitionsSlice.ts`
- 3-file cycle: `src/store/errorsListener.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/errorsListener.ts`
- 3-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/firmwareSlice.ts -> src/store/errorsSlice.ts`
- 4-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/store/settingsSlice.ts -> src/utils/keyboard-rendering.ts -> src/utils/device-store.ts -> src/components/void/test-keyboard-sounds.ts`
- 4-file cycle: `src/components/inputs/color-palette-picker.tsx -> src/store/menusSlice.ts -> src/components/panes/configure-panes/custom/menu-generator.tsx -> src/components/panes/configure-panes/custom/custom-control.tsx -> src/components/inputs/color-palette-picker.tsx`
- 4-file cycle: `src/store/definitionsSlice.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/menusSlice.ts -> src/store/definitionsSlice.ts`
- 4-file cycle: `src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/menusSlice.ts -> src/store/devicesSlice.ts`
- 4-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/menusSlice.ts -> src/store/firmwareSlice.ts -> src/store/errorsSlice.ts`
- 4-file cycle: `src/store/firmwareSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/menusSlice.ts -> src/store/firmwareSlice.ts`
- 4-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/menusSlice.ts -> src/utils/keyboard-api.ts -> src/store/errorsSlice.ts`

## Hyperedges (group relationships)
- **Studio v4 Channel 4 Hardware Features** — firmware_cidoo_qk61_v2_studio_readme_studio_v4, firmware_cidoo_qk61_v2_studio_readme_faceit_snap_tap, firmware_cidoo_qk61_v2_studio_readme_studio_debounce, firmware_cidoo_qk61_v2_studio_readme_fn_layer_hint, firmware_cidoo_qk61_v2_studio_readme_bt_eco_mode [EXTRACTED 1.00]

## Communities (99 total, 8 thin omitted)

### Community 0 - "Package Dependencies & Vite"
Cohesion: 0.04
Nodes (68): dependencies, downshift@^7.2.1, @fortawesome/fontawesome-svg-core@^6.3.0, @fortawesome/free-brands-svg-icons@^6.3.0, @fortawesome/free-solid-svg-icons@^6.3.0, @fortawesome/react-fontawesome@^0.2.0, json-stringify-pretty-compact@^4.0.0, lodash.defaultsdeep@^4.6.1 (+60 more)

### Community 1 - "Keyboard Stage & Sound Test"
Cohesion: 0.07
Nodes (48): react-redux@^9.1.2, react-redux, @the-via/reader, ConfigureKeyboard(), EMPTY_KEYMAP, getKeyboardCanvas(), EMPTY_ARR, EMPTY_KEYMAP (+40 more)

### Community 2 - "Keycode & Layout Tables"
Cohesion: 0.03
Nodes (3): DEFAULT_HOST_KEYBOARD_LAYOUT, KeycodeLUT, KeymapExtra

### Community 3 - "Menus & Device State"
Cohesion: 0.09
Nodes (55): handleProbeFirmware(), applyProfile(), getSelectedConnectedDevice, getSelectedKeyboardAPI, saveConnectedDeviceToOfflineDraft(), getSelectedFirmwareVersion, redoKeymap(), undoKeymap() (+47 more)

### Community 4 - "QMK Studio v4 Firmware"
Cohesion: 0.07
Nodes (47): get_tapping_term(), housekeeping_task_user(), keyboard_post_init_user(), logo_led_override_user(), process_record_user(), qk61_studio_via_command(), rgb_matrix_indicators_advanced_user(), snap_reconcile_axis() (+39 more)

### Community 5 - "3D Canvas & Stage Shell"
Cohesion: 0.09
Nodes (37): react, @react-spring/three, @react-three/drei, @react-three/fiber, three, component, title, AccentButtonLarge (+29 more)

### Community 6 - "Firmware Pane UI"
Cohesion: 0.07
Nodes (45): ActionRow, CodeChip, Container, DEFAULT_SNAP_COLOR, ExternalBtn, FilterPill, FilterPills, FirmwarePane() (+37 more)

### Community 7 - "VIA HID Command Protocol"
Cohesion: 0.04
Nodes (49): APICommand, BACKLIGHT_CONFIG_GET_VALUE, BACKLIGHT_CONFIG_SAVE, BACKLIGHT_CONFIG_SET_VALUE, BOOTLOADER_JUMP, CUSTOM_MENU_GET_VALUE, CUSTOM_MENU_SAVE, CUSTOM_MENU_SET_VALUE (+41 more)

### Community 8 - "2D/3D Keycap Rendering"
Cohesion: 0.10
Nodes (30): getKeycapSharedProps(), getKeysKeys(), getKeysKeysIndices(), getLabels(), keyColorsToPalette(), getPosition(), KeyGroup(), KeyboardCanvas() (+22 more)

### Community 9 - "Lighting Studio & Heart Painter"
Cohesion: 0.07
Nodes (37): BUILTIN_SCENES, Card, CardHeader, CardMeta, CardTitle, classifyBacklightEffect(), DualGrid, EffectCategory (+29 more)

### Community 10 - "Key Layout & Save/Load"
Cohesion: 0.09
Nodes (38): saveLayout(), exportJson(), COMPACT_MOD_MAP, formatAdvancedKeycapLegend(), getCodeForByte(), getCodeForLayerByte(), getCustomKeycodeIndex(), getLabelForByte() (+30 more)

### Community 11 - "Studio Channel 4 Behaviors"
Cohesion: 0.10
Nodes (4): applyDebounce(), loadStudioBehaviorsFromDevice(), setStudioHardwareOption(), KeyboardAPI

### Community 12 - "WebHID Shim & Device IDs"
Cohesion: 0.07
Nodes (31): CIDOO_QK61_V2_PRODUCT_ID, CIDOO_QK61_V2_VENDOR_ID, CIDOO_QK61_V2_VPID, attachedDevices, eventWaitBuffer, ExtendedHID, getVIAPathIdentifier(), globalBuffer (+23 more)

### Community 13 - "Connect Hub & Layer Control"
Cohesion: 0.08
Nodes (33): ClickCover, Container, IconActionButton, Label, LayerAlias, LayerButton, LayerControl(), LayerPills (+25 more)

### Community 14 - "Keycode Picker UI"
Cohesion: 0.09
Nodes (36): component(), title, Button, ClearSearchButton, CurrentKeyBadge, CustomKeycode, EmptySearch, generateKeycodeCategories() (+28 more)

### Community 15 - "Electronic Manual Pane"
Cohesion: 0.10
Nodes (36): ActionText, ClearBtn, ComboRow, Container, FilterPill, FilterPills, HeaderCard, HoldTag (+28 more)

### Community 16 - "Macro API & Serialization"
Cohesion: 0.09
Nodes (29): isAutocompleteKeycode(), convertToTapsAndChords(), DelayTerminator, KeyAction, Delay, Down, Tap, Up (+21 more)

### Community 17 - "Dynamic Menu Generator"
Cohesion: 0.08
Nodes (29): component, title, Category, categoryGenerator(), Container, CustomPane, elemLabeler(), getIconFromLabel() (+21 more)

### Community 18 - "Studio Inspectors & Styles"
Cohesion: 0.17
Nodes (27): formatByteShort(), resolveCodeToByte(), MINI_PICKER_MODS, MOD_OPTIONS, RemapInspector(), assignByte(), assignCode(), renderKeySelector() (+19 more)

### Community 19 - "Studio Profiles & Settings"
Cohesion: 0.11
Nodes (28): getSelectedSRGBTheme, initialState, SettingsState, STUDIO_KEYCAP_THEME, PropertiesOfType, MacroEditorSettings, TestKeyboardSoundsSettings, StudioComboSlot (+20 more)

### Community 20 - "Devicesthunks Module"
Cohesion: 0.11
Nodes (16): tryForgetDevice(), getConnectedDevices(), getConnectedRealDevices, getForceAuthorize(), getSupportedIds(), activateOfflineStudio(), reloadConnectedDevices(), selectConnectedDevice() (+8 more)

### Community 21 - "Custom Control Module"
Cohesion: 0.10
Nodes (20): AccentButton, AccentButtonBase, AccentButtonProps, AccentUploadButton(), Props, ArrayColorPicker(), PelpiInput, PelpiMeta (+12 more)

### Community 22 - "Stage Bar Module"
Cohesion: 0.11
Nodes (23): loadLayout(), Bar, ConfigureStageBar(), handleResetDraft(), handleSaveToDraft(), handleSyncToUsb(), showNotice(), ControlButton (+15 more)

### Community 23 - "Macro Recorder Module"
Cohesion: 0.12
Nodes (20): Deletable(), DeletableContainer, getSequenceItemComponent(), cleanKeycodeSequence(), componentJoin(), KeycodeMap, MacroRecorder(), MacroSequenceContainer (+12 more)

### Community 24 - "Keyboard Api Module"
Cohesion: 0.07
Nodes (25): APICommandValueToName, cache, Column, Command, CommandQueue, CommandQueueArgs, CommandQueueEntry, GetCustomMenuValueOptions (+17 more)

### Community 25 - "Utilitydrawers Module"
Cohesion: 0.13
Nodes (23): @fortawesome/free-solid-svg-icons, @fortawesome/react-fontawesome, react-i18next, LeftRail(), NAV_ITEMS, NavButton, Rail, StudioShell() (+15 more)

### Community 26 - "Home Module"
Cohesion: 0.10
Nodes (16): ErrorHome, Home(), HomeProps, timeoutRepeater(), UsbError, UsbErrorHeading, UsbErrorIcon, UsbErrorWebHIDLink (+8 more)

### Community 27 - "Custom Keycode Modal Module"
Cohesion: 0.16
Nodes (24): PrimaryAccentButton, advancedKeyCodeFromInput(), AutocompleteContainer, AutocompleteItemRow, basicByteFromInput(), getInputItems(), hexFromInput(), inputIsAdvancedKeyCode() (+16 more)

### Community 28 - "Server Module"
Cohesion: 0.12
Nodes (20): clearFailures(), DIST_DIR, failedByIp, getClientIp(), isHttpsRequest(), isRateLimited(), MIME_TYPES, PORT (+12 more)

### Community 29 - "Keymapslice Module"
Cohesion: 0.17
Nodes (19): getSelectedDefinition, getSelectedKeyDefinitions, clearCurrentLayer(), cloneLayers(), copyLayerToCurrent(), getSelectedLayerIndex(), getSelectedPaletteColor, getSelectedRawLayer (+11 more)

### Community 30 - "Badge Module"
Cohesion: 0.14
Nodes (19): Badge(), ClickCover, ConnectedKeyboardDefinition, Container, KeyboardButton, KeyboardList, KeyboardSelectors(), KeyboardTitle (+11 more)

### Community 31 - "Rgbinspector Module"
Cohesion: 0.14
Nodes (22): applyPresetPattern(), handleStreamToKeyboard(), BUILTIN_SCENES, EffectChip, EffectsList, extractMenuOptions(), RgbInspector(), applyColorToSelected() (+14 more)

### Community 32 - "Advanced Keys Module"
Cohesion: 0.11
Nodes (22): assignCodeString(), ACTION_CATALOG, ActionCategory, ActionTileDef, BEHAVIOR_KEY_OPTIONS, advancedKeycodeToString(), advancedStringToKeycode(), leftModifierValueToKey (+14 more)

### Community 33 - "Settings Module"
Cohesion: 0.15
Nodes (18): AccentSelect(), customStyles, VIACustomItem, ControlRow, Detail, Label, Container, DiagnosticContainer (+10 more)

### Community 34 - "Keycap Module"
Cohesion: 0.24
Nodes (19): Keycap2DTooltip(), ComboKeyBGContainer, ComboKeyBoundingContainer, ComboKeycap(), ComboKeyRectContainer, CanvasContainer, CanvasContainerBG, KeycapContainer (+11 more)

### Community 35 - "Custom Key Builder Module"
Cohesion: 0.16
Nodes (21): AssignBtn, BuilderWrapper, buildModComboString(), Card, CardHeader, CardHint, CardTitle, CodePreview (+13 more)

### Community 36 - "Qk61 Led Map Module"
Cohesion: 0.14
Nodes (20): handleBrushHexCommit(), BRUSH_SWATCHES, buildCodingZonesPattern(), buildDarkCanvas(), buildGamerPattern(), buildHeartPattern(), buildUkrainePattern(), clampByte() (+12 more)

### Community 37 - "Profilesinspector Module"
Cohesion: 0.13
Nodes (14): Pane(), ExportBundle, ProfileCard, ProfileList, ProfilesInspector(), captureCurrentSnapshot(), handleResetEeprom(), handleSaveNew() (+6 more)

### Community 38 - "Script Mode Module"
Cohesion: 0.17
Nodes (18): AutocompleteItem(), AutocompleteLoading(), findKeycodes(), Item, Keycode, KeycodeLabel, AutoHeightRow, DescriptionLabel (+10 more)

### Community 39 - "Macrosinspector Module"
Cohesion: 0.16
Nodes (18): FooterBar, KeycodeMap, MacrosInspector(), applyUniformDelay(), clearCurrentMacro(), deleteStepAt(), insertUniformDelay(), saveDraft() (+10 more)

### Community 40 - "Keycodes Version Module"
Cohesion: 0.15
Nodes (13): firmwareSlice, FirmwareState, FirmwareVersionMap, initialState, KeycodesVersionMap, decodeKeycodesVersion(), formatKeycodesVersion(), KeyboardValueReader (+5 more)

### Community 41 - "Package Module"
Cohesion: 0.11
Nodes (16): i18next@^23.10.1, i18next-browser-languagedetector@^7.2.0, i18next-resources-to-backend@^1.2.1, react-dom@^18.3.1, @webscopeio/react-textarea-autocomplete@^4.9.2, i18next, i18next-browser-languagedetector, i18next-resources-to-backend (+8 more)

### Community 42 - "Global Module"
Cohesion: 0.17
Nodes (13): VIALogo(), BrandLink, BrandModel, GlobalContainer, LeftGroup, NavTab, NavTabs, RightGroup (+5 more)

### Community 43 - "Keycap Module"
Cohesion: 0.13
Nodes (19): calculateTextureRects(), getMacroData(), Keycap, paintDebugLines(), paintEncoder(), paintKeycap(), paintKeycapLabel(), Point (+11 more)

### Community 44 - "Tsconfig Module"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, allowSyntheticDefaultImports, baseUrl, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx (+11 more)

### Community 45 - "Save Load Module"
Cohesion: 0.13
Nodes (13): component(), title, renderMacroError(), Container, Icon, isViaSaveFile(), SaveLoadPane, Title (+5 more)

### Community 46 - "Key Module"
Cohesion: 0.17
Nodes (15): buildLayerMenu(), mapEvtToKeycode(), generateMacros(), getByteForCode(), getByteForLayerCode(), getKeycodes(), isLayerCode(), QK61_TEST_KEYCODES (+7 more)

### Community 47 - "Color Picker Module"
Cohesion: 0.18
Nodes (5): ColorPicker, applyHex(), commitHex(), getHex(), getHSV()

### Community 48 - "Configure Module"
Cohesion: 0.21
Nodes (14): ConfigureGrid(), ConfigurePane(), filterInferredRows(), getRowsForKeyboard(), MenuContainer, Rows, SidebarLabel, ErrorsPaneConfig (+6 more)

### Community 49 - "Device Store Module"
Cohesion: 0.14
Nodes (16): TestKeyboardSoundsMode, Chromatic, Random, WickiHayden, loadSupportedIds(), DefinitionIndex, Settings, builtInDefinitions (+8 more)

### Community 50 - "Keyboard Api Module"
Cohesion: 0.16
Nodes (4): shiftBufferFrom16Bit(), shiftBufferTo16Bit(), shiftFrom16Bit(), shiftTo16Bit()

### Community 51 - "Build Module"
Cohesion: 0.12
Nodes (15): runs-on, steps, jobs, build, name, on, pull_request, push (+7 more)

### Community 52 - "Macros Module"
Cohesion: 0.20
Nodes (12): component, title, Container, Icon, MacroPane, MenuContainer, Pane(), Title (+4 more)

### Community 53 - "Macro Detail Module"
Cohesion: 0.21
Nodes (13): BufferSizeUsage(), CenterTabContainer, MacroDetailPane(), MacroTab, MetaBadge, MetaBar, MetaInput, printBytesUsed() (+5 more)

### Community 54 - "Errorsslice Module"
Cohesion: 0.18
Nodes (12): captureError(), errorsListenerMiddleware, AppError, errorsSlice, ErrorsState, extractMessageFromKeyboardAPIError(), formatBytes(), getErrorTimestamp() (+4 more)

### Community 55 - "Definitionsslice Module"
Cohesion: 0.20
Nodes (11): @reduxjs/toolkit, definitionsSlice, DefinitionsState, initialState, reloadDefinitions(), AppThunk, RootState, AuthorizedDevice (+3 more)

### Community 56 - "Keycode Sequence Components Module"
Cohesion: 0.16
Nodes (12): capitalize(), CharacterStreamContainer, CharacterStreamLabel, getSequenceLabel(), KeycodeDownLabel, KeycodePressLabel, KeycodeSequenceLabel, KeycodeSequenceWait (+4 more)

### Community 57 - "Errors Module"
Cohesion: 0.26
Nodes (13): AppErrors(), Container, ErrorBadgeLink, ErrorLink(), ErrorListContainer(), Errors(), IconButtonGroupContainer, printId() (+5 more)

### Community 58 - "Keyboard Api Module"
Cohesion: 0.17
Nodes (3): getMessageFromError(), eqArr(), parseUISyncRequest()

### Community 59 - "Color Picker Module"
Cohesion: 0.24
Nodes (12): Color, ColorHexContainer, ColorHexInput, ColorInner, ColorLens, ColorOuter, ColorPickerContainer, ColorPreview (+4 more)

### Community 60 - "Hsvcolorwheel Module"
Cohesion: 0.23
Nodes (11): CALIBRATED_HS_SWATCHES, HsvColorWheel(), onPointerDown(), SideColumn, Swatch, Swatches, WheelDot, WheelLayout (+3 more)

### Community 61 - "Offline Studio Module"
Cohesion: 0.19
Nodes (13): buildMatrixFromKeyList(), createDefaultOfflineDraft(), createDefaultQk61Layers(), DEFAULT_OFFLINE_LIGHTING_DATA, LAYER_0_CODES, LAYER_1_CODES, LAYER_2_CODES, LAYER_3_CODES (+5 more)

### Community 62 - "Static.D Module"
Cohesion: 0.14
Nodes (11): *.bmp, *.css, *.gif, *.glb, *.gltf, *.jpeg, *.jpg, *.json5 (+3 more)

### Community 63 - "Color Math Module"
Cohesion: 0.27
Nodes (9): calcRadialHue(), calcRadialMagnitude(), getColorByte(), getContrastRatio(), getReadableAccentForMode(), getReadableTextOnAccent(), getRelativeLuminance(), toDegrees() (+1 more)

### Community 64 - "Lighting Studio Module"
Cohesion: 0.15
Nodes (11): ColorCursor, ColorMetaBar, ColorPad, ColorPadOverlay, ColorPadShell, ColorPreviewPill, InlineColorPicker(), onPointerDown() (+3 more)

### Community 65 - "Topbar Module"
Cohesion: 0.27
Nodes (12): handleConnectClick(), PrimaryBtn, Bar, BrandDot, BrandTitle, Cluster, LangBtn, LangSwitch (+4 more)

### Community 66 - "Case Module"
Cohesion: 0.24
Nodes (12): BREATHING_PREVIEW_EFFECTS, Case, CaseGroup, CaseInsideBorder, InnerCase, LogoLedStrip, OuterCase, plateBreath (+4 more)

### Community 67 - "Index Module"
Cohesion: 0.22
Nodes (6): getBasicKeyToByte, getIsDelaySupported, getByteToKey(), getBasicKeyDict(), getMacroAPI(), isDelaySupported()

### Community 68 - "Macro Api.Common Module"
Cohesion: 0.26
Nodes (4): IMacroAPI, MacroAPI, MacroAPIV11, RawKeycodeSequence

### Community 69 - "Loading Text Module"
Cohesion: 0.22
Nodes (9): styled-components, LoadingLabel, Loading, Searching, LoadingText, Props, EncoderKey(), EncoderKeyContainer (+1 more)

### Community 70 - "Accent Range Module"
Cohesion: 0.27
Nodes (6): AccentRange(), Container, RangeValueDisplay, SliderInput, StyledNumberInput, getShowSliderValuesMode()

### Community 71 - "Color Palette Picker Module"
Cohesion: 0.27
Nodes (8): ColorPalettePicker(), ColorPalettePickerContainer, ConnectedColorPalettePicker(), PreviousColorContainer, PreviousColorOption, Props, getRGB(), getRGBPrime()

### Community 72 - "Icon Button Module"
Cohesion: 0.33
Nodes (9): IconButton, IconButtonContainer, IconButtonUnfilledContainer, IconToggleContainer, IconButtonTooltip(), MacroControlGroupContainer, MacroControlGroupDivider, MacroEditControls() (+1 more)

### Community 73 - "Host Keyboard Layout Badge Module"
Cohesion: 0.29
Nodes (9): ClickCover, Container, HostKeyboardLayoutBadge(), LayoutButton, LayoutList, layoutOptions, LayoutTitle, getHostKeyboardLayout() (+1 more)

### Community 74 - "Cidoo Qk61 V2 Module"
Cohesion: 0.18
Nodes (9): CIDOO_QK61_V2_CUSTOM_FW_DOWNLOAD_PATH, CIDOO_QK61_V2_CUSTOM_FW_FILENAME, CIDOO_QK61_V2_CUSTOM_KEYCODES, CIDOO_QK61_V2_JSON_DOWNLOAD_PATH, CIDOO_QK61_V2_JSON_FILENAME, CIDOO_QK61_V2_PROFILE, CIDOO_QK61_V2_RAW_DEFINITION, isCidooQk61V2Vpid() (+1 more)

### Community 75 - "Range Constraints Module"
Cohesion: 0.27
Nodes (10): clamp(), constraintBoundary(), decodeRangeValue(), getRangeBounds(), LogicalRangeValues, RangeControl, RangeControlMap, referenceId() (+2 more)

### Community 76 - "Readme Module"
Cohesion: 0.20
Nodes (9): Oracle VM Private Hub (Cloudflare Tunnel + Cookie Auth), Wireless BT/2.4G Eco Mode (Channel 4 0x11), FACEIT Snap Tap SOCD (ST_SNAP 0x7E40), Fn Layer Hint Live Overlay (Channel 4 0x10), Real-time Debounce Tuning (Channel 4 0x0F), Custom QMK Firmware Studio v4 (0x53524704), CIDOO QK61 V2 VIA Studio Web App, Offline Studio 4-Layer Editing and USB Sync (+1 more)

### Community 77 - "Qk61 Live Modes Module"
Cohesion: 0.24
Nodes (9): startAudioVisualizer(), startAudio(), QK61_KEY_LED_COUNT, AUDIO_BAND_COLUMNS, AUDIO_PALETTES, AudioPaletteId, extractAudioBandLevels(), PomodoroPhase (+1 more)

### Community 78 - "Case Module"
Cohesion: 0.27
Nodes (7): Case, Heart, makePlateShape(), makeShape2(), SimplePlate(), getSelectedTheme, KeycapMetric

### Community 79 - "Language Select Module"
Cohesion: 0.39
Nodes (7): ClickCover, Container, LanguageButton, LanguageList, LanguageSelect(), LanguageSelectors(), TriggerButton

### Community 80 - "Keyboard Values Module"
Cohesion: 0.22
Nodes (7): KeyboardValue, DEVICE_INDICATION, FIRMWARE_VERSION, KEYCODES_VERSION, LAYOUT_OPTIONS, SWITCH_MATRIX_STATE, UPTIME

### Community 81 - "Note Module"
Cohesion: 0.36
Nodes (5): getAudioContext(), getGlobalAmp(), midiNoteToFrequency(), Note, setGlobalAmpGain()

### Community 82 - "Chippy Loader Module"
Cohesion: 0.43
Nodes (7): ChippyLoader(), CircleContainer, defaultChippy, LoaderContainer, Props, SvgComponent(), getDarkenedColor()

### Community 83 - "Accent Slider Module"
Cohesion: 0.39
Nodes (6): AccentSlider(), hiddenOnChange(), HiddenInput, Props, Slider, Switch

### Community 84 - "Grid Module"
Cohesion: 0.25
Nodes (7): CategoryIconContainer, Cell, ConfigureFlexCell, IndentedControlRow, SinglePaneFlexCell, SubLabel, SubmenuCell

### Community 85 - "Package Module"
Cohesion: 0.29
Nodes (7): scripts, build, dev, find-deadcode, format, lint, preview

### Community 86 - "Via App Store Module"
Cohesion: 0.48
Nodes (3): Store, StoreData, initDeviceStore()

### Community 88 - "Tsconfig.Node Module"
Cohesion: 0.29
Nodes (6): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, include

### Community 89 - "Download Definition Module"
Cohesion: 0.33
Nodes (3): fetch, fs, settings

### Community 90 - "Tooltip Module"
Cohesion: 0.53
Nodes (4): CategoryMenuTooltip(), KeycapTooltip(), ProgressBarTooltip(), Tooltip()

### Community 92 - "Settingsslice Module"
Cohesion: 0.50
Nodes (5): settingsSlice, toggleBool(), updateCSSVariables(), setSettings(), saveStudioMetadata()

## Knowledge Gaps
- **86 isolated node(s):** `Searching`, `Loading`, `Random`, `WickiHayden`, `Chromatic` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 597 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `3D Canvas & Stage Shell` to `Package Dependencies & Vite`, `Keyboard Stage & Sound Test`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Electronic Manual Pane`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `Custom Control Module`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Settings Module`, `Keycap Module`, `Custom Key Builder Module`, `Profilesinspector Module`, `Script Mode Module`, `Macrosinspector Module`, `Global Module`, `Keycap Module`, `Save Load Module`, `Key Module`, `Configure Module`, `Macros Module`, `Macro Detail Module`, `Keycode Sequence Components Module`, `Errors Module`, `Color Picker Module`, `Hsvcolorwheel Module`, `Topbar Module`, `Case Module`, `Accent Range Module`, `Color Palette Picker Module`, `Host Keyboard Layout Badge Module`, `Case Module`, `Language Select Module`, `Accent Slider Module`, `Tooltip Module`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `LightingStudioPane()` (e.g. with `getPerKeyBrushColor()` and `getPerKeyStreamActive()`) actually correct?**
  _`LightingStudioPane()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Searching`, `Loading`, `Random` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Package Dependencies & Vite` be split into smaller, more focused modules?**
  _Cohesion score 0.03903420523138833 - nodes in this community are weakly interconnected._
- **Why does `styled-components` connect `Loading Text Module` to `Package Dependencies & Vite`, `Keyboard Stage & Sound Test`, `3D Canvas & Stage Shell`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Electronic Manual Pane`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `Custom Control Module`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Settings Module`, `Keycap Module`, `Custom Key Builder Module`, `Profilesinspector Module`, `Script Mode Module`, `Macrosinspector Module`, `Global Module`, `Save Load Module`, `Configure Module`, `Macros Module`, `Macro Detail Module`, `Keycode Sequence Components Module`, `Errors Module`, `Color Picker Module`, `Hsvcolorwheel Module`, `Topbar Module`, `Case Module`, `Accent Range Module`, `Color Palette Picker Module`, `Icon Button Module`, `Host Keyboard Layout Badge Module`, `Language Select Module`, `Chippy Loader Module`, `Accent Slider Module`, `Grid Module`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Keyboard Stage & Sound Test` be split into smaller, more focused modules?**
  _Cohesion score 0.06672519754170325 - nodes in this community are weakly interconnected._
- **Why does `useAppSelector` connect `Keyboard Stage & Sound Test` to `3D Canvas & Stage Shell`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `Custom Control Module`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Settings Module`, `Custom Key Builder Module`, `Profilesinspector Module`, `Macrosinspector Module`, `Global Module`, `Save Load Module`, `Configure Module`, `Macros Module`, `Macro Detail Module`, `Errors Module`, `Topbar Module`, `Case Module`, `Accent Range Module`, `Host Keyboard Layout Badge Module`, `Case Module`, `Chippy Loader Module`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._