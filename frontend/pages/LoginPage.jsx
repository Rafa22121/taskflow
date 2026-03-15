// src/pages/LoginPage.jsx
//
// RESPONSABILIDADE: Interface de login e cadastro.
// Alterna entre os modos "Entrar" e "Criar conta" com estado local.

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { login, register, loading, error } = useAuth();
  const navigate = useNavigate();

  // Controla qual formulário mostrar
  const [mode, setMode]       = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [localError, setLocalError] = useState('');

  function handleChange(e) {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');

    let result;
    if (mode === 'login') {
      result = await login(formData.email, formData.password);
    } else {
      if (!formData.name.trim()) {
        setLocalError('Nome é obrigatório.');
        return;
      }
      result = await register(formData.name, formData.email, formData.password);
    }

    if (result.success) {
      navigate('/'); // redireciona para o dashboard após autenticação
    } else {
      setLocalError(result.error);
    }
  }

  const displayError = localError || error;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {/* Logo / Identidade */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>✦</span>
          <h1 className={styles.logoText}>TaskFlow</h1>
        </div>

        <p className={styles.subtitle}>
          {mode === 'login' ? 'Entre na sua conta' : 'Crie sua conta gratuita'}
        </p>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'register' && (
            <div className={styles.field}>
              <label htmlFor="name">Nome</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Seu nome completo"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••"
              value={formData.password}
              onChange={handleChange}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </div>

          {displayError && (
            <div className={styles.error}>{displayError}</div>
          )}

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? 'Carregando...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        {/* Alternar entre login e cadastro */}
        <p className={styles.toggle}>
          {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}{' '}
          <button
            className={styles.toggleBtn}
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setLocalError('');
            }}
          >
            {mode === 'login' ? 'Criar conta' : 'Entrar'}
          </button>
        </p>
      </div>
    </div>
  );
}
