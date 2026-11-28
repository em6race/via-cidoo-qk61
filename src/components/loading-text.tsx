import styled from 'styled-components';
import {useTranslation} from 'react-i18next';

const LoadingText = styled.div`
  font-size: 18px;
  font-weight: 500;
  color: var(--color_label);
`;

enum LoadingLabel {
  Searching = 'Searching for devices...',
  Loading = 'Loading...',
}

type Props = {
  isSearching: boolean;
};

export default function (props: Props) {
  const {t} = useTranslation();
  return (
    <LoadingText data-tid="loading-message">
      {t(props.isSearching ? LoadingLabel.Searching : LoadingLabel.Loading)}
    </LoadingText>
  );
}
