import {
  faCancel,
  faDownload,
  faWarning,
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {PropsWithChildren} from 'react';
import {useDispatch} from 'react-redux';
import {AppError, clearAppErrors, getAppErrors} from 'src/store/errorsSlice';
import {useAppSelector} from 'src/store/hooks';
import {DeviceInfo} from 'src/types/types';
import {formatNumberAsHex} from 'src/utils/format';
import styled from 'styled-components';
import {Link, useLocation} from 'wouter';
import {IconButtonContainer} from '../inputs/icon-button';
import {IconButtonTooltip} from '../inputs/tooltip';
import {SpanOverflowCell} from './grid';
import {Pane} from './pane';
import {useTranslation} from 'react-i18next';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: 16px;
  user-select: text;
  border-top: 1px solid var(--border_color_cell);
  &:last-of-type {
    border-bottom: 1px solid var(--border_color_cell);
  }
`;

const printId = (id: number) => formatNumberAsHex(id, 4);

const ErrorListContainer: React.FC<
  PropsWithChildren<{
    clear: () => void;
    save: () => void;
    hasErrors: boolean;
  }>
> = (props) => {
  const {t} = useTranslation();
  const {clear, save, hasErrors} = props;
  return (
    <>
      <IconButtonGroupContainer style={{margin: '12px 16px'}}>
        <IconButtonContainer onClick={clear} disabled={!hasErrors}>
          <FontAwesomeIcon size="sm" icon={faCancel} />
          <IconButtonTooltip>{t('Clear')}</IconButtonTooltip>
        </IconButtonContainer>
        <IconButtonContainer onClick={save} disabled={!hasErrors}>
          <FontAwesomeIcon size="sm" icon={faDownload} />
          <IconButtonTooltip>{t('Download')}</IconButtonTooltip>
        </IconButtonContainer>
      </IconButtonGroupContainer>
      {props.children}
    </>
  );
};

const AppErrors: React.FC<{}> = () => {
  const errors = useAppSelector(getAppErrors);
  const dispatch = useDispatch();
  return (
    <ErrorListContainer
      clear={() => dispatch(clearAppErrors())}
      save={() => saveAppErrors(errors)}
      hasErrors={!!errors.length}
    >
      {errors.map(
        ({
          timestamp,
          deviceInfo: {productId, productName, vendorId},
          message: error,
        }) => (
          <Container key={timestamp}>
            {timestamp}
            <ul>
              {error?.split('\n').map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <ul>
              <li>Device: {productName}</li>
              <li>Vid: {printId(vendorId)}</li>
              <li>Pid: {printId(productId)}</li>
            </ul>
          </Container>
        ),
      )}
    </ErrorListContainer>
  );
};

async function saveErrors<T>(
  errors: T[],
  headers: Array<keyof (T & DeviceInfo)>,
  fileName: string,
  printRow: (error: T) => string,
) {
  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: `${fileName}.csv`,
    });
    const csvHeaders = [headers.join(', ')];
    const data = errors.map(printRow);
    const csv = csvHeaders.concat(...data).join('\n');
    const blob = new Blob([csv], {type: 'text/csv'});
    const writeable = await handle.createWritable();
    await writeable.write(blob);
    await writeable.close();
  } catch (err) {
    console.log('User cancelled save errors request');
  }
}

const saveAppErrors = async (errors: AppError[]) =>
  saveErrors(
    errors,
    ['timestamp', 'productName', 'vendorId', 'productId', 'message'],
    'CIDOO-QK61-V2-errors',
    ({timestamp, deviceInfo: {productName, vendorId, productId}, message}) =>
      `${timestamp}, ${productName}, ${printId(vendorId)}, ${printId(
        productId,
      )}, "${message}"`,
  );

const IconButtonGroupContainer = styled.div`
  border-radius: 8px;
  border: 1px solid var(--border_color_cell);
  overflow: hidden;
  display: inline-flex;
  > button:last-child {
    border: none;
  }
`;

export const Errors = () => {
  return (
    <Pane>
      <SpanOverflowCell style={{flex: 1, borderWidth: 0, padding: '16px 20px'}}>
        <div style={{maxWidth: 840, margin: '0 auto'}}>
          <AppErrors />
        </div>
      </SpanOverflowCell>
    </Pane>
  );
};

const ErrorBadgeLink = styled.span<{$selected?: boolean}>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: ${(props) =>
    props.$selected ? 'var(--color_accent)' : 'var(--bg_control)'};
  color: ${(props) =>
    props.$selected ? 'var(--color_inside-accent)' : 'var(--color_error)'};
  border: 1px solid
    ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--border_color_icon)'};
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out);

  &:hover {
    border-color: ${(props) =>
      props.$selected ? 'var(--color_accent)' : 'var(--color_error)'};
  }
`;

export const ErrorLink = () => {
  const appErrors = useAppSelector(getAppErrors);
  const [location] = useLocation();
  const isSelectedRoute = location === '/errors';
  if (appErrors.length) {
    return (
      <Link to="/errors" style={{opacity: 1}}>
        <ErrorBadgeLink $selected={isSelectedRoute}>
          <FontAwesomeIcon size="sm" icon={ErrorsPaneConfig.icon} />
          <span>
            {appErrors.length} error{appErrors.length > 1 ? 's' : ''}
          </span>
        </ErrorBadgeLink>
      </Link>
    );
  }

  return null;
};

export const ErrorsPaneConfig = {
  component: Errors,
  path: '/errors',
  icon: faWarning,
  key: 'errors',
  title: 'Errors',
};
