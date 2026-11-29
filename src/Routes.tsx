import {Home} from './components/Home';
import {createGlobalStyle} from 'styled-components';
import {TestContext} from './components/panes/test';
import {useState} from 'react';
import {OVERRIDE_HID_CHECK} from './utils/override';
import {StudioShell} from './components/studio/StudioShell';

const GlobalStyle = createGlobalStyle`
  *:focus-visible {
    outline: 2px solid var(--color_accent);
    outline-offset: 2px;
  }
`;

export default () => {
  const hasHIDSupport = 'hid' in navigator || OVERRIDE_HID_CHECK;
  const testContextState = useState({clearTestKeys: () => {}});
  return (
    <TestContext.Provider value={testContextState}>
      <GlobalStyle />
      <Home hasHIDSupport={hasHIDSupport}>
        <StudioShell />
      </Home>
    </TestContext.Provider>
  );
};
