/**
 * UpdateBanner – notifies user when a new app version is available
 *
 * Appears at the bottom of the screen (above the bottom nav).
 * Clicking "Update Now" tells the SW to skip waiting → page reloads.
 * Clicking "Later" dismisses for the session.
 */

import { useState } from 'react';
import { usePWA } from '../../context/PWAContext.jsx';

export default function UpdateBanner() {
  const { sw } = usePWA();
  const { updateAvailable, applyUpdate } = sw;
  const [dismissed, setDismissed] = useState(false);

  if (!updateAvailable || dismissed) return null;

  return (
    <div style={banner}>
      <div style={content}>
        <div style={icon}>🚀</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={title}>Update available</div>
          <div style={subtitle}>A new version of DataSmart is ready.</div>
        </div>
      </div>
      <div style={actions}>
        <button style={btnUpdate} onClick={applyUpdate}>
          Update Now
        </button>
        <button style={btnLater} onClick={() => setDismissed(true)}>
          Later
        </button>
      </div>
    </div>
  );
}

const banner = {
  position: 'fixed',
  bottom: 'calc(68px + env(safe-area-inset-bottom, 0px) + 8px)',
  left: '1rem',
  right: '1rem',
  maxWidth: 480,
  margin: '0 auto',
  background: '#18181B',
  color: '#fff',
  borderRadius: '16px',
  padding: '1rem 1.1rem',
  zIndex: 9980,
  boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
  animation: 'slideUp 0.35s cubic-bezier(0.4,0,0.2,1)',
};

const content = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  marginBottom: '0.75rem',
};

const icon = {
  width: 40,
  height: 40,
  background: 'rgba(249,115,22,0.15)',
  borderRadius: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.1rem',
  flexShrink: 0,
};

const title = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 700,
  fontSize: '0.9rem',
  marginBottom: '0.15rem',
};

const subtitle = {
  fontSize: '0.78rem',
  color: 'rgba(255,255,255,0.65)',
};

const actions = {
  display: 'flex',
  gap: '0.5rem',
};

const btnBase = {
  flex: 1,
  padding: '0.6rem 1rem',
  borderRadius: 10,
  border: 'none',
  cursor: 'pointer',
  fontSize: '0.82rem',
  fontWeight: 700,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  transition: 'opacity 0.15s',
};

const btnUpdate = {
  ...btnBase,
  background: '#F97316',
  color: '#fff',
};

const btnLater = {
  ...btnBase,
  background: 'rgba(255,255,255,0.1)',
  color: 'rgba(255,255,255,0.8)',
};
