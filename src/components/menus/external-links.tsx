import {faDiscord, faGithub} from '@fortawesome/free-brands-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {VIALogo} from '../icons/via';

const ExternalLinkContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ExternalLinkItem = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--color_muted, var(--color_label));
  opacity: 1;
  transition: background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);

  &:hover {
    color: var(--color_label-highlighted);
    background: var(--bg_control);
  }
`;

export const ExternalLinks = () => (
  <ExternalLinkContainer>
    <ExternalLinkItem
      href="https://caniusevia.com/"
      target="_blank"
      rel="noreferrer"
      title="Firmware & Docs"
      aria-label="Firmware & Docs"
    >
      <VIALogo height="16px" fill="currentColor" />
    </ExternalLinkItem>
    <ExternalLinkItem
      href="https://discord.gg/NStTR5YaPB"
      target="_blank"
      rel="noreferrer"
      title="Discord"
      aria-label="Discord"
    >
      <FontAwesomeIcon size="sm" icon={faDiscord} />
    </ExternalLinkItem>
    <ExternalLinkItem
      href="https://github.com/the-via/app"
      target="_blank"
      rel="noreferrer"
      title="GitHub"
      aria-label="GitHub"
    >
      <FontAwesomeIcon size="sm" icon={faGithub} />
    </ExternalLinkItem>
  </ExternalLinkContainer>
);
