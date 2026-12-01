import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { aplicarTema } from './tema/tema';

try { aplicarTema(localStorage.getItem('tema')); } catch { /* sin almacenamiento */ }

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
