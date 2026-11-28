import {
  faBookOpen,
  faGear,
  faKeyboard,
  faMicrochip,
  faStethoscope,
} from '@fortawesome/free-solid-svg-icons';
import {ConfigurePane} from '../components/panes/configure';
import {FirmwarePane} from '../components/panes/firmware';
import {ManualPane} from '../components/panes/manual';
import {Settings} from '../components/panes/settings';
import {Test} from '../components/panes/test';
import {ErrorsPaneConfig} from '../components/panes/errors';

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
    key: 'settings',
    component: Settings,
    icon: faGear,
    path: '/settings',
    title: 'Settings',
  },
  ErrorsPaneConfig,
];
