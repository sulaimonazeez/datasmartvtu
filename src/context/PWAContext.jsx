/**
 * PWAContext – makes all PWA state available app-wide
 *
 * Wraps:
 *  - Service worker registration + update detection
 *  - Network status
 *  - Install prompt
 *  - Push notification subscription
 *  - Background sync queue
 */

import { createContext, useContext } from 'react';
import {
  useServiceWorker,
  useNetworkStatus,
  useInstallPrompt,
  usePushNotifications,
  useBackgroundSync,
} from '../hooks/usePWA.js';

const PWAContext = createContext(null);

export const PWAProvider = ({ children }) => {
  const sw = useServiceWorker();
  const network = useNetworkStatus();
  const install = useInstallPrompt();
  const push = usePushNotifications(sw.swRegistration);
  const sync = useBackgroundSync(sw.swRegistration);

  return (
    <PWAContext.Provider value={{ sw, network, install, push, sync }}>
      {children}
    </PWAContext.Provider>
  );
};

export const usePWA = () => {
  const ctx = useContext(PWAContext);
  if (!ctx) throw new Error('usePWA must be used inside PWAProvider');
  return ctx;
};
