// src/controllers/authController.js
//
// RESPONSABILIDADE: Lógica de negócio de autenticação.
// O controller recebe os dados da request, aplica as regras,
// chama o Model para acessar o banco, e retorna a response.
//
// Nunca acessa o banco diretamente — usa o Model para isso.

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const AuthController = {
  // POST /api/auth/register
  async register(req, res) {
    try {
      const { name, email, password } = req.body;

      // 1. Validação básica dos campos
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Senha deve ter no mínimo 6 caracteres.' });
      }

      // 2. Verifica se o e-mail já existe
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
      }

      // 3. Faz o hash da senha — NUNCA salve senhas em texto puro!
      //    O "10" é o "salt rounds": quanto maior, mais seguro e mais lento
      const hashedPassword = await bcrypt.hash(password, 10);

      // 4. Salva no banco via Model
      const userId = await UserModel.create({ name, email, hashedPassword });

      // 5. Gera o token JWT para o usuário já entrar logado
      const token = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      return res.status(201).json({
        message: 'Usuário criado com sucesso!',
        token,
        user: { id: userId, name, email }
      });

    } catch (err) {
      console.error('Erro no register:', err);
      return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  },

  // POST /api/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
      }

      // 1. Busca o usuário pelo e-mail
      const user = await UserModel.findByEmail(email);

      // 2. Mensagem genérica para não revelar se o e-mail existe ou não
      if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas.' });
      }

      // 3. Compara a senha digitada com o hash salvo no banco
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Credenciais inválidas.' });
      }

      // 4. Cria o JWT com o ID do usuário dentro (o "payload")
      const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      return res.status(200).json({
        message: 'Login realizado com sucesso!',
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });

    } catch (err) {
      console.error('Erro no login:', err);
      return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
  }
};

module.exports = AuthController;
