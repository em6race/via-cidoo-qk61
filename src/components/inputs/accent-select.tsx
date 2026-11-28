import React from 'react';
import Select, {Props} from 'react-select';

const customStyles = {
  option: (provided: any, state: any) => ({
    ...provided,
    borderRadius: 6,
    padding: '8px 12px',
    fontSize: 13,
    fontWeight: state.isSelected ? 500 : 400,
    cursor: 'pointer',
    backgroundColor: state.isSelected
      ? 'var(--color_accent)'
      : state.isFocused
        ? 'var(--bg_control)'
        : 'transparent',
    color: state.isSelected
      ? 'var(--color_inside-accent)'
      : 'var(--color_label-highlighted)',
    '&:active': {
      backgroundColor: state.isSelected
        ? 'var(--color_accent)'
        : 'var(--bg_control)',
    },
  }),
  container: (provided: any) => ({
    ...provided,
    lineHeight: 'initial',
    flex: 1,
  }),
  input: (provided: any) => ({
    ...provided,
    color: 'var(--color_label-highlighted)',
    fontSize: 13,
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: 'var(--color_label-highlighted)',
    fontSize: 13,
    fontWeight: 500,
  }),
  dropdownIndicator: (provided: any) => ({
    ...provided,
    color: 'var(--color_muted, var(--color_label))',
    padding: '0 10px',
    '&:hover': {
      color: 'var(--color_label-highlighted)',
    },
  }),
  indicatorSeparator: (provided: any) => ({
    ...provided,
    backgroundColor: 'var(--border_color_cell)',
  }),
  menu: (provided: any) => ({
    ...provided,
    borderRadius: 10,
    border: '1px solid var(--border_color_cell)',
    backgroundColor: 'var(--bg_menu)',
    boxShadow: 'var(--shadow-popover)',
    overflow: 'hidden',
    marginTop: 6,
    zIndex: 30,
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: 4,
    backgroundColor: 'var(--bg_menu)',
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: 'var(--color_label)',
    fontSize: 13,
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: '0 12px',
    color: 'var(--color_label-highlighted)',
    backgroundColor: 'transparent',
  }),
  control: (provided: any, state: any) => ({
    ...provided,
    minHeight: 36,
    height: 36,
    borderRadius: 8,
    boxShadow: 'none',
    cursor: 'pointer',
    color: 'var(--color_label-highlighted)',
    borderColor: state.isFocused
      ? 'var(--color_accent-text, var(--color_accent))'
      : 'var(--border_color_icon)',
    backgroundColor: 'var(--bg_control)',
    overflow: 'hidden',
    width: state.selectProps.width || 248,
    transition:
      'border-color 140ms var(--ease-out), background-color 140ms var(--ease-out)',
    '&:hover': {
      borderColor: state.isFocused
        ? 'var(--color_accent-text, var(--color_accent))'
        : 'var(--color_label)',
    },
  }),
};

export const AccentSelect: React.FC<Props> = (props) => (
  <Select {...props} styles={customStyles} />
);
