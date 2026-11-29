import React, {useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faBatteryThreeQuarters,
  faBookOpen,
  faCircleQuestion,
  faKeyboard,
  faLightbulb,
  faMagnifyingGlass,
  faWifi,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import {Pane} from './pane';
import {SpanOverflowCell} from './grid';

type Lang = 'uk' | 'en';
type ShortcutCategory =
  | 'all'
  | 'connectivity'
  | 'fkeys'
  | 'system'
  | 'rgb'
  | 'battery';

type ShortcutEntry = {
  keys: string[];
  hold?: string;
  category: Exclude<ShortcutCategory, 'all'>;
  actionUk: string;
  actionEn: string;
  noteUk?: string;
  noteEn?: string;
};

const SHORTCUTS: ShortcutEntry[] = [
  // Connectivity
  {
    keys: ['FN', 'Q'],
    hold: '3–5s',
    category: 'connectivity',
    actionUk: 'Bluetooth канал 1 (CIDOO QK61-1)',
    actionEn: 'Bluetooth Channel 1 (CIDOO QK61-1)',
    noteUk: 'Коротке натискання — перемикання, утримання 3–5 с — режим сполучення.',
    noteEn: 'Short press to switch; hold 3–5s to enter pairing mode.',
  },
  {
    keys: ['FN', 'W'],
    hold: '3–5s',
    category: 'connectivity',
    actionUk: 'Bluetooth канал 2 (CIDOO QK61-2)',
    actionEn: 'Bluetooth Channel 2 (CIDOO QK61-2)',
    noteUk: 'Коротке натискання — перемикання, утримання 3–5 с — режим сполучення.',
    noteEn: 'Short press to switch; hold 3–5s to enter pairing mode.',
  },
  {
    keys: ['FN', 'E'],
    hold: '3–5s',
    category: 'connectivity',
    actionUk: 'Bluetooth канал 3 (CIDOO QK61-3)',
    actionEn: 'Bluetooth Channel 3 (CIDOO QK61-3)',
    noteUk: 'Коротке натискання — перемикання, утримання 3–5 с — режим сполучення.',
    noteEn: 'Short press to switch; hold 3–5s to enter pairing mode.',
  },
  {
    keys: ['FN', 'R'],
    hold: '3–5s',
    category: 'connectivity',
    actionUk: 'Повторне сполучення 2.4GHz донгла',
    actionEn: '2.4GHz Wireless Dongle Re-pairing',
    noteUk: 'Переведіть перемикач праворуч, затисніть FN + R і вставте USB-донгл.',
    noteEn: 'Toggle switch right, hold FN + R, then plug in the 2.4GHz receiver.',
  },
  // F-row & Nav
  {
    keys: ['FN', '1 … 0'],
    category: 'fkeys',
    actionUk: 'Функціональні клавіші F1 – F10',
    actionEn: 'Function Keys F1 – F10',
  },
  {
    keys: ['FN', '-_'],
    category: 'fkeys',
    actionUk: 'F11',
    actionEn: 'F11',
  },
  {
    keys: ['FN', '=+'],
    category: 'fkeys',
    actionUk: 'F12',
    actionEn: 'F12',
  },
  {
    keys: ['FN', 'Esc'],
    category: 'fkeys',
    actionUk: 'Символ ` / ~ (Backtick / Tilde)',
    actionEn: 'Backtick / Tilde (` / ~)',
  },
  {
    keys: ['FN', 'T'],
    category: 'fkeys',
    actionUk: 'Print Screen (PRTSC)',
    actionEn: 'Print Screen (PRTSC)',
  },
  {
    keys: ['FN', 'Y'],
    category: 'fkeys',
    actionUk: 'Scroll Lock (SCROLL)',
    actionEn: 'Scroll Lock (SCROLL)',
  },
  {
    keys: ['FN', 'U'],
    category: 'fkeys',
    actionUk: 'Pause / Break (PAUSE)',
    actionEn: 'Pause / Break (PAUSE)',
  },
  {
    keys: ['FN', 'G'],
    category: 'fkeys',
    actionUk: 'Insert (INSERT)',
    actionEn: 'Insert (INSERT)',
  },
  {
    keys: ['FN', 'H'],
    category: 'fkeys',
    actionUk: 'Home',
    actionEn: 'Home',
  },
  {
    keys: ['FN', 'J'],
    category: 'fkeys',
    actionUk: 'Page Up (PG UP)',
    actionEn: 'Page Up (PG UP)',
  },
  {
    keys: ['FN', 'B'],
    category: 'fkeys',
    actionUk: 'Delete (DEL)',
    actionEn: 'Delete (DEL)',
  },
  {
    keys: ['FN', 'N'],
    category: 'fkeys',
    actionUk: 'End',
    actionEn: 'End',
  },
  {
    keys: ['FN', 'M'],
    category: 'fkeys',
    actionUk: 'Page Down (PG DN)',
    actionEn: 'Page Down (PG DN)',
  },
  {
    keys: ['FN', '/ ?'],
    category: 'fkeys',
    actionUk: 'Стрілка вгору (↑)',
    actionEn: 'Up Arrow (↑)',
  },
  {
    keys: ['FN', 'RAlt'],
    category: 'fkeys',
    actionUk: 'Стрілка ліворуч (←)',
    actionEn: 'Left Arrow (←)',
  },
  {
    keys: ['FN', 'App / Menu'],
    category: 'fkeys',
    actionUk: 'Стрілка вниз (↓)',
    actionEn: 'Down Arrow (↓)',
  },
  {
    keys: ['FN', 'RCtrl'],
    category: 'fkeys',
    actionUk: 'Стрілка праворуч (→)',
    actionEn: 'Right Arrow (→)',
  },
  // System
  {
    keys: ['FN', 'A'],
    category: 'system',
    actionUk: 'Режим Windows (стандартні Win / Alt)',
    actionEn: 'Switch to Windows Layout',
  },
  {
    keys: ['FN', 'S'],
    category: 'system',
    actionUk: 'Режим macOS (міняє місцями Option / Command)',
    actionEn: 'Switch to macOS Layout (Option / Command)',
  },
  {
    keys: ['FN', 'Win'],
    category: 'system',
    actionUk: 'Блокування / розблокування клавіші Windows',
    actionEn: 'Lock / Unlock Windows Key',
  },
  {
    keys: ['FN', 'P'],
    category: 'system',
    actionUk: 'Перемкнути FACEIT Snap Tap ↔ Premier / Звичайний режим (SOCD W/S + A/D)',
    actionEn: 'Toggle FACEIT Snap Tap ↔ Normal / Premier Mode (SOCD W/S + A/D)',
    noteUk:
      'Працює автономно по Bluetooth, 2.4G і USB. У режимі FACEIT бічна Logo-панелька світиться помаранчевим (налаштовується у Firmware); при вимкненні повертається ваш стандартний Logo LED. Після перезавантаження клавіатури завжди стартує у звичайному режимі (OFF).',
    noteEn:
      'Works autonomously over Bluetooth, 2.4G, and USB. While active, only the side Logo LED panel turns solid orange (customizable in Firmware), restoring your saved Logo LED settings when turned off. Always boots OFF (Normal/Premier) after power-on.',
  },
  {
    keys: ['FN (Hold)'],
    category: 'rgb',
    actionUk: 'Fn Layer Hint — підсвітка задіяних клавіш шару в реальному часі (Studio v4)',
    actionEn: 'Fn Layer Hint — Real-time active layer key overlay (Studio v4)',
    noteUk:
      'Працює поверх Flash Heart і навіть при вимкненому RGB: F1–F12 (білий), BLE1–3/2.4G (синій), FN+P (колір Snap Tap), навігація (м’ятний). Вимикається у вкладці Firmware або Lighting Studio.',
    noteEn:
      'Works over Flash Heart or even with RGB toggled OFF: F1–F12 (ice-white), BLE1–3/2.4G (blue), FN+P (Snap Tap status), nav/arrows (mint). Configurable in Firmware & Lighting Studio.',
  },
  // RGB & Logo
  {
    keys: ['FN', 'Backspace'],
    category: 'rgb',
    actionUk: 'Увімкнути / вимкнути основне RGB-підсвічування',
    actionEn: 'Toggle Main RGB Backlight On/Off',
  },
  {
    keys: ['FN', '\\ |'],
    category: 'rgb',
    actionUk: 'Перемкнути ефект підсвічування клавіш',
    actionEn: 'Cycle Backlight RGB Effects',
  },
  {
    keys: ['FN', '. > / , <'],
    category: 'rgb',
    actionUk: 'Збільшити / зменшити яскравість RGB',
    actionEn: 'Increase / Decrease RGB Brightness',
  },
  {
    keys: ['FN', '] } / [ {'],
    category: 'rgb',
    actionUk: 'Прискорити / сповільнити анімацію RGB',
    actionEn: 'Increase / Decrease RGB Effect Speed',
  },
  {
    keys: ['FN', '; : / \' "'],
    category: 'rgb',
    actionUk: 'Змінити відтінок кольору (Hue + / −)',
    actionEn: 'Adjust RGB Hue (+ / −)',
  },
  {
    keys: ['FN', 'V / C'],
    category: 'rgb',
    actionUk: 'Змінити насиченість кольору (Saturation + / −)',
    actionEn: 'Adjust RGB Saturation (+ / −)',
  },
  {
    keys: ['FN', 'Z'],
    category: 'rgb',
    actionUk: 'Перемкнути режим підсвічування логотипу (Logo LED)',
    actionEn: 'Cycle Logo LED Mode',
  },
  {
    keys: ['FN', 'X'],
    category: 'rgb',
    actionUk: 'Перемкнути колір підсвічування логотипу',
    actionEn: 'Cycle Logo LED Color',
  },
  // Battery & Reset
  {
    keys: ['FN', 'RShift'],
    hold: 'Hold',
    category: 'battery',
    actionUk: 'Перевірка заряду батареї (ряд 1–0 показує 10%–100%)',
    actionEn: 'Check Battery Level (1–0 row lights up 10%–100%)',
    noteUk: 'Працює в бездротовому режимі; відпустіть клавіші для виходу.',
    noteEn: 'Works in wireless mode; release keys to return to normal lighting.',
  },
  {
    keys: ['FN', 'Space'],
    hold: '3s',
    category: 'battery',
    actionUk: 'Скидання клавіатури до заводських налаштувань',
    actionEn: 'Factory Reset Keyboard & Keymap',
    noteUk: 'Утримуйте 3 секунди, поки підсвічування не блимне на підтвердження.',
    noteEn: 'Hold for 3 seconds until the backlight flashes to confirm reset.',
  },
];

const ScrollArea = styled(SpanOverflowCell)`
  flex: 1;
  border-top: none;
  padding: 24px 20px 32px;
`;

const Container = styled.div`
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const HeaderCard = styled.section`
  background: var(--bg_outside-accent);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: var(--color_label-highlighted);
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label);
  max-width: 640px;
`;

const LangSwitch = styled.div`
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
`;

const LangButton = styled.button<{$selected: boolean}>`
  border: none;
  border-radius: 6px;
  height: 28px;
  padding: 0 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);
`;

const ModeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
`;

const ModeCard = styled.div`
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ModePosition = styled.span`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  background: var(--bg_control);
  color: var(--color_accent-text, var(--color_accent));
  border: 1px solid var(--border_color_cell);
`;

const ModeName = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 500;
  color: var(--color_label-highlighted);
`;

const ModeDesc = styled.div`
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label);
`;

const SectionCard = styled.section`
  background: var(--bg_menu);
  border: 1px solid var(--border_color_cell);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const SectionTop = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--color_label-highlighted);
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const SearchBox = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 300px;
`;

const SearchInput = styled.input`
  width: 100%;
  height: 36px;
  padding: 0 32px;
  border-radius: 8px;
  border: 1px solid var(--border_color_icon);
  background: var(--bg_control);
  color: var(--color_label-highlighted);
  font-size: 13px;
  box-sizing: border-box;
  transition: border-color 140ms var(--ease-out);

  &::placeholder {
    color: var(--color_muted, var(--color_label));
  }
  &:focus {
    outline: none;
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const ClearBtn = styled.button`
  position: absolute;
  right: 8px;
  border: none;
  background: transparent;
  color: var(--color_label);
  cursor: pointer;
  padding: 4px;
`;

const FilterPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FilterPill = styled.button<{$selected: boolean}>`
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_icon)'};
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  border-radius: 8px;
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 140ms var(--ease-out),
    background-color 140ms var(--ease-out);

  &:hover {
    border-color: var(--color_accent-text, var(--color_accent));
  }
`;

const ShortcutGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
`;

const ShortcutCard = styled.div`
  background: var(--bg_control);
  border: 1px solid var(--border_color_cell);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ComboRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
`;

const KeyCap = styled.kbd`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  background: var(--bg_menu);
  border: 1px solid var(--border_color_icon);
  border-bottom-width: 2px;
  color: var(--color_label-highlighted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
`;

const PlusSign = styled.span`
  font-size: 12px;
  color: var(--color_label);
`;

const HoldTag = styled.span`
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--bg_outside-accent);
  color: var(--color_accent-text, var(--color_accent));
  border: 1px solid var(--border_color_cell);
`;

const ActionText = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: var(--color_label-highlighted);
  line-height: 1.4;
`;

const NoteText = styled.div`
  font-size: 12px;
  color: var(--color_label);
  line-height: 1.45;
`;

const InfoList = styled.ul`
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--color_label-highlighted);
`;

export const ManualPane: React.FC = () => {
  const {i18n} = useTranslation();
  const lang: Lang = i18n.language?.startsWith('uk') ? 'uk' : 'en';
  const setLang = (next: Lang) => void i18n.changeLanguage(next);
  const [category, setCategory] = useState<ShortcutCategory>('all');
  const [query, setQuery] = useState('');

  const uk = lang === 'uk';

  const filteredShortcuts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHORTCUTS.filter((item) => {
      if (category !== 'all' && item.category !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.keys.join(' '),
        item.actionUk,
        item.actionEn,
        item.noteUk || '',
        item.noteEn || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  return (
    <Pane>
      <ScrollArea>
        <Container>
          <HeaderCard>
            <TitleBlock>
              <TitleRow>
                <FontAwesomeIcon
                  icon={faBookOpen}
                  style={{color: 'var(--color_accent-text, var(--color_accent))'}}
                />
                <Title>
                  {uk
                    ? 'CIDOO QK61 V2 — Електронний мануал'
                    : 'CIDOO QK61 V2 — Electronic Manual'}
                </Title>
              </TitleRow>
              <Subtitle>
                {uk
                  ? 'Швидкий офлайн-довідник для 60% трирежимної клавіатури CIDOO QK61 V2: перемикання USB / 2.4G / Bluetooth, комбінації FN, підсвічування, індикація заряду та вирішення типових проблем із VIA.'
                  : 'Complete built-in offline reference for the CIDOO QK61 V2 60% tri-mode keyboard: USB / 2.4G / Bluetooth modes, FN combinations, lighting controls, battery checks, and VIA troubleshooting.'}
              </Subtitle>
            </TitleBlock>

            <LangSwitch aria-label="Manual language">
              <LangButton
                type="button"
                $selected={lang === 'uk'}
                onClick={() => setLang('uk')}
              >
                UA
              </LangButton>
              <LangButton
                type="button"
                $selected={lang === 'en'}
                onClick={() => setLang('en')}
              >
                EN
              </LangButton>
            </LangSwitch>
          </HeaderCard>

          <ModeGrid>
            <ModeCard>
              <ModePosition>
                {uk ? 'Перемикач: Ліворуч' : 'Switch: Left'}
              </ModePosition>
              <ModeName>
                <FontAwesomeIcon
                  icon={faWifi}
                  style={{color: 'var(--color_accent-text, var(--color_accent))'}}
                />
                Bluetooth 5.0 (3 {uk ? 'пристрої' : 'devices'})
              </ModeName>
              <ModeDesc>
                {uk
                  ? 'Утримуйте FN + Q / W / E 3–5 с до швидкого синього блимання. У системі з’явиться CIDOO QK61-1 / QK61-2 / QK61-3. Примітка: у режимі Bluetooth налаштування VIA не працює — використовуйте USB або 2.4G.'
                  : 'Hold FN + Q / W / E for 3–5s until rapid blue flash. Pair with CIDOO QK61-1 / QK61-2 / QK61-3. Note: Bluetooth does not carry WebHID VIA data — use USB or 2.4G for remapping.'}
              </ModeDesc>
            </ModeCard>

            <ModeCard>
              <ModePosition>
                {uk ? 'Перемикач: По центру' : 'Switch: Middle'}
              </ModePosition>
              <ModeName>
                <FontAwesomeIcon
                  icon={faKeyboard}
                  style={{color: 'var(--color_accent-text, var(--color_accent))'}}
                />
                {uk ? 'Дротовий USB-C (Рекомендовано для VIA)' : 'Wired USB-C (Recommended for VIA)'}
              </ModeName>
              <ModeDesc>
                {uk
                  ? 'Найнадійніший режим для редагування розкладки, макросів, підсвічування в VIA та заряджання або DFU-прошивки.'
                  : 'Best mode for configuring keymaps, macros, lighting in VIA, charging, and DFU firmware updates.'}
              </ModeDesc>
            </ModeCard>

            <ModeCard>
              <ModePosition>
                {uk ? 'Перемикач: Праворуч' : 'Switch: Right'}
              </ModePosition>
              <ModeName>
                <FontAwesomeIcon
                  icon={faWifi}
                  style={{color: 'var(--color_accent-text, var(--color_accent))'}}
                />
                2.4GHz {uk ? 'Радіо-донгл' : 'Wireless Dongle'}
              </ModeName>
              <ModeDesc>
                {uk
                  ? 'Вставте комплектний 2.4G приймач у ПК. Для повторного прив’язування затисніть FN + R на 3–5 секунд.'
                  : 'Plug the included 2.4G receiver into your PC. Hold FN + R for 3–5 seconds if re-pairing is ever needed.'}
              </ModeDesc>
            </ModeCard>
          </ModeGrid>

          <SectionCard>
            <SectionTop>
              <SectionTitle>
                <FontAwesomeIcon icon={faLightbulb} />
                {uk
                  ? `Комбінації клавіш FN (${filteredShortcuts.length})`
                  : `FN Key Combinations (${filteredShortcuts.length})`}
              </SectionTitle>

              <SearchBox>
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  style={{
                    position: 'absolute',
                    left: 10,
                    fontSize: 12,
                    color: 'var(--color_label)',
                  }}
                />
                <SearchInput
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={uk ? 'Пошук комбінацій' : 'Search shortcuts'}
                />
                {query && (
                  <ClearBtn
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </ClearBtn>
                )}
              </SearchBox>
            </SectionTop>

            <FilterPills>
              {(
                [
                  ['all', uk ? 'Усі' : 'All'],
                  ['connectivity', uk ? 'BT / 2.4G' : 'BT / 2.4G'],
                  ['fkeys', uk ? 'F-ряд, Навігація, Стрілки' : 'F-Row, Nav & Arrows'],
                  ['system', uk ? 'Win / Mac' : 'Win / Mac'],
                  ['rgb', uk ? 'RGB і Logo LED' : 'RGB & Logo LED'],
                  ['battery', uk ? 'Батарея і Скидання' : 'Battery & Reset'],
                ] as const
              ).map(([key, label]) => (
                <FilterPill
                  key={key}
                  type="button"
                  $selected={category === key}
                  onClick={() => setCategory(key)}
                >
                  {label}
                </FilterPill>
              ))}
            </FilterPills>

            <ShortcutGrid>
              {filteredShortcuts.map((item, index) => (
                <ShortcutCard key={`${item.keys.join('+')}-${index}`}>
                  <ComboRow>
                    {item.keys.map((key, kIdx) => (
                      <React.Fragment key={key + kIdx}>
                        {kIdx > 0 && <PlusSign>+</PlusSign>}
                        <KeyCap>{key}</KeyCap>
                      </React.Fragment>
                    ))}
                    {item.hold && <HoldTag>{item.hold}</HoldTag>}
                  </ComboRow>
                  <ActionText>{uk ? item.actionUk : item.actionEn}</ActionText>
                  {(uk ? item.noteUk : item.noteEn) && (
                    <NoteText>{uk ? item.noteUk : item.noteEn}</NoteText>
                  )}
                </ShortcutCard>
              ))}
            </ShortcutGrid>
          </SectionCard>

          <ModeGrid>
            <SectionCard>
              <SectionTitle>
                <FontAwesomeIcon icon={faBatteryThreeQuarters} />
                {uk ? 'Індикатори батареї та заряджання' : 'Battery & Charging Indicators'}
              </SectionTitle>
              <InfoList>
                <li>
                  {uk
                    ? 'Перевірка заряду: затисніть FN + правий Shift — цифри 1–0 підсвітяться відповідно до рівня заряду (1 = ~10%, 0 = 100%).'
                    : 'Battery check: hold FN + Right Shift — number keys 1–0 light up to show battery percentage (1 = ~10%, 0 = 100%).'}
                </li>
                <li>
                  {uk
                    ? 'Під час заряджання через USB-C правий Shift світиться червоним, а після повного заряду повертається до звичайного підсвічування.'
                    : 'While charging over USB-C, Right Shift glows red and returns to normal lighting when fully charged.'}
                </li>
                <li>
                  {uk
                    ? 'Низький заряд: клавіша FN починає безперервно блимати червоним.'
                    : 'Low battery warning: the FN key flashes red continuously.'}
                </li>
                <li>
                  {uk
                    ? 'BT / 2.4G Eco (Studio v4): на батареї нижче вибраного порогу (15%/20%/30%) автоматично приглушує (~25%) або гасить матрицю, залишаючи бічний індикатор FACEIT Snap Tap (LED 61..63) активним.'
                    : 'BT / 2.4G Eco (Studio v4): on battery below the configured threshold (15%/20%/30%), automatically dims (~25%) or blanks main keys while keeping the FACEIT Snap Tap Logo LED (61..63) visible.'}
                </li>
              </InfoList>
            </SectionCard>

            <SectionCard>
              <SectionTitle>
                <FontAwesomeIcon icon={faCircleQuestion} />
                {uk ? 'Підказки для VIA та усунення проблем' : 'VIA Tips & Troubleshooting'}
              </SectionTitle>
              <InfoList>
                <li>
                  {uk
                    ? 'Не бачить клавіатуру? Переконайтеся, що перемикач на клавіатурі стоїть у положенні USB (по центру) або 2.4G (праворуч) — через Bluetooth WebHID не працює.'
                    : 'Keyboard not detected? Make sure the switch is in USB (middle) or 2.4G (right) — Bluetooth does not expose WebHID.'}
                </li>
                <li>
                  {uk
                    ? 'Для роботи в браузері потрібен Chrome, Edge або інший Chromium-браузер із підтримкою WebHID.'
                    : 'Use Chrome, Edge, or another Chromium-based browser with WebHID support.'}
                </li>
                <li>
                  {uk
                    ? 'Якщо випадково переплутались Win та Alt — натисніть FN + A (повернути режим Windows) або FN + S (режим Mac).'
                    : 'If Win and Alt seem swapped, press FN + A (Windows layout) or FN + S (macOS layout).'}
                </li>
                <li>
                  {uk
                    ? 'Забули як викликати тильду ~ або ` ? Натисніть FN + Esc (або Shift + FN + Esc для ~).'
                    : 'Need ` or ~ on a 60% layout? Press FN + Esc (or Shift + FN + Esc for ~).'}
                </li>
                <li>
                  {uk
                    ? 'Потрібен швидкий відгук у шутерах (CS2) або захист від дабл-кліків? Налаштуйте Debounce (Esports Eager 1–2 ms, Standard 5 ms або Safe Sym Defer 8 ms) у вкладці Firmware (Studio v4).'
                    : 'Need esports trigger response or anti-double-click filtering? Tune live switch Debounce (Esports Eager 1–2 ms, Standard 5 ms, Safe Sym Defer 8 ms) in the Firmware tab (Studio v4).'}
                </li>
              </InfoList>
            </SectionCard>
          </ModeGrid>
        </Container>
      </ScrollArea>
    </Pane>
  );
};
