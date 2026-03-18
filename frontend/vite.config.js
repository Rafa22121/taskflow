// vite.config.js
//
// Configuração do Vite — o bundler que transforma seu código React
// em arquivos que o navegador entende.
//
// O Vite procura este arquivo na raiz do frontend para saber
// como processar e servir a aplicação.

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()], // habilita suporte a JSX e React
  server: {
    port: 5173        // porta do servidor de desenvolvimento
  }
});