/**
 * NotificationPrompt
 *
 * Asks user to enable push notifications after they've used the app
 * for a while. Only shows once per session unless they said "not now".
 */

import { useState, useEffect } from 'react';
import { usePWA } from '../../context/PWAContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import axiosInstance from '../../api/utilities.jsx';

export default function NotificationPrompt() {
  const { push } = usePWA();
  const { permission, requestPermission, subscribe } = push;
  const toast = useToast();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!('Notification' in window)) return;
    if (permission !== 'default') return;
    const dismissed = sessionStorage.getItem('datasmart-notif-prompt') === 'true';
    if (dismissed) return;

    // Show after 60s of being online and authenticated
    const t = setTimeout(() => setShow(true), 60000);
    return () => clearTimeout(t);
  }, [permission]);

  const handleEnable = async () => {
    setShow(false);
    const result = await requestPermission();

    if (result === 'granted') {
      toast.success('Notifications enabled', "You'll get real-time updates on your transactions.");

      // Subscribe to push and send subscription to backend
      const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
      if (vapidKey) {
        const sub = await subscribe(vapidKey);
        if (sub) {
          try {
            await axiosInstance.post('/api/push/subscribe', sub.toJSON());
          } catch (err) {
            console.warn('[PWA] Failed to register push subscription with backend:', err);
          }
        }
      } else {
        console.warn('[PWA] VITE_VAPID_PUBLIC_KEY is not set — push subscription skipped.');
      }
    } else {
      toast.info('Notifications off', 'You can enable them anytime in Settings → Notifications.');
    }
  };

  const handleDismiss = () => {
    setShow(false);
    sessionStorage.setItem('datasmart-notif-prompt', 'true');
  };

  if (!show) return null;

  return (
    <div style={container}>
      <div style={inner}>
        <div style={iconWrap}>🔔</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={title}>Stay updated</div>
          <div style={subtitle}>Get notified when your transactions complete.</div>
        </div>
        <div style={actions}>
          <button style={btnEnable} onClick={handleEnable}>Enable</button>
          <button style={btnDismiss} onClick={handleDismiss}>Later</button>
        </div>
      </div>
    </div>
  );
}

const container = {
  position: 'fixed',
  bottom: 'calc(68px + env(safe-area-inset-bottom, 0px) + 8px)',
  left: '1rem',
  right: '1rem',
  maxWidth: 480,
  margin: '0 auto',
  zIndex: 9975,
  animation: 'slideUp 0.35s cubic-bezier(0.4,0,0.2,1)',
};

const inner = {
  background: '#fff',
  borderRadius: 16,
  padding: '1rem 1.1rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
  border: '1px solid #E4E4E7',
};

const iconWrap = {
  width: 40, height: 40,
  background: '#FFF7ED',
  borderRadius: 10,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '1.1rem', flexShrink: 0,
};

const title = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 700, fontSize: '0.85rem',
  color: '#18181B', marginBottom: '0.1rem',
};

const subtitle = { fontSize: '0.75rem', color: '#71717A', lineHeight: 1.4 };

const actions = {
  display: 'flex', flexDirection: 'column', gap: '0.25rem', flexShrink: 0,
};

const btnEnable = {
  padding: '0.45rem 0.875rem',
  background: '#F97316', color: '#fff',
  border: 'none', borderRadius: 8,
  fontSize: '0.78rem', fontWeight: 700,
  cursor: 'pointer', whiteSpace: 'nowrap',
};

const btnDismiss = {
  padding: '0.4rem 0.5rem',
  background: 'transparent', color: '#71717A',
  border: 'none', fontSize: '0.72rem',
  cursor: 'pointer', textAlign: 'center',
};
