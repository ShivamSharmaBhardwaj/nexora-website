import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './components/ui';
import { AuthProvider } from './lib/auth';
import './index.css';

// After a new upload, a tab left open may ask for files that no longer exist: load the new version once.
window.addEventListener('vite:preloadError', (e) => {
  if (!sessionStorage.getItem('reloaded')) { e.preventDefault(); sessionStorage.setItem('reloaded', '1'); window.location.reload(); }
});

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></BrowserRouter>,
);
