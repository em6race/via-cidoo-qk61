import {
  faBookOpen,
  faBrush,
  faBug,
  faTerminal,
  faGear,
  faKeyboard,
  faMicrochip,
  faStethoscope,
} from '@fortawesome/free-solid-svg-icons';
import {ConfigurePane} from '../components/panes/configure';
import {Debug} from '../components/panes/debug';
import {DesignTab} from '../components/panes/design';
import {FirmwarePane} from '../components/panes/firmware';
import {ManualPane} from '../components/panes/manual';
import {Settings} from '../components/panes/settings';
import {Test} from '../components/panes/test';
import {ErrorsPaneConfig} from '../components/panes/errors';
import {HIDConsole} from '../components/panes/hid-console';

export default [
  {
    key: 'default',
    component: ConfigurePane,
    icon: faKeyboard,
    title: 'Configure',
    path: '/',
  },
  {
    key: 'test',
    component: Test,
    icon: faStethoscope,
    path: '/test',
    title: 'Key Tester',
  },
  {
    key: 'design',
    component: DesignTab,
    icon: faBrush,
    path: '/design',
    title: 'Design',
  },
  {
    key: 'firmware',
    component: FirmwarePane,
    icon: faMicrochip,
    path: '/firmware',
    title: 'Firmware',
  },
  {
    key: 'manual',
    component: ManualPane,
    icon: faBookOpen,
    path: '/manual',
    title: 'Manual',
  },
  {
    key: 'console',
    component: HIDConsole,
    icon: faTerminal,
    path: '/console',
    title: 'HID Console',
  },
  {
    key: 'settings',
    component: Settings,
    icon: faGear,
    path: '/settings',
    title: 'Settings',
  },
  {
    key: 'debug',
    icon: faBug,
    component: Debug,
    path: '/debug',
    title: 'Debug',
  },
  ErrorsPaneConfig,
];
