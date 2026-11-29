# CIDOO QK61 V2 — Custom QMK Firmware (`studio`)

Відкрита прошивка QMK для **CIDOO QK61 V2** (`VID: 0x36B0`, `PID: 0x3035`, MCU `ES32FS026`), яка додає **поклавішне керування RGB по USB HID** (для малювання «Сердечка», UA-прапора та довільної палітри в `Lighting Studio`) поверх повної підтримки **VIA V3**, бездротових режимів (**2.4G / BLE 1–3**) і **Logo LED**.

---

## Що всередині

- **Готовий бінарник (Studio v4):** [../../public/firmware/cidoo_qk61_v2_studio.bin](../../public/firmware/cidoo_qk61_v2_studio.bin)
  - Розмір: `81 248` байт (`0x13D60`, запас `32 416` байт до сторінки Flash Studio `0x1BC00` перед EEPROM `0x1C000`)
  - `SHA256`: `B78C6472B15705DEC91B67C5C02271335EB4D5E056B27D74506DE8407068D226`
  - VIA Protocol: `13` (`0x0D`), Firmware ID: `0x53524704` (`Studio v4`, `STUDIO_FLASH_VERSION = 4`), Keycodes version: `0x00000009`
  - SignalRGB Raw HID: `0x21..0x28` (`64` світлодіоди: клавіші `0..60` + Logo `61..63`)
  - Studio Channel `4` (`0x07`/`0x08` cmd `0x04`): телеметрія батареї/зарядки, `NKRO`/`WinLock`/`Win-Mac`, автосон підсвітки, збереження Per-Key арту (включно з «Сердечком») з авто-міграцією Flash v2/v3 → v4 (`0x1BC00`), апаратний **FACEIT Snap Tap** (`ST_SNAP = 0x7E40` на `FN + P`, SOCD Last Input Priority для `W/S` і `A/D`, індикатор бічної Logo-панельки `61..63` з відновленням базового Logo LED у режимі Premier/OFF, завжди стартує `OFF`), **Тюнінг Debounce у реальному часі** (`0x0F`: `DEBOUNCE_TYPE = custom` у `studio_debounce.c`, пресети Esports Eager `1–2 мс`, Standard `5 мс`, Safe Sym Defer `8 мс`), **Fn Layer Hint** (`0x10`: жива підсвітка задіяних біндів шару `2`/`3` поверх будь-якого RGB-режиму або вимкненого `RM_TOGG`), **BT / 2.4G Eco Mode** (`0x11`: автозниження яскравості ~25% або гасіння матриці `0..60` на батареї нижче порогу із збереженням бічного індикатора FACEIT Snap Tap на `LED 61..63`), динамічний Tapping Term / Tap Dance (`TD1–TD8`) / Matrix Combos, захищений перехід у завантажувач (`0xA5 5A C1 D0`), живий тест матриці (`VIA_INSECURE = yes`).
- **Кеймап:** [`keymaps/studio/`](keymaps/studio/) (`rules.mk`, `config.h`, `keymap.c`, `studio_debounce.c`)
- **Патч QMK:** [`patches/via-signalrgb.patch`](patches/via-signalrgb.patch) поверх `SRGBmods/EpomakerQMK` (коміт `b72bc615241a8327f3823ba39f8650bbade64eae`):
  1. Усі кейси `0x21..0x28` у `raw_hid_receive()` завершуються `return;` (не дублюють ехо через `raw_hid_send()` на потокових пакетах `0x24`/`0x25`/`0x26`).
  2. `led_streaming()` масштабує R/G/B через `scale8(..., RGB_MATRIX_MAXIMUM_BRIGHTNESS)` (безпечний ліміт струму) і відстежує стан потокового режиму (`g_signalrgb_stream_active`).
  3. `signalrgb_mode_enable()` не скидає матрицю повторно, якщо `RGB_MATRIX_SIGNALRGB` уже активний.
  4. `Logo_Led_Update()` у `lib/rdmctmzt_common/user_logo_led.c` викликає weak-хук `logo_led_override_user()`, дозволяючи тимчасово показувати колір-індикатор FACEIT Snap Tap на бічній панельці (`LED 61..63`) без перезапису налаштувань `Keyboard_Info.Logo_*`.

---

## Як прошити (перевірено на фізичній платі `ES32FS026`)

> [!IMPORTANT]
> Прошивка виконується **тільки по кабелю USB-C** у дротовому режимі. Завантажувач `ES32FS026` працює як **віртуальна флешка (`VID 0x03EB : PID 0x2045`)**, а не DFU — `QMK Toolbox` не потрібен.

1. Переведіть перемикач на клавіатурі в дротовий режим (**USB**).
2. Вийміть кабель **USB-C** на **3–5 секунд**.
3. **Затисніть і тримайте клавішу `Esc`**.
4. Не відпускаючи **`Esc`**, підключіть кабель **USB-C** назад і тримайте `Esc` ще **2–3 секунди**, після чого відпустіть.
5. У системі з’явиться знімний USB-накопичувач розміром **~102 КБ** (`FAT`, пристрій `VID_03EB&PID_2045`).
6. Скопіюйте файл [../../public/firmware/cidoo_qk61_v2_studio.bin](../../public/firmware/cidoo_qk61_v2_studio.bin) у корінь цього диска **під назвою `FIRMWARE.BIN`**:
   ```powershell
   # Замініть E:\ на літеру знімного диска завантажувача у вашій системі
   Copy-Item "public\firmware\cidoo_qk61_v2_studio.bin" "E:\FIRMWARE.BIN" -Force
   ```
7. Приблизно за 2–3 секунди накопичувач **автоматично зникне**, а клавіатура перезапуститься вже з кастомною прошивкою.
8. Відкрийте веб-застосунок **CIDOO QK61 V2 VIA Studio**, перейдіть у **Lighting Studio -> Per-Key RGB**, натисніть **Heart -> Stream Pattern to Keyboard** (або **Check Custom RGB FW**).

### Як повернутися на заводську прошивку (Rollback)
1. Завантажте офіційний `.bin` для **CIDOO QK61 V2** (`V0102`) з [cidootech.com/pages/downloads](https://cidootech.com/pages/downloads).
2. Повторіть кроки 1–5 (`Esc + USB-C`), і скопіюйте офіційний `.bin` на диск завантажувача як `FIRMWARE.BIN`.

---

## Як зібрати прошивку з вихідного коду самостійно

### Варіант 1: Автоматичний скрипт для Windows (QMK MSYS або MSYS2 UCRT64)
Найпростіше встановити [QMK MSYS](https://msys.qmk.fm/) (працює «з коробки» у `C:\QMK_MSYS`).  
Якщо використовуєте звичайний MSYS2 UCRT64 (`C:\msys64`):
```bash
pacman -S --needed --noconfirm \
  mingw-w64-ucrt-x86_64-arm-none-eabi-gcc \
  mingw-w64-ucrt-x86_64-arm-none-eabi-binutils \
  mingw-w64-ucrt-x86_64-arm-none-eabi-newlib \
  mingw-w64-ucrt-x86_64-python-qmk \
  mingw-w64-ucrt-x86_64-zlib \
  make git diffutils
```
*(Примітка: якщо у vanilla MSYS2 UCRT64 `qmk hello` видає «not using the MINGW64 terminal», використайте [QMK MSYS](https://msys.qmk.fm/) або `mingw-w64-x86_64` Python+qmk.)*

Далі запустіть із кореня репозиторію:
```powershell
powershell -ExecutionPolicy Bypass -File .\firmware\cidoo-qk61-v2-studio\build-msys2.ps1
```

### Варіант 2: Вручну (Linux / macOS / QMK MSYS)
```bash
git clone https://github.com/SRGBmods/EpomakerQMK.git
cd EpomakerQMK
git checkout b72bc615241a8327f3823ba39f8650bbade64eae
git submodule update --init --depth 1 lib/chibios lib/chibios-contrib lib/printf lib/lufa
git apply /path/to/via-cidoo-qk61/firmware/cidoo-qk61-v2-studio/patches/via-signalrgb.patch
cp -r /path/to/via-cidoo-qk61/firmware/cidoo-qk61-v2-studio/keymaps/studio keyboards/cidoo/qk61/keymaps/
SKIP_GIT=yes make -j4 cidoo/qk61/v2:studio
```

---

## Ліцензія вихідного коду QMK
Вихідні файли кеймапу, патч і згенерований бінарник базуються на QMK Firmware та [SRGBmods/EpomakerQMK](https://github.com/SRGBmods/EpomakerQMK) і поширюються на умовах ліцензії **GPL-2.0-or-later**.
