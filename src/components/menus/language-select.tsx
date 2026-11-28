import {FC, useMemo, useState} from 'react';
import {faLanguage} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';

const Container = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const TriggerButton = styled.button<{$active?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--border_color_cell);
  background: ${(props) => (props.$active ? 'var(--bg_control)' : 'transparent')};
  color: ${(props) =>
    props.$active ? 'var(--color_label-highlighted)' : 'var(--color_label)'};
  font-size: 12px;
  font-weight: 500;
  font-family: var(--font-mono);
  cursor: pointer;
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out),
    color 140ms var(--ease-out);

  &:hover {
    color: var(--color_label-highlighted);
    background: var(--bg_control);
    border-color: var(--border_color_icon);
  }
`;

const LanguageList = styled.ul<{$show: boolean}>`
  padding: 4px;
  border: 1px solid var(--border_color_cell);
  width: 160px;
  border-radius: 10px;
  background-color: var(--bg_menu);
  box-shadow: var(--shadow-popover);
  margin: 0;
  top: calc(100% + 8px);
  right: 0;
  position: absolute;
  pointer-events: ${(props) => (props.$show ? 'all' : 'none')};
  transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out);
  z-index: 30;
  opacity: ${(props) => (props.$show ? 1 : 0)};
  overflow: hidden;
  transform: ${(props) => (props.$show ? 'translateY(0)' : 'translateY(-4px)')};
`;

const LanguageButton = styled.button<{$selected?: boolean}>`
  display: flex;
  align-items: center;
  outline: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)'};
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  font-weight: ${(props) => (props.$selected ? 500 : 400)};
  padding: 0 12px;
  transition: background-color 120ms var(--ease-out),
    color 120ms var(--ease-out);

  &:hover {
    border: none;
    background: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--color_inside-accent)'
        : 'var(--color_label-highlighted)'};
  }
`;

const ClickCover = styled.div`
  position: fixed;
  z-index: 25;
  pointer-events: all;
  inset: 0;
`;

const LanguageSelectors: React.FC<{
  show: boolean;
  onClickOut: () => void;
  selectLang: string;
}> = (props) => {
  const langs = [
    {code: 'uk', lang: 'Українська'},
    {code: 'en', lang: 'English'},
    {code: 'zh', lang: '中文'},
    {code: 'ko', lang: '한국어'},
    {code: 'ja', lang: '日本語'},
    {code: 'es', lang: 'Español'},
    {code: 'de', lang: 'Deutsch'},
  ];
  const {i18n} = useTranslation();
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    props.onClickOut();
  };

  return (
    <>
      {props.show && <ClickCover onClick={props.onClickOut} />}
      <LanguageList $show={props.show}>
        {langs.map(({lang, code}) => (
          <LanguageButton
            $selected={code === props.selectLang}
            key={code}
            onClick={() => changeLanguage(code)}
          >
            {lang}
          </LanguageButton>
        ))}
      </LanguageList>
    </>
  );
};

export const LanguageSelect: FC = () => {
  const [showList, setShowList] = useState(false);
  const {i18n} = useTranslation();

  const selectLang = useMemo(() => {
    const resolved = i18n.resolvedLanguage
      ? i18n.resolvedLanguage
      : i18n.languages[i18n.languages.length - 1] || 'en';
    return resolved.split('-')[0];
  }, [i18n.resolvedLanguage, i18n.languages]);

  return (
    <Container>
      <TriggerButton
        type="button"
        $active={showList}
        onClick={() => setShowList((prev) => !prev)}
        title="Language"
        aria-label="Select language"
        aria-expanded={showList}
      >
        <FontAwesomeIcon size="sm" icon={faLanguage} />
        <span>{selectLang.toUpperCase()}</span>
      </TriggerButton>
      <LanguageSelectors
        show={showList}
        selectLang={selectLang}
        onClickOut={() => setShowList(false)}
      />
    </Container>
  );
};
