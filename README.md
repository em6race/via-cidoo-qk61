# CIDOO QK61 V2 · VIA Studio

Персональний веб-конфігуратор, створений **виключно для клавіатури CIDOO QK61 V2** (`VID: 0x36B0`, `PID: 0x3035`, `VPID: 917516341`). Сторонні клавіатури, завантаження сторонніх JSON-профілів, застарілі V2-меню та зайві вкладки повністю вирізані.

[![Build Check](https://github.com/em6race/via-cidoo-qk61/actions/workflows/build.yml/badge.svg)](https://github.com/em6race/via-cidoo-qk61/actions/workflows/build.yml)

---

## Можливості під CIDOO QK61 V2

- **Вбудована підтримка та Offline Studio**
  - Офіційний VIA V3 профіль (`src/config/cidoo-qk61-v2.raw.json` і `src/config/cidoo-qk61-v2.ts`) вшито безпосередньо в програму; WebHID фільтрується строго під `0x36B0:0x3035`.
  - Без підключеного кабелю одразу запускається **Offline Studio** із усіма 4 шарами (`Base`, `Fn`, `Mac`, `Custom`), редактором макросів і світлових сцен — зміни автоматично зберігаються локально й синхронізуються в клавіатуру кнопкою **Sync Draft to USB**.
- **Вільне налаштування клавіш (`Configure -> Keymap`)**
  - Пошук по всіх кейкодах + усі **21 фірмовий кейкод QK61 V2** (`MD_USB`, `MD_24G`, `MD_BLE1..3`, `QK_BAT`, `QK_WLO`, `SIX_N`, `U_EE_CLR`, `RGB_RTOG`, `LG_*`).
  - **Capture (Захоплення)** — натисніть будь-яку клавішу або комбінацію на фізичній клавіатурі, щоб миттєво призначити її на обрану позицію.
  - **Swap (Обмін)** — 2-кліковий обмін призначеннями між будь-якими двома клавішами.
  - **Copy / Paste / Transparent (`▽`) / Clear (`KC_NO`) / Any (QMK)** — швидкі дії та введення довільного QMK-коду або `0xHEX`.
  - **Конструктор `Combos & Tap-Hold`** — візуальне створення гарячих комбінацій (`Ctrl / Shift / Alt / Win + Key`), **Layer-Tap** (`LT(layer, key)`) і **Mod-Tap** (`MT(mod, key)`) із чистим відображенням на 2D/3D-кейкапах.
  - Підтримка перейменування шарів і макросів, а також **Undo / Redo** (`Ctrl+Z` / `Ctrl+Shift+Z`).
- **Lighting Studio + Per-Key RGB (Heart Painter)**
  - Окреме керування **Backlight RGB Matrix** (46 ефектів) і **Logo LED** (7 ефектів), швидкі палітри та власні збережені пресети сцен.
  - **Per-Key RGB (61 клавіша):** пресети **Heart**, **UA Flag**, **WASD Gaming**, **Alphas & Mods** та поклавішне малювання пензлем на 3D/2D клавіатурі в реальному часі (поверх відкритої QMK-прошивки з протоколом SignalRGB `0x21–0x28`).
- **Key Tester під QK61 V2 (`/test`)**
  - Тестер клавіш працює безпосередньо на 61-клавішному макеті CIDOO QK61 V2 (включно з live-тестом матриці через USB).
- **Firmware (`/firmware`) і Електронний мануал (`/manual`)**
  - Live-телеметрія (`VIA protocol`, `FW version`, `Keycodes version`, статус Per-Key RGB), експорт `CIDOO_QK61_V2.json`, завантаження готової кастомної прошивки [`FIRMWARE.BIN`](public/firmware/cidoo_qk61_v2_studio.bin), безпечний USB HID EEPROM Reset (`0x0A`) та перевірена інструкція прошивки (`Hold ESC + USB-C` -> `03EB:2045`).
  - Повний офлайн-мануал (UA / EN) із пошуком по `FN`-комбінаціях, режимах підключення, індикації заряду та усуненні проблем.

---

## Кастомна прошивка QMK під поклавішне RGB («Сердечко» та малювання)

Стокова прошивка CIDOO не відкриває керування окремими світлодіодами по USB. У репозиторії вже є готова відкрита прошивка **QMK `cidoo/qk61/v2:studio`** (VIA V3 v13 + SignalRGB `0x21–0x28`, перевірена на реальній платі `ES32FS026`) та всі вихідні файли для самостійної перезбірки:

- **Готовий бінарник:** [public/firmware/cidoo_qk61_v2_studio.bin](public/firmware/cidoo_qk61_v2_studio.bin) (`75 036` Б, `SHA256: 9DD0C980A8E06BAC4BD744FF5D62880933090B784047D09762BF92EC7BB0581E`) — також завантажується прямо з вкладки **Firmware** у веб-застосунку під ім’ям `FIRMWARE.BIN`.
- **Вихідні файли, патч і скрипт збірки:** [firmware/cidoo-qk61-v2-studio/](firmware/cidoo-qk61-v2-studio/)

### Швидка прошивка за 1 хвилину (USB Mass Storage `03EB:2045`)
1. Переведіть перемикач на клавіатурі в режим **USB** і від’єднайте кабель USB-C на **3–5 секунд**.
2. **Затисніть `Esc`**, підключіть USB-C назад, потримайте `Esc` ще **2–3 секунди** і відпустіть.
3. Windows/macOS/Linux змонтує віртуальну флешку (~102 КБ, `VID 0x03EB : PID 0x2045`).
4. Скопіюйте туди [public/firmware/cidoo_qk61_v2_studio.bin](public/firmware/cidoo_qk61_v2_studio.bin) з назвою **`FIRMWARE.BIN`**.
5. Диск сам зникне через ~3 с, клавіатура перезапуститься з підтримкою поклавішного RGB у **Lighting Studio -> Heart -> Stream Pattern to Keyboard**.
6. Детальна інструкція, перезбірка з коду (MSYS2 / Linux / macOS) та відкат на заводську прошивку — у [firmware/cidoo-qk61-v2-studio/README.md](firmware/cidoo-qk61-v2-studio/README.md).

---

## Підключення CIDOO QK61 V2

1. Переведіть перемикач на клавіатурі в положення **USB (по центру)** або **2.4GHz (праворуч)** із підключеним приймачем.
   > **Примітка:** через **Bluetooth** (`CIDOO QK61-1 / 2 / 3`) WebHID-протокол VIA не передається.
2. Відкрийте застосунок у Chromium-браузері (**Chrome** або **Edge**).
3. Натисніть **Connect USB** / **Authorize device** та оберіть **CIDOO QK61**.

---

## Локальний запуск і збірка

Вимоги: **Node.js >= 18** (`npm`).

```bash
# Встановити залежності
npm install --legacy-peer-deps

# Запустити локальний dev-сервер (http://localhost:5173)
npm run dev
```

Перевірка типів та продакшн-збірка:

```bash
npx tsc --noEmit
npx vite build
```

---

## Ліцензія

Проєкт базується на [the-via/app](https://github.com/the-via/app) і поширюється під ліцензією **GPL-3.0** ([LICENSE](LICENSE)).
