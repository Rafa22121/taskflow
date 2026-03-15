// server.js
//
// PONTO DE ENTRADA do backend.
// Aqui configuramos o Express, registramos middlewares globais
// e conectamos todas as rotas. É o "hub" da aplicação.

require('dotenv').config(); // carrega variáveis do .env ANTES de tudo

const express   = require('express');
const cors      = require('cors');
const authRoutes = require('./src/routes/authRoutes');
const taskRoutes = require('./src/routes/taskRoutes');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares Globais ──────────────────────────────────────────────────────

// CORS: permite que o frontend (outro domínio/porta) acesse esta API
app.use(cors({
  origin: 'http://localhost:5173', // porta padrão do Vite (React)
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Interpreta o body das requisições como JSON
app.use(express.json());

// ─── Rotas ───────────────────────────────────────────────────────────────────

// Todas as rotas de autenticação ficam sob /api/auth
app.use('/api/auth', authRoutes);

// Todas as rotas de tarefas ficam sob /api/tasks
app.use('/api/tasks', taskRoutes);

// Rota de saúde — útil para checar se a API está no ar
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Handler para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

// ─── Inicia o servidor ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
