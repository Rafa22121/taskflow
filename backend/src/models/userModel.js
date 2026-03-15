// src/models/userModel.js
//
// RESPONSABILIDADE: Conter todas as queries SQL relacionadas a usuários.
// A camada de "Model" isola o banco de dados do resto da aplicação.
// Se trocar MySQL por PostgreSQL, só muda aqui — controllers não mudam.

const db = require('../config/db');

const UserModel = {
  // Busca um usuário pelo e-mail (usado no login)
  async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0]; // retorna o primeiro resultado ou undefined
  },

  // Cria um novo usuário (usado no cadastro)
  async create({ name, email, hashedPassword }) {
    const [result] = await db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );
    return result.insertId; // retorna o ID do usuário criado
  },

  // Busca usuário por ID (usado para validar o token JWT)
  async findById(id) {
    const [rows] = await db.query(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }
};

module.exports = UserModel;
