# Project Instructions — CIDOO QK61 V2 VIA Studio

This repository is a customized VIA keyboard configurator tailored specifically for the **CIDOO QK61 V2** (`VID: 0x36B0`, `PID: 0x3035`, `VPID: 917516341`).

## Architecture & Tailored Features
- **Exclusive Device Scope**: This app is exclusively for **CIDOO QK61 V2** (`0x36B0:0x3035`, `VPID 917516341`). Do not re-add generic multi-keyboard definitions (`public/definitions` / `via-keyboards`), `Design`, `Debug`, `HID Console`, or V2/encoder panes.
- **Built-in Keyboard Definition**: `src/config/cidoo-qk61-v2.raw.json` and `src/config/cidoo-qk61-v2.ts` bundle the official VIA V3 definition directly into the app (`device-store.ts`, `definitionsSlice.ts`, `devicesSlice.ts`).
- **Offline Studio & Freeform Key Mapping**: `src/utils/offline-studio.ts`, `src/components/panes/configure-panes/keycode.tsx`, and `src/components/panes/configure-panes/custom-key-builder.tsx` provide offline 4-layer editing, USB sync, Capture, Swap, Combos, Layer-Tap, and Mod-Tap builders.
- **Exportable Definition Asset**: `public/firmware/CIDOO_QK61_V2.json` provides the downloadable JSON definition.
- **Firmware Pane (`/firmware`)**: `src/components/panes/firmware.tsx` displays live device/protocol/firmware info, the 21 custom QK61 V2 keycodes, DFU bootloader instructions, and JSON export/preview.
- **Electronic Manual Pane (`/manual`)**: `src/components/panes/manual.tsx` provides the searchable offline bilingual (UA/EN) manual for tri-mode connectivity, FN combinations, RGB/Logo LED shortcuts, battery indicators, and troubleshooting.

## Mandatory Knowledge Graph Workflow (`graphify`)
- **Query before reading (`graphify-out/`)**: A persistent knowledge graph lives in `graphify-out/` (`graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`, `graphify-out/graph.html`). To minimize token usage, **every agent MUST consult the graph first** before running broad codebase searches or reading multiple files:
  - Run `graphify query "<question>"` (or `--dfs` / `--budget 1500`), `graphify path "<NodeA>" "<NodeB>"`, `graphify explain "<Symbol>"`, or read `graphify-out/GRAPH_REPORT.md` to locate exact files and line ranges.
  - Only read the specific target lines (`StartLine`/`EndLine`) identified by the graph.
- **Keep the graph up to date**: After adding, deleting, or modifying source/documentation files (and before committing), update the graph incrementally:
  - Run `graphify update` (or `/graphify . --update` via the `graphify` skill) so `graphify-out/` stays in sync with the codebase.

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
