import { createBridgeComponent } from '@module-federation/bridge-react/v19';
import App from './App';
import { renderDeferredRoot } from '../../shell/src/core/renderDeferredRoot';

export default createBridgeComponent({
  rootComponent: App,
  render: (element, container) => {
    if (!(container instanceof HTMLElement)) {
      throw new Error('Module Federation bridge expected an HTMLElement container');
    }
    return renderDeferredRoot(element, container);
  },
});
