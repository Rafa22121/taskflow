// src/context/AuthContext.jsx
//
// RESPONSABILIDADE: Gerenciar o estado de autenticação globalmente.
// Context API permite compartilhar dados (usuário logado, funções de
// login/logout) entre qualquer componente sem passar props manualmente.
//
// Pense no Context como uma "variável global" do React, porém reativa.

import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/api';

// 1. Cria o contexto (objeto vazio como valor padrão)
const AuthContext = createContext({});

// 2. Provider: componente que "envolve" a aplicação e fornece os dados
export function AuthProvider({ children }) {
  // Inicializa com dados do localStorage (persiste entre recarregamentos)
  const [user, setUser]   = useState(() => {
    const stored = localStorage.getItem('taskflow_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/auth/login', { email, password });

      // Salva token e dados do usuário no localStorage
      localStorage.setItem('taskflow_token', data.token);
      localStorage.setItem('taskflow_user', JSON.stringify(data.user));
      setUser(data.user);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Erro ao fazer login.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post('/auth/register', { name, email, password });

      localStorage.setItem('taskflow_token', data.token);
      localStorage.setItem('taskflow_user', JSON.stringify(data.user));
      setUser(data.user);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Erro ao criar conta.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('taskflow_token');
    localStorage.removeItem('taskflow_user');
    setUser(null);
  }, []);

  // 3. O value é tudo que os componentes filhos podem acessar
  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 4. Hook customizado para usar o contexto de forma limpa
//    Uso: const { user, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
