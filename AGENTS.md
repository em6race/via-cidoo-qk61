# Project Instructions — CIDOO QK61 V2 VIA Studio

This repository is a customized VIA keyboard configurator tailored specifically for the **CIDOO QK61 V2** (`VID: 0x36B0`, `PID: 0x3035`, `VPID: 917516341`).

## Architecture & Tailored Features
- **Built-in Keyboard Definition**: `src/config/cidoo-qk61-v2.raw.json` and `src/config/cidoo-qk61-v2.ts` bundle the official VIA V3 definition directly into the app (`device-store.ts`, `definitionsSlice.ts`, `devicesSlice.ts`). Do not remove this built-in registration; `public/definitions` is gitignored and regenerated locally.
- **Exportable Definition Asset**: `public/firmware/CIDOO_QK61_V2.json` provides the downloadable JSON definition.
- **Firmware Pane (`/firmware`)**: `src/components/panes/firmware.tsx` displays live device/protocol/firmware info, the 21 custom QK61 V2 keycodes, DFU bootloader instructions, and JSON export/preview.
- **Electronic Manual Pane (`/manual`)**: `src/components/panes/manual.tsx` provides the searchable offline bilingual (UA/EN) manual for tri-mode connectivity, FN combinations, RGB/Logo LED shortcuts, battery indicators, and troubleshooting.

## Build & Verification
- If `node`/`npm` is not on the default PowerShell `PATH`, prepend `C:\Program Files\nodejs` to `PATH`.
- Before committing, verify compilation and bundling with:
  - `npx tsc --noEmit`
  - `npx vite build`

## Mandatory Git Auto-Deploy Rule
- **Target repository**: `origin` (`https://github.com/em6race/via-cidoo-qk61.git`), branch `main`.
- **Never push to `upstream`** (`the-via/app`).
- **Every agent working in this project MUST automatically deploy (commit and push) completed changes to `origin main`** once checks (`npx tsc --noEmit` and `npx vite build`) pass, unless the user explicitly instructs not to commit/push:
  1. Check `git status` and review changes.
  2. Stage all project changes (`git add -A`).
  3. Create a clear commit (`git commit -m "<concise summary>"`).
  4. Push to `origin main` (`git push origin main`).
