/**
 * InstallPrompt – custom install experience for DataSmart
 *
 * Shows a bottom sheet prompt to install the app.
 * Respects user dismissal (stored in localStorage).
 * Works for Android/Chrome; shows manual instructions for iOS/Safari.
 */

import { useState, useEffect } from 'react';
import { usePWA } from '../../context/PWAContext.jsx';

// Detect iOS Safari
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const isIOSSafari = isIOS && isSafari;

export default function InstallPrompt() {
  const { install } = usePWA();
  const { canInstall, triggerInstall, dismissInstall } = install;
  const [show, setShow] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Delay showing the prompt by 30s so it doesn't feel pushy on first visit
  useEffect(() => {
    const alreadyDismissed = localStorage.getItem('datasmart-install-dismissed') === 'true';
    const installCount = parseInt(localStorage.getItem('datasmart-install-shown') || '0', 10);
    if (alreadyDismissed) return;

    // Show for iOS Safari manually
    if (isIOSSafari && installCount < 3) {
      const t = setTimeout(() => {
        setShowIOSGuide(true);
        localStorage.setItem('datasmart-install-shown', String(installCount + 1));
      }, 20000); // 20s delay
      return () => clearTimeout(t);
    }

    if (!canInstall) return;
    if (installCount >= 3) return; // Stop after 3 prompts

    const t = setTimeout(() => {
      setShow(true);
      localStorage.setItem('datasmart-install-shown', String(installCount + 1));
    }, 15000); // 15s delay
    return () => clearTimeout(t);
  }, [canInstall]);

  const handleInstall = async () => {
    setInstalling(true);
    const accepted = await triggerInstall();
    setInstalling(false);
    if (accepted) setShow(false);
  };

  const handleDismiss = () => {
    setShow(false);
    setShowIOSGuide(false);
    dismissInstall();
  };

  if (!show && !showIOSGuide) return null;

  return (
    <>
      {/* Backdrop */}
      <div style={backdrop} onClick={handleDismiss} />

      {/* Bottom sheet */}
      <div style={sheet}>
        {/* Handle */}
        <div style={handle} />

        {/* Header */}
        <div style={header}>
          <div style={appIcon}>⭐</div>
          <div>
            <div style={appName}>DataSmart</div>
            <div style={appDesc}>Nigeria's #1 VTU Platform</div>
          </div>
          <button style={closeBtn} onClick={handleDismiss} aria-label="Close">✕</button>
        </div>

        {/* Benefits */}
        <div style={benefits}>
          {[
            { icon: '⚡', text: 'Lightning-fast payments' },
            { icon: '📴', text: 'Works offline too' },
            { icon: '🔔', text: 'Instant notifications' },
            { icon: '💾', text: 'No app store needed' },
          ].map((b) => (
            <div key={b.icon} style={benefit}>
              <span style={benefitIcon}>{b.icon}</span>
              <span style={benefitText}>{b.text}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        {showIOSGuide ? (
          <IOSGuide onDismiss={handleDismiss} />
        ) : (
          <div style={actions}>
            <button
              style={{ ...btnInstall, opacity: installing ? 0.7 : 1 }}
              onClick={handleInstall}
              disabled={installing}
            >
              {installing ? 'Installing…' : 'Install App – Free'}
            </button>
            <button style={btnNotNow} onClick={handleDismiss}>
              Not now
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function IOSGuide({ onDismiss }) {
  return (
    <div>
      <div style={{ fontSize: '0.85rem', color: '#52525B', marginBottom: '1rem', lineHeight: 1.55 }}>
        To install DataSmart on your iPhone:
      </div>
      <div style={iosStep}>
        <div style={iosNum}>1</div>
        <div>
          Tap the <strong>Share</strong> button{' '}
          <span style={{ fontSize: '1.1rem' }}>⬆️</span> at the bottom of Safari
        </div>
      </div>
      <div style={iosStep}>
        <div style={iosNum}>2</div>
        <div>Scroll down and tap <strong>"Add to Home Screen"</strong></div>
      </div>
      <div style={iosStep}>
        <div style={iosNum}>3</div>
        <div>Tap <strong>"Add"</strong> in the top right corner</div>
      </div>
      <button
        style={{ ...btnInstall, marginTop: '1.25rem' }}
        onClick={onDismiss}
      >
        Got it
      </button>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────
const backdrop = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.4)',
  backdropFilter: 'blur(4px)',
  zIndex: 9970,
  animation: 'fadeIn 0.25s ease',
};

const sheet = {
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  maxWidth: 480,
  margin: '0 auto',
  background: '#fff',
  borderRadius: '24px 24px 0 0',
  padding: '1.25rem 1.5rem',
  paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
  zIndex: 9971,
  animation: 'slideUp 0.35s cubic-bezier(0.4,0,0.2,1)',
  boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
};

const handle = {
  width: 36,
  height: 4,
  background: '#E4E4E7',
  borderRadius: 2,
  margin: '0 auto 1.25rem',
};

const header = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.875rem',
  marginBottom: '1.25rem',
};

const appIcon = {
  width: 52,
  height: 52,
  background: 'linear-gradient(135deg, #F97316, #EA580C)',
  borderRadius: 14,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.5rem',
  flexShrink: 0,
  boxShadow: '0 4px 12px rgba(249,115,22,0.3)',
};

const appName = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 800,
  fontSize: '1rem',
  color: '#18181B',
};

const appDesc = {
  fontSize: '0.78rem',
  color: '#71717A',
  marginTop: '0.15rem',
};

const closeBtn = {
  marginLeft: 'auto',
  background: '#F4F4F5',
  border: 'none',
  borderRadius: '50%',
  width: 32,
  height: 32,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '0.8rem',
  color: '#52525B',
  flexShrink: 0,
};

const benefits = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '0.5rem',
  marginBottom: '1.25rem',
};

const benefit = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.625rem 0.75rem',
  background: '#FAFAFA',
  borderRadius: 10,
  border: '1px solid #E4E4E7',
};

const benefitIcon = { fontSize: '1rem', flexShrink: 0 };
const benefitText = { fontSize: '0.75rem', fontWeight: 500, color: '#18181B', lineHeight: 1.3 };

const actions = { display: 'flex', flexDirection: 'column', gap: '0.5rem' };

const btnInstall = {
  width: '100%',
  padding: '0.875rem',
  background: 'linear-gradient(135deg, #F97316, #EA580C)',
  color: '#fff',
  border: 'none',
  borderRadius: 12,
  fontSize: '0.9rem',
  fontWeight: 700,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  cursor: 'pointer',
  boxShadow: '0 4px 16px rgba(249,115,22,0.3)',
  transition: 'transform 0.15s, opacity 0.15s',
};

const btnNotNow = {
  width: '100%',
  padding: '0.75rem',
  background: 'transparent',
  color: '#71717A',
  border: 'none',
  borderRadius: 12,
  fontSize: '0.85rem',
  fontWeight: 500,
  cursor: 'pointer',
};

const iosStep = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.75rem',
  marginBottom: '0.75rem',
  fontSize: '0.875rem',
  color: '#18181B',
  lineHeight: 1.5,
};

const iosNum = {
  width: 24,
  height: 24,
  background: '#F97316',
  color: '#fff',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.75rem',
  fontWeight: 700,
  flexShrink: 0,
  marginTop: '0.1rem',
};
