# CIDOO QK61 V2 · VIA Studio

Персоналізований веб-конфігуратор на базі **VIA** спеціально для механічної клавіатури **CIDOO QK61 V2** (`VID: 0x36B0`, `PID: 0x3035`, `VPID: 917516341`).

[![Build Check](https://github.com/em6race/via-cidoo-qk61/actions/workflows/build.yml/badge.svg)](https://github.com/em6race/via-cidoo-qk61/actions/workflows/build.yml)

---

## Основні можливості

- **Вбудований VIA V3 профіль (`0x36B0:0x3035`)**
  - Офіційне визначення розкладки та меню підсвічування інтегровано безпосередньо в застосунок (`src/config/cidoo-qk61-v2.raw.json` та `src/config/cidoo-qk61-v2.ts`), тому клавіатура розпізнається одразу без ручного імпорту JSON у вкладці `Design`.
  - Оригінальний JSON також доступний для завантаження в `public/firmware/CIDOO_QK61_V2.json` або напряму через кнопку у вкладці **Firmware**.
- **Вкладка `Firmware` (`/firmware`)**
  - Відображає параметри клавіатури (60% ANSI, 61 клавіша, матриця `6 × 16`), канали підсвічування (`Logo LED` — 7 ефектів, `RGB Matrix` — 46 ефектів) і live-статус підключення (`VIA protocol`, версія прошивки, версія кейкодування).
  - Містить експорт і перегляд `CIDOO_QK61_V2.json`, швидке завантаження макета у вкладку `Design`, довідник усіх **21 фірмового кейкоду QK61 V2** (`MD_USB`, `MD_24G`, `MD_BLE1..3`, `QK_BAT`, `QK_WLO`, `SIX_N`, `U_EE_CLR`, `RGB_RTOG`, `LG_*`) та інструкцію входу в **DFU-режим**.
- **Вкладка `Manual` (`/manual`)**
  - Вбудований офлайн електронний мануал (UA / EN) із живим пошуком і фільтрацією:
    - перемикання режимів (Bluetooth `FN + Q/W/E`, USB-C, 2.4GHz `FN + R`);
    - усі `FN`-комбінації (`F1–F12`, стрілки, навігація, ``FN + Esc`` → `` ` ``, Win/Mac `FN + A` / `FN + S`);
    - керування RGB-матрицею та Logo LED;
    - індикатори батареї (`FN + Right Shift`) і скидання (`FN + Space` на 3 с).
- **Покращений інтерфейс та українська локалізація**
  - Регульована висота сцени клавіатури (`src/components/stage/stage-shell.tsx` і `stage-bar.tsx`), 2D/3D-режими рендеру, темна/світла теми та український переклад (`src/locales/uk.json`).

---

## Підключення CIDOO QK61 V2 до VIA

1. Переведіть перемикач живлення/режиму на задній панелі клавіатури в положення **USB (по центру)** або **2.4GHz (праворуч)** з підключеним приймачем.
   > **Примітка:** через **Bluetooth** (`CIDOO QK61-1 / 2 / 3`) протокол WebHID VIA не передається.
2. Відкрийте застосунок у Chromium-браузері (**Chrome**, **Edge** або іншому з підтримкою WebHID).
3. Натисніть **Authorize device** (**Підключити клавіатуру**) та оберіть **CIDOO QK61**.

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

Повна збірка з перегенерацією каталогу `public/definitions` (як у CI):

```bash
npm run build
```

---

## Структура ключових файлів

| Шлях | Призначення |
| :--- | :--- |
| `src/config/cidoo-qk61-v2.raw.json` | Оригінальний VIA V3 JSON-профіль CIDOO QK61 V2 |
| `src/config/cidoo-qk61-v2.ts` | Конвертація у `VIADefinitionV3`, метадані, фірмові кейкоди та DFU-інструкції |
| `public/firmware/CIDOO_QK61_V2.json` | Експортований JSON-профіль для завантаження |
| `src/components/panes/firmware.tsx` | Вкладка **Firmware** (`/firmware`) |
| `src/components/panes/manual.tsx` | Вкладка **Manual** (`/manual`) |
| `src/utils/device-store.ts` | Автоматична реєстрація `CIDOO QK61 V2` у сховищі визначень |
| `src/locales/uk.json` | Українська локалізація інтерфейсу |
| `.github/workflows/build.yml` | GitHub Actions перевірка збірки |

---

## Ліцензія

Проєкт базується на [the-via/app](https://github.com/the-via/app) і поширюється під ліцензією **GPL-3.0** ([LICENSE](LICENSE)).
