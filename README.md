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
- **Lighting Studio**
  - Окреме керування **Backlight RGB Matrix** (46 ефектів) і **Logo LED** (7 ефектів), швидкі палітри та власні збережені пресети сцен.
- **Key Tester під QK61 V2 (`/test`)**
  - Тестер клавіш працює безпосередньо на 61-клавішному макеті CIDOO QK61 V2 (включно з live-тестом матриці через USB).
- **Firmware (`/firmware`) і Електронний мануал (`/manual`)**
  - Live-телеметрія (`VIA protocol`, `FW version`, `Keycodes version`), експорт і перегляд `CIDOO_QK61_V2.json`, довідник фірмових кейкодів і DFU-інструкція (`Hold ESC + USB-C`).
  - Повний офлайн-мануал (UA / EN) із пошуком по `FN`-комбінаціях, режимах підключення, індикації заряду та усуненні проблем.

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
