// src/main.jsx
//
// PONTO DE ENTRADA do React.
// Monta a aplicação no elemento #root do index.html.
// StrictMode ajuda a detectar problemas durante o desenvolvimento.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
