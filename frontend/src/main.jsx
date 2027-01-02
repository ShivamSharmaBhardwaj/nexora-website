import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './components/ui';
import { AuthProvider } from './lib/auth';
import { setProducts } from './lib/products';
import './index.css';

// After a new upload, a tab left open may ask for files that no longer exist: load the new version once.
window.addEventListener('vite:preloadError', (e) => {
  if (!sessionStorage.getItem('reloaded')) { e.preventDefault(); sessionStorage.setItem('reloaded', '1'); window.location.reload(); }
});

const ready = document.getElementById('products'); if (ready) setProducts(JSON.parse(ready.textContent));
const root = document.getElementById('root');
const app = <BrowserRouter><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></BrowserRouter>;
if (root.dataset.ready) hydrateRoot(root, app); else createRoot(root).render(app);
