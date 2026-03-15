// src/App.jsx
//
// RESPONSABILIDADE: Definir as rotas da aplicação e proteger
// as rotas privadas. É o "mapa" do frontend.
//
// PrivateRoute: componente que redireciona para /login
// se o usuário não estiver autenticado.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage     from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

// Componente guardião: verifica autenticação antes de renderizar
function PrivateRoute({ children }) {
  const { user } = useAuth();
  // Se não há usuário logado, redireciona para login
  return user ? children : <Navigate to="/login" replace />;
}

// Rota pública: se já está logado, vai direto para o dashboard
function PublicRoute({ children }) {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    // BrowserRouter: habilita o sistema de rotas baseado na URL do navegador
    <BrowserRouter>
      {/* AuthProvider: disponibiliza o contexto de autenticação para toda a árvore */}
      <AuthProvider>
        <Routes>
          {/* Rota pública: só acessível sem login */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* Rota privada: exige login */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />

          {/* Qualquer outra URL redireciona para home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
