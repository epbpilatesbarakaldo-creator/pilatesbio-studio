import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { registrarSW } from './pwa';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
registrarSW();   // app instalable y sin conexión (solo en la web del estudio)
