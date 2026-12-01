# Graph Report - via  (2026-12-01)

## Corpus Check
- 253 files · ~228,796 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 3, .ttf 2, .glb 2)

## Summary
- 2152 nodes · 6131 edges · 87 communities (79 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 216 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a7811b51`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Package Dependencies & Vite
- useAppSelector
- Keycode & Layout Tables
- Menus & Device State
- QMK Studio v4 Firmware
- two-string/canvas-router.tsx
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
- macro-api/index.ts
- Dynamic Menu Generator
- Studio Inspectors & Styles
- settingsSlice.ts
- KeyboardStage.tsx
- custom-control.tsx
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
- styled-components
- Custom Key Builder Module
- Qk61 Led Map Module
- Profilesinspector Module
- Script Mode Module
- Macrosinspector Module
- definitionsSlice.ts
- dependencies
- Global Module
- Keycap Module
- Tsconfig Module
- Save Load Module
- Key Module
- react
- StudioValueId
- updateCustomMenuRangeValue
- macro-api.common.ts
- Build Module
- Macros Module
- AccentButton
- use-keycode-recorder.ts
- usbDetect
- Keycode Sequence Components Module
- Errors Module
- handleClick
- color-math.ts
- Hsvcolorwheel Module
- UtilityDrawers.tsx
- Static.D Module
- RawKeycodeSequenceAction
- onPointerDown
- DisplayMode
- Case Module
- Index Module
- Macro Api.Common Module
- layouts.tsx
- Accent Range Module
- Icon Button Module
- Host Keyboard Layout Badge Module
- Readme Module
- Qk61 Live Modes Module
- Case Module
- Language Select Module
- Note Module
- Accent Slider Module
- Package Module
- Tsconfig.Node Module
- Download Definition Module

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
- `ConfigureKeyboard()` --indirect_call--> `getShowKeyPainter()`  [INFERRED]
  src/components/n-links/keyboard/configure.tsx → src/store/menusSlice.ts
- `Test()` --indirect_call--> `getIsTestMatrixEnabled()`  [INFERRED]
  src/components/n-links/keyboard/test.tsx → src/store/settingsSlice.ts

## Import Cycles
- 2-file cycle: `src/components/panes/configure-panes/custom/menu-generator.tsx -> src/store/menusSlice.ts -> src/components/panes/configure-panes/custom/menu-generator.tsx`
- 2-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/errorsSlice.ts`
- 2-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/types/types.ts -> src/components/void/test-keyboard-sounds.ts`
- 3-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/store/settingsSlice.ts -> src/utils/device-store.ts -> src/components/void/test-keyboard-sounds.ts`
- 3-file cycle: `src/store/definitionsSlice.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/definitionsSlice.ts`
- 3-file cycle: `src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/devicesSlice.ts`
- 3-file cycle: `src/store/errorsListener.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/errorsListener.ts`
- 3-file cycle: `src/store/errorsSlice.ts -> src/store/index.ts -> src/store/firmwareSlice.ts -> src/store/errorsSlice.ts`
- 3-file cycle: `src/store/firmwareSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/firmwareSlice.ts`
- 3-file cycle: `src/store/index.ts -> src/store/keymapSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/store/index.ts -> src/store/macrosSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/store/index.ts -> src/store/menusSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts`
- 3-file cycle: `src/components/panes/configure-panes/custom/menu-generator.tsx -> src/components/panes/configure-panes/lighting-studio.tsx -> src/store/menusSlice.ts -> src/components/panes/configure-panes/custom/menu-generator.tsx`
- 4-file cycle: `src/components/void/test-keyboard-sounds.ts -> src/store/settingsSlice.ts -> src/utils/keyboard-rendering.ts -> src/utils/device-store.ts -> src/components/void/test-keyboard-sounds.ts`
- 4-file cycle: `src/store/definitionNameSlice.ts -> src/store/definitionsSlice.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/definitionNameSlice.ts`
- 4-file cycle: `src/store/definitionNameSlice.ts -> src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/definitionNameSlice.ts`
- 4-file cycle: `src/store/definitionsSlice.ts -> src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/definitionsSlice.ts`
- 4-file cycle: `src/store/definitionsSlice.ts -> src/store/firmwareSlice.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/definitionsSlice.ts`
- 4-file cycle: `src/store/definitionsSlice.ts -> src/store/firmwareSlice.ts -> src/utils/keyboard-api.ts -> src/store/index.ts -> src/store/definitionsSlice.ts`
- 4-file cycle: `src/store/devicesSlice.ts -> src/utils/keyboard-api.ts -> src/store/errorsSlice.ts -> src/store/index.ts -> src/store/devicesSlice.ts`

## Hyperedges (group relationships)
- **Studio v4 Channel 4 Hardware Features** — firmware_cidoo_qk61_v2_studio_readme_studio_v4, firmware_cidoo_qk61_v2_studio_readme_faceit_snap_tap, firmware_cidoo_qk61_v2_studio_readme_studio_debounce, firmware_cidoo_qk61_v2_studio_readme_fn_layer_hint, firmware_cidoo_qk61_v2_studio_readme_bt_eco_mode [EXTRACTED 1.00]

## Communities (87 total, 8 thin omitted)

### Community 0 - "Package Dependencies & Vite"
Cohesion: 0.08
Nodes (34): devDependencies, husky@^8.0.3, @types/lodash.defaultsdeep@^4.6.7, @types/lodash.partition@^4.6.7, @types/raf-schd@^4.0.1, @types/react@^18.0.28, @types/react-dom@^18.0.11, @types/three@^0.169.0 (+26 more)

### Community 1 - "useAppSelector"
Cohesion: 0.12
Nodes (26): @the-via/reader, ConfigureKeyboard(), EMPTY_KEYMAP, getKeyboardCanvas(), EMPTY_ARR, EMPTY_KEYMAP, Test(), TestKeyboard() (+18 more)

### Community 2 - "Keycode & Layout Tables"
Cohesion: 0.03
Nodes (3): DEFAULT_HOST_KEYBOARD_LAYOUT, KeycodeLUT, KeymapExtra

### Community 3 - "Menus & Device State"
Cohesion: 0.08
Nodes (51): handleProbeFirmware(), loadLayout(), applyProfile(), handleImportFile(), loadDefinitionName(), getConnectedRealDevices, getSelectedConnectedDevice, getSelectedKeyboardAPI (+43 more)

### Community 4 - "QMK Studio v4 Firmware"
Cohesion: 0.07
Nodes (47): get_tapping_term(), housekeeping_task_user(), keyboard_post_init_user(), logo_led_override_user(), process_record_user(), qk61_studio_via_command(), rgb_matrix_indicators_advanced_user(), snap_reconcile_axis() (+39 more)

### Community 5 - "two-string/canvas-router.tsx"
Cohesion: 0.14
Nodes (19): wouter@^2.10.0, wouter, clampStageHeight(), DEFAULT_STAGE_HEIGHT, HandleGrip, HandleTrack, MIN_STAGE_HEIGHT, StageResizeHandle() (+11 more)

### Community 6 - "Firmware Pane UI"
Cohesion: 0.06
Nodes (51): ActionRow, CodeChip, Container, DEFAULT_SNAP_COLOR, ExternalBtn, FilterPill, FilterPills, FirmwarePane() (+43 more)

### Community 7 - "VIA HID Command Protocol"
Cohesion: 0.07
Nodes (30): APICommand, BACKLIGHT_CONFIG_GET_VALUE, BACKLIGHT_CONFIG_SAVE, BACKLIGHT_CONFIG_SET_VALUE, BOOTLOADER_JUMP, CUSTOM_MENU_GET_VALUE, CUSTOM_MENU_SAVE, CUSTOM_MENU_SET_VALUE (+22 more)

### Community 8 - "2D/3D Keycap Rendering"
Cohesion: 0.11
Nodes (30): getKeycapSharedProps(), getKeysKeys(), getKeysKeysIndices(), getLabels(), keyColorsToPalette(), getPosition(), KeyGroup(), KeyboardCanvas() (+22 more)

### Community 9 - "Lighting Studio & Heart Painter"
Cohesion: 0.07
Nodes (44): BUILTIN_SCENES, Card, CardHeader, CardMeta, CardTitle, classifyBacklightEffect(), ColorCursor, ColorMetaBar (+36 more)

### Community 10 - "Key Layout & Save/Load"
Cohesion: 0.12
Nodes (28): COMPACT_MOD_MAP, formatAdvancedKeycapLegend(), getCustomKeycodeIndex(), getLabelForByte(), getMacroKeycodeIndex(), getShortNameForKeycode(), IKeycode, isAlpha() (+20 more)

### Community 11 - "Studio Channel 4 Behaviors"
Cohesion: 0.05
Nodes (12): handleHardwarePatch(), applyDebounce(), loadStudioBehaviorsFromDevice(), setStudioHardwareOption(), eqArr(), KeyboardAPI, parseUISyncRequest(), shiftBufferFrom16Bit() (+4 more)

### Community 12 - "WebHID Shim & Device IDs"
Cohesion: 0.05
Nodes (38): CIDOO_QK61_V2_PRODUCT_ID, CIDOO_QK61_V2_VENDOR_ID, CIDOO_QK61_V2_VPID, attachedDevices, eventWaitBuffer, ExtendedHID, getVIAPathIdentifier(), globalBuffer (+30 more)

### Community 13 - "Connect Hub & Layer Control"
Cohesion: 0.07
Nodes (45): ConfigureGrid(), ConfigurePane(), filterInferredRows(), getRowsForKeyboard(), MenuContainer, ClickCover, Container, IconActionButton (+37 more)

### Community 14 - "Keycode Picker UI"
Cohesion: 0.13
Nodes (25): component(), title, Button, ClearSearchButton, CurrentKeyBadge, EmptySearch, generateKeycodeCategories(), Icon (+17 more)

### Community 15 - "Electronic Manual Pane"
Cohesion: 0.10
Nodes (36): ActionText, ClearBtn, ComboRow, Container, FilterPill, FilterPills, HeaderCard, HoldTag (+28 more)

### Community 16 - "macro-api/index.ts"
Cohesion: 0.14
Nodes (13): autocompleteKeycodes, getAutocompleteKeycodes(), isAutocompleteKeycode(), keycodesList, KeyAction, Delay, Down, Tap (+5 more)

### Community 17 - "Dynamic Menu Generator"
Cohesion: 0.08
Nodes (30): component, title, VIACustomItem, Category, categoryGenerator(), Container, CustomPane, elemLabeler() (+22 more)

### Community 18 - "Studio Inspectors & Styles"
Cohesion: 0.17
Nodes (31): ACTION_CATALOG, ActionCategory, ActionTileDef, BEHAVIOR_KEY_OPTIONS, formatByteShort(), resolveCodeToByte(), MINI_PICKER_MODS, MOD_OPTIONS (+23 more)

### Community 19 - "settingsSlice.ts"
Cohesion: 0.05
Nodes (56): TestKeyboardSoundsMode, Chromatic, Random, WickiHayden, elem, Store, loadSupportedIds(), getSelectedSRGBTheme (+48 more)

### Community 20 - "KeyboardStage.tsx"
Cohesion: 0.12
Nodes (18): CanvasArea, DragRect, GroupBar, KeyboardStage(), LayerDock, LayerTab, LayerTabs, MarqueeBox (+10 more)

### Community 21 - "custom-control.tsx"
Cohesion: 0.11
Nodes (25): ArrayColorPicker(), AdvancedControlProps, boxOrArr(), ControlGetSet, ControlMeta, decodeNullTerminatedUTF8(), getRangeValue(), Props (+17 more)

### Community 22 - "Stage Bar Module"
Cohesion: 0.09
Nodes (29): Bar, ConfigureStageBar(), handleResetDraft(), handleSaveToDraft(), handleSyncToUsb(), showNotice(), ControlButton, Divider (+21 more)

### Community 23 - "Macro Recorder Module"
Cohesion: 0.11
Nodes (21): Deletable(), DeletableContainer, getSequenceItemComponent(), SequenceLabelSeparator, WaitInput(), cleanKeycodeSequence(), componentJoin(), KeycodeMap (+13 more)

### Community 24 - "Keyboard Api Module"
Cohesion: 0.06
Nodes (31): APICommandValueToName, cache, Column, Command, CommandQueue, CommandQueueArgs, CommandQueueEntry, GetCustomMenuValueOptions (+23 more)

### Community 25 - "Utilitydrawers Module"
Cohesion: 0.11
Nodes (29): @fortawesome/react-fontawesome, react-i18next, handleConnectClick(), LeftRail(), NAV_ITEMS, NavButton, Rail, StudioShell() (+21 more)

### Community 26 - "Home Module"
Cohesion: 0.15
Nodes (15): ErrorHome, Home(), HomeProps, timeoutRepeater(), UsbError, UsbErrorHeading, UsbErrorIcon, UsbErrorWebHIDLink (+7 more)

### Community 27 - "Custom Keycode Modal Module"
Cohesion: 0.15
Nodes (22): PrimaryAccentButton, advancedKeyCodeFromInput(), AutocompleteContainer, AutocompleteItemRow, basicByteFromInput(), getInputItems(), hexFromInput(), inputIsAdvancedKeyCode() (+14 more)

### Community 28 - "Server Module"
Cohesion: 0.12
Nodes (20): clearFailures(), DIST_DIR, failedByIp, getClientIp(), isHttpsRequest(), isRateLimited(), MIME_TYPES, PORT (+12 more)

### Community 29 - "Keymapslice Module"
Cohesion: 0.17
Nodes (23): getSelectedDefinition, getSelectedKeyDefinitions, saveConnectedDeviceToOfflineDraft(), clearCurrentLayer(), cloneLayers(), copyLayerToCurrent(), getSelectedLayerIndex(), getSelectedPaletteColor (+15 more)

### Community 30 - "Badge Module"
Cohesion: 0.12
Nodes (22): Badge(), ClickCover, ConnectedKeyboardDefinition, Container, KeyboardButton, KeyboardList, KeyboardSelectors(), KeyboardTitle (+14 more)

### Community 31 - "Rgbinspector Module"
Cohesion: 0.15
Nodes (21): applyPresetPattern(), handleStreamToKeyboard(), BUILTIN_SCENES, EffectChip, EffectsList, extractMenuOptions(), RgbInspector(), applyColorToSelected() (+13 more)

### Community 32 - "Advanced Keys Module"
Cohesion: 0.12
Nodes (19): PelpiInput, PelpiMeta, PelpiKeycodeInput(), advancedKeycodeToString(), anyKeycodeToString(), leftModifierValueToKey, modCodes, modifierKeyToValue (+11 more)

### Community 33 - "Settings Module"
Cohesion: 0.11
Nodes (26): AccentSelect(), customStyles, CategoryIconContainer, Cell, ConfigureFlexCell, ControlRow, IndentedControlRow, Label (+18 more)

### Community 34 - "styled-components"
Cohesion: 0.06
Nodes (58): styled-components, ChippyLoader(), CircleContainer, defaultChippy, LoaderContainer, Props, SvgComponent(), CategoryMenuTooltip() (+50 more)

### Community 35 - "Custom Key Builder Module"
Cohesion: 0.16
Nodes (21): AssignBtn, BuilderWrapper, buildModComboString(), Card, CardHeader, CardHint, CardTitle, CodePreview (+13 more)

### Community 36 - "Qk61 Led Map Module"
Cohesion: 0.14
Nodes (20): handleBrushHexCommit(), BRUSH_SWATCHES, buildCodingZonesPattern(), buildDarkCanvas(), buildGamerPattern(), buildHeartPattern(), buildUkrainePattern(), clampByte() (+12 more)

### Community 37 - "Profilesinspector Module"
Cohesion: 0.12
Nodes (20): Pane(), saveLayout(), ExportBundle, ProfileCard, ProfileList, ProfilesInspector(), captureCurrentSnapshot(), exportJson() (+12 more)

### Community 38 - "Script Mode Module"
Cohesion: 0.21
Nodes (16): AutocompleteItem(), AutocompleteLoading(), findKeycodes(), Item, Keycode, KeycodeLabel, AutoHeightRow, DescriptionLabel (+8 more)

### Community 39 - "Macrosinspector Module"
Cohesion: 0.17
Nodes (17): FooterBar, KeycodeMap, MacrosInspector(), applyUniformDelay(), clearCurrentMacro(), deleteStepAt(), insertUniformDelay(), saveDraft() (+9 more)

### Community 40 - "definitionsSlice.ts"
Cohesion: 0.06
Nodes (43): @reduxjs/toolkit, definitionsSlice, DefinitionsState, getDefinitions(), initialState, reloadDefinitions(), captureError(), errorsListenerMiddleware (+35 more)

### Community 41 - "dependencies"
Cohesion: 0.05
Nodes (40): dependencies, downshift@^7.2.1, @fortawesome/fontawesome-svg-core@^6.3.0, @fortawesome/free-brands-svg-icons@^6.3.0, @fortawesome/free-solid-svg-icons@^6.3.0, @fortawesome/react-fontawesome@^0.2.0, i18next@^23.10.1, i18next-browser-languagedetector@^7.2.0 (+32 more)

### Community 42 - "Global Module"
Cohesion: 0.17
Nodes (13): VIALogo(), BrandLink, BrandModel, GlobalContainer, LeftGroup, NavTab, NavTabs, RightGroup (+5 more)

### Community 43 - "Keycap Module"
Cohesion: 0.17
Nodes (14): react-redux@^9.1.2, react-redux, calculateTextureRects(), getMacroData(), Keycap, paintDebugLines(), paintEncoder(), paintKeycap() (+6 more)

### Community 44 - "Tsconfig Module"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, allowSyntheticDefaultImports, baseUrl, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx (+11 more)

### Community 45 - "Save Load Module"
Cohesion: 0.13
Nodes (13): component(), title, renderMacroError(), Container, Icon, isViaSaveFile(), SaveLoadPane, Title (+5 more)

### Community 46 - "Key Module"
Cohesion: 0.25
Nodes (10): assignCodeString(), getByteForCode(), getByteForLayerCode(), isLayerCode(), QK61_TEST_KEYCODES, getQk61IndexByEvent(), TestKeys, useGlobalKeys() (+2 more)

### Community 47 - "react"
Cohesion: 0.21
Nodes (17): react, @react-spring/three, @react-three/drei, @react-three/fiber, three, AccentButtonLarge, Camera(), CanvasRouter() (+9 more)

### Community 48 - "StudioValueId"
Cohesion: 0.11
Nodes (19): StudioValueId, ART_COMMIT, BOOTLOADER, BT_ECO, COMBO_SLOT, DEBOUNCE, FN_HINT, GET_ART_CHUNK (+11 more)

### Community 49 - "updateCustomMenuRangeValue"
Cohesion: 0.17
Nodes (12): setBacklightBrightness(), setBacklightColor(), setLogoColor(), setMasterBrightness(), setBrightnessPct(), setSpeedPct(), applyLightingScene(), getCustomRangeControls (+4 more)

### Community 50 - "macro-api.common.ts"
Cohesion: 0.18
Nodes (13): convertToTapsAndChords(), DelayTerminator, KeyActionPrefix, mapCharToShiftedChar, mapKeycodeToCharacterStream, rawSequenceToOptimizedSequence(), splitExpression(), GroupedKeycodeSequenceAction (+5 more)

### Community 51 - "Build Module"
Cohesion: 0.12
Nodes (15): runs-on, steps, jobs, build, name, on, pull_request, push (+7 more)

### Community 52 - "Macros Module"
Cohesion: 0.17
Nodes (14): component, title, renderCategories(), MenuContainer, Container, Icon, MacroPane, MenuContainer (+6 more)

### Community 53 - "AccentButton"
Cohesion: 0.21
Nodes (8): AccentButton, AccentButtonBase, AccentButtonProps, AccentUploadButton(), Props, Controls, MessageDialog(), MessageDialogContainer

### Community 54 - "use-keycode-recorder.ts"
Cohesion: 0.24
Nodes (9): getEnabledMenusV3(), buildLayerMenu(), categoriesForKeycodeModule(), mapEvtToKeycode(), generateMacros(), getKeycodes(), getKeycodesForKeyboard(), heldKeys (+1 more)

### Community 56 - "Keycode Sequence Components Module"
Cohesion: 0.17
Nodes (12): react-textarea-autosize@^8.4.0, react-textarea-autosize, capitalize(), CharacterStreamContainer, CharacterStreamLabel, getSequenceLabel(), KeycodeDownLabel, KeycodePressLabel (+4 more)

### Community 57 - "Errors Module"
Cohesion: 0.23
Nodes (13): @fortawesome/free-solid-svg-icons, AppErrors(), Container, ErrorBadgeLink, ErrorLink(), ErrorListContainer(), Errors(), ErrorsPaneConfig (+5 more)

### Community 58 - "handleClick"
Cohesion: 0.29
Nodes (8): CustomKeycode, Keycode, KeycodeContent, handleClick(), renderCustomKeycode(), renderKeycode(), renderSelectedCategory(), keycodeInMaster()

### Community 59 - "color-math.ts"
Cohesion: 0.06
Nodes (31): ColorPalettePicker(), ColorPalettePickerContainer, ConnectedColorPalettePicker(), PreviousColorContainer, PreviousColorOption, Props, Color, ColorHexContainer (+23 more)

### Community 60 - "Hsvcolorwheel Module"
Cohesion: 0.15
Nodes (14): applyHex(), CALIBRATED_HS_SWATCHES, HsvColorWheel(), commitHex(), onPointerDown(), SideColumn, Swatch, Swatches (+6 more)

### Community 61 - "UtilityDrawers.tsx"
Cohesion: 0.46
Nodes (7): StudioBtn, Backdrop, ModalBody, ModalHeader, ModalShell, ModalTitle, UtilityDrawers()

### Community 62 - "Static.D Module"
Cohesion: 0.14
Nodes (11): *.bmp, *.css, *.gif, *.glb, *.gltf, *.jpeg, *.jpg, *.json5 (+3 more)

### Community 63 - "RawKeycodeSequenceAction"
Cohesion: 0.33
Nodes (6): RawKeycodeSequenceAction, CharacterStream, Delay, Down, Tap, Up

### Community 65 - "DisplayMode"
Cohesion: 0.40
Nodes (5): DisplayMode, Configure, ConfigureColors, Design, Test

### Community 66 - "Case Module"
Cohesion: 0.14
Nodes (17): BREATHING_PREVIEW_EFFECTS, Case, CaseGroup, CaseInsideBorder, InnerCase, LogoLedStrip, OuterCase, plateBreath (+9 more)

### Community 67 - "Index Module"
Cohesion: 0.24
Nodes (4): getBasicKeyToByte, getByteToKey(), getBasicKeyDict(), getMacroAPI()

### Community 68 - "Macro Api.Common Module"
Cohesion: 0.22
Nodes (4): IMacroAPI, MacroAPI, MacroAPIV11, RawKeycodeSequence

### Community 70 - "Accent Range Module"
Cohesion: 0.27
Nodes (6): AccentRange(), Container, RangeValueDisplay, SliderInput, StyledNumberInput, getShowSliderValuesMode()

### Community 72 - "Icon Button Module"
Cohesion: 0.33
Nodes (9): IconButton, IconButtonContainer, IconButtonUnfilledContainer, IconToggleContainer, IconButtonTooltip(), MacroControlGroupContainer, MacroControlGroupDivider, MacroEditControls() (+1 more)

### Community 73 - "Host Keyboard Layout Badge Module"
Cohesion: 0.33
Nodes (8): ClickCover, Container, HostKeyboardLayoutBadge(), LayoutButton, LayoutList, layoutOptions, LayoutTitle, getHostKeyboardLayout()

### Community 76 - "Readme Module"
Cohesion: 0.22
Nodes (9): Oracle VM Private Hub (Cloudflare Tunnel + Cookie Auth), Wireless BT/2.4G Eco Mode (Channel 4 0x11), FACEIT Snap Tap SOCD (ST_SNAP 0x7E40), Fn Layer Hint Live Overlay (Channel 4 0x10), Real-time Debounce Tuning (Channel 4 0x0F), Custom QMK Firmware Studio v4 (0x53524704), CIDOO QK61 V2 VIA Studio Web App, Offline Studio 4-Layer Editing and USB Sync (+1 more)

### Community 77 - "Qk61 Live Modes Module"
Cohesion: 0.24
Nodes (9): startAudioVisualizer(), startAudio(), QK61_KEY_LED_COUNT, AUDIO_BAND_COLUMNS, AUDIO_PALETTES, AudioPaletteId, extractAudioBandLevels(), PomodoroPhase (+1 more)

### Community 78 - "Case Module"
Cohesion: 0.31
Nodes (6): Case, Heart, makePlateShape(), makeShape2(), SimplePlate(), KeycapMetric

### Community 79 - "Language Select Module"
Cohesion: 0.39
Nodes (7): ClickCover, Container, LanguageButton, LanguageList, LanguageSelect(), LanguageSelectors(), TriggerButton

### Community 81 - "Note Module"
Cohesion: 0.36
Nodes (5): getAudioContext(), getGlobalAmp(), midiNoteToFrequency(), Note, setGlobalAmpGain()

### Community 83 - "Accent Slider Module"
Cohesion: 0.39
Nodes (6): AccentSlider(), hiddenOnChange(), HiddenInput, Props, Slider, Switch

### Community 85 - "Package Module"
Cohesion: 0.29
Nodes (7): scripts, build, dev, find-deadcode, format, lint, preview

### Community 88 - "Tsconfig.Node Module"
Cohesion: 0.29
Nodes (6): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, include

### Community 89 - "Download Definition Module"
Cohesion: 0.33
Nodes (3): fetch, fs, settings

## Knowledge Gaps
- **86 isolated node(s):** `Searching`, `Loading`, `Random`, `WickiHayden`, `Chromatic` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 596 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Package Dependencies & Vite`, `useAppSelector`, `two-string/canvas-router.tsx`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Electronic Manual Pane`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `KeyboardStage.tsx`, `custom-control.tsx`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Advanced Keys Module`, `Settings Module`, `styled-components`, `Custom Key Builder Module`, `Profilesinspector Module`, `Script Mode Module`, `Macrosinspector Module`, `dependencies`, `Global Module`, `Keycap Module`, `Save Load Module`, `Key Module`, `Macros Module`, `AccentButton`, `use-keycode-recorder.ts`, `Keycode Sequence Components Module`, `Errors Module`, `color-math.ts`, `Hsvcolorwheel Module`, `UtilityDrawers.tsx`, `Case Module`, `layouts.tsx`, `Accent Range Module`, `Host Keyboard Layout Badge Module`, `Case Module`, `Language Select Module`, `Accent Slider Module`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `LightingStudioPane()` (e.g. with `getPerKeyBrushColor()` and `getPerKeyStreamActive()`) actually correct?**
  _`LightingStudioPane()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Searching`, `Loading`, `Random` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Package Dependencies & Vite` be split into smaller, more focused modules?**
  _Cohesion score 0.07807807807807808 - nodes in this community are weakly interconnected._
- **Why does `styled-components` connect `styled-components` to `Package Dependencies & Vite`, `two-string/canvas-router.tsx`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Electronic Manual Pane`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `KeyboardStage.tsx`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Settings Module`, `Custom Key Builder Module`, `Profilesinspector Module`, `Script Mode Module`, `Macrosinspector Module`, `dependencies`, `Global Module`, `Save Load Module`, `Macros Module`, `AccentButton`, `Keycode Sequence Components Module`, `Errors Module`, `color-math.ts`, `Hsvcolorwheel Module`, `UtilityDrawers.tsx`, `Case Module`, `Accent Range Module`, `Icon Button Module`, `Host Keyboard Layout Badge Module`, `Language Select Module`, `Accent Slider Module`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `useAppSelector` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `useAppSelector` connect `useAppSelector` to `two-string/canvas-router.tsx`, `Firmware Pane UI`, `2D/3D Keycap Rendering`, `Lighting Studio & Heart Painter`, `Connect Hub & Layer Control`, `Keycode Picker UI`, `Dynamic Menu Generator`, `Studio Inspectors & Styles`, `KeyboardStage.tsx`, `Stage Bar Module`, `Macro Recorder Module`, `Utilitydrawers Module`, `Home Module`, `Custom Keycode Modal Module`, `Badge Module`, `Rgbinspector Module`, `Advanced Keys Module`, `Settings Module`, `styled-components`, `Custom Key Builder Module`, `Profilesinspector Module`, `Macrosinspector Module`, `Global Module`, `Save Load Module`, `react`, `Macros Module`, `Errors Module`, `Case Module`, `Accent Range Module`, `Host Keyboard Layout Badge Module`, `Case Module`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._