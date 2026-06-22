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
