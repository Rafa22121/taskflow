// src/api/api.js
//
// RESPONSABILIDADE: Configurar uma instância do Axios com
// baseURL e interceptors para todas as chamadas à API.
//
// Por que criar uma instância ao invés de usar o axios diretamente?
// → Centraliza configurações: se a URL mudar, muda só aqui.
// → Interceptors adicionam o token JWT automaticamente em toda request.

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',  // URL base da nossa API
  timeout: 10000,                         // 10 segundos de timeout
  headers: {
    'Content-Type': 'application/json'
  }
});

// ─── Interceptor de Request ───────────────────────────────────────────────────
// Roda ANTES de cada requisição ser enviada.
// Lê o token do localStorage e adiciona no header Authorization.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskflow_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Interceptor de Response ──────────────────────────────────────────────────
// Roda depois de cada resposta chegar.
// Se o servidor retornar 401 (não autorizado), limpa o localStorage
// e redireciona para o login — token expirado ou inválido.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('taskflow_token');
      localStorage.removeItem('taskflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
