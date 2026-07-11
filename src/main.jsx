import './instrument.js';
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

// ── Service Worker ──────────────────────────────────────────────────
// Registration is handled inside PWAContext → useServiceWorker().
// Do NOT register here — dual registration causes the swRegistration
// ref in context to point at a stale instance, breaking push subscriptions.
