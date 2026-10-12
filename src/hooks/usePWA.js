/**
 * usePWA – Central PWA hook for DataSmart
 *
 * Handles:
 *  - Service worker registration & update detection
 *  - Install prompt (beforeinstallprompt)
 *  - Network status monitoring
 *  - Push notification subscription
 *  - Background sync queue
 *  - New version available alert
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// ── Service Worker Registration ───────────────────────────────────────
export function useServiceWorker() {
  const [swRegistration, setSwRegistration] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [swVersion, setSwVersion] = useState(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let registration;

    const register = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none', // always fetch fresh SW
        });

        setSwRegistration(registration);

        // Check for updates immediately
        registration.update().catch(() => {});

        // Listen for new SW waiting (update available)
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
            }
          });
        });

        // If SW already waiting on mount
        if (registration.waiting && navigator.serviceWorker.controller) {
          setUpdateAvailable(true);
        }

        // Check for updates every 5 minutes
        const updateInterval = setInterval(() => {
          registration.update().catch(() => {});
        }, 5 * 60 * 1000);

        return () => clearInterval(updateInterval);
      } catch (err) {
        console.warn('[PWA] SW registration failed:', err);
      }
    };

    register();

    // Listen for SW messages
    const handleMessage = (event) => {
      const { data } = event;
      if (data?.type === 'SW_UPDATED') setSwVersion(data.version);
      if (data?.type === 'VERSION') setSwVersion(data.version);
    };
    navigator.serviceWorker.addEventListener('message', handleMessage);

    // Detect controller change (new SW activated)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Only reload if update was explicitly triggered by user
    });

    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, []);

  const applyUpdate = useCallback(() => {
    if (!swRegistration?.waiting) return;
    swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    // Reload after SW activates
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    }, { once: true });
  }, [swRegistration]);

  return { swRegistration, updateAvailable, applyUpdate, swVersion };
}

// ── Network Status ────────────────────────────────────────────────────
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionQuality, setConnectionQuality] = useState('unknown');
  const [wasOffline, setWasOffline] = useState(false);
  const reconnectedRef = useRef(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) reconnectedRef.current = true;
      setWasOffline(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      reconnectedRef.current = false;
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Connection quality via Network Information API
    const connection =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    const updateQuality = () => {
      if (!connection) { setConnectionQuality('unknown'); return; }
      const { effectiveType, downlink } = connection;
      if (effectiveType === '4g' && downlink > 5) setConnectionQuality('good');
      else if (effectiveType === '4g' || effectiveType === '3g') setConnectionQuality('fair');
      else setConnectionQuality('poor');
    };

    updateQuality();
    connection?.addEventListener('change', updateQuality);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      connection?.removeEventListener('change', updateQuality);
    };
  }, [wasOffline]);

  const justReconnected = reconnectedRef.current;

  return { isOnline, connectionQuality, wasOffline, justReconnected };
}

// ── Install Prompt ────────────────────────────────────────────────────
export function useInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('datasmart-install-dismissed') === 'true'
  );

  useEffect(() => {
    // Check if already installed
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsInstalled(isStandalone);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      localStorage.setItem('datasmart-install-dismissed', 'true');
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!installPrompt) return false;
    installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setInstallPrompt(null);
      setIsInstalled(true);
    }
    return result.outcome === 'accepted';
  }, [installPrompt]);

  const dismissInstall = useCallback(() => {
    setDismissed(true);
    localStorage.setItem('datasmart-install-dismissed', 'true');
  }, []);

  const resetDismiss = useCallback(() => {
    setDismissed(false);
    localStorage.removeItem('datasmart-install-dismissed');
  }, []);

  const canInstall = !isInstalled && !dismissed && !!installPrompt;

  return { canInstall, isInstalled, triggerInstall, dismissInstall, resetDismiss, installPrompt };
}

// ── Push Notifications ────────────────────────────────────────────────
export function usePushNotifications(swRegistration) {
  const [permission, setPermission] = useState(
    () => ('Notification' in window ? Notification.permission : 'denied')
  );
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    if (!swRegistration || !('PushManager' in window)) return;

    swRegistration.pushManager.getSubscription().then((sub) => {
      setSubscription(sub);
    });
  }, [swRegistration]);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return 'denied';
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const subscribe = useCallback(
    async (vapidPublicKey) => {
      if (!swRegistration) return null;
      try {
        const sub = await swRegistration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
        setSubscription(sub);
        return sub;
      } catch (err) {
        console.warn('[PWA] Push subscribe failed:', err);
        return null;
      }
    },
    [swRegistration]
  );

  const unsubscribe = useCallback(async () => {
    if (!subscription) return;
    await subscription.unsubscribe();
    setSubscription(null);
  }, [subscription]);

  return { permission, subscription, requestPermission, subscribe, unsubscribe };
}

// ── Background Sync Queue ──────────────────────────────────────────────
export function useBackgroundSync(swRegistration) {
  const queueRequest = useCallback(
    async (payload) => {
      // Store in localStorage as fallback
      const existing = JSON.parse(localStorage.getItem('datasmart-sync-queue') || '[]');
      existing.push({ ...payload, id: Math.random().toString(36).slice(2), timestamp: Date.now() });
      localStorage.setItem('datasmart-sync-queue', JSON.stringify(existing));

      // Also tell SW
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'QUEUE_REQUEST', payload });
      }

      // Register background sync
      if (swRegistration && 'sync' in swRegistration) {
        try {
          await swRegistration.sync.register('datasmart-bg-sync');
        } catch {}
      }
    },
    [swRegistration]
  );

  const getQueue = useCallback(() => {
    return JSON.parse(localStorage.getItem('datasmart-sync-queue') || '[]');
  }, []);

  const clearQueue = useCallback(() => {
    localStorage.removeItem('datasmart-sync-queue');
  }, []);

  return { queueRequest, getQueue, clearQueue };
}

// ── Utility ────────────────────────────────────────────────────────────
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}
