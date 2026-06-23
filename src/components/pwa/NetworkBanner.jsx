/**
 * NetworkBanner – shows connectivity status at top of screen
 *
 * States:
 *   offline       → red banner "No internet connection"
 *   reconnecting  → yellow banner "Reconnecting…"
 *   back online   → green banner (auto-dismisses after 3s)
 *   poor          → subtle yellow bar
 */

import { useState, useEffect } from 'react';
import { usePWA } from '../../context/PWAContext.jsx';

export default function NetworkBanner() {
  const { network } = usePWA();
  const { isOnline, connectionQuality, wasOffline } = network;
  const [showReconnected, setShowReconnected] = useState(false);
  const [visible, setVisible] = useState(!isOnline);

  useEffect(() => {
    if (!isOnline) {
      setVisible(true);
      setShowReconnected(false);
    } else if (wasOffline === false && visible) {
      // Just came back online
      setShowReconnected(true);
      setVisible(false);
      const t = setTimeout(() => setShowReconnected(false), 3000);
      return () => clearTimeout(t);
    }
  }, [isOnline, wasOffline]); // eslint-disable-line

  if (!visible && !showReconnected && connectionQuality !== 'poor') return null;

  if (showReconnected) {
    return (
      <div style={styles.online}>
        <span style={styles.dot('#16A34A')} />
        Back online
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div style={styles.offline}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="1" y1="1" x2="23" y2="23"/>
          <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
          <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
          <path d="M10.71 5.05A16 16 0 0 1 22.56 9"/>
          <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
          <circle cx="12" cy="20" r="1" fill="currentColor"/>
        </svg>
        No internet connection
      </div>
    );
  }

  if (connectionQuality === 'poor') {
    return (
      <div style={styles.poor}>
        <span style={styles.dot('#D97706')} />
        Slow connection – some features may be limited
      </div>
    );
  }

  return null;
}

const base = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  zIndex: 9990,
  padding: '0.5rem 1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  fontSize: '0.78rem',
  fontWeight: 600,
  letterSpacing: '0.01em',
  animation: 'slideDown 0.3s ease',
  paddingTop: 'calc(0.5rem + env(safe-area-inset-top, 0px))',
};

const styles = {
  offline: {
    ...base,
    background: '#DC2626',
    color: '#fff',
  },
  poor: {
    ...base,
    background: '#FFFBEB',
    color: '#92400E',
    borderBottom: '1px solid #FDE68A',
  },
  online: {
    ...base,
    background: '#16A34A',
    color: '#fff',
    animation: 'slideDown 0.3s ease',
  },
  dot: (color) => ({
    width: 7,
    height: 7,
    background: color,
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'blink 1.2s ease infinite',
  }),
};
