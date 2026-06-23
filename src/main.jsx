import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './global.css';
import App from './App.jsx';

const root = document.getElementById('root');

// If the route was prerendered, hydrate instead of replacing
// This preserves the static HTML Google already crawled
if (root.hasChildNodes()) {
  hydrateRoot(
    root,
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

// ── Service Worker Registration ─────────────────────────────────────
// Runs after React mounts so it doesn't block the initial paint
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        console.log('[PWA] Service Worker registered, scope:', reg.scope);

        // Check for updates when the page loads
        reg.update().catch(() => {});
      })
      .catch((err) => {
        console.warn('[PWA] Service Worker registration failed:', err);
      });
  });
}
