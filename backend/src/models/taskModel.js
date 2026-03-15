// src/models/taskModel.js
//
// RESPONSABILIDADE: Todas as queries SQL para a tabela de tarefas.
// Note que SEMPRE filtramos por user_id — um usuário nunca
// acessa ou modifica tarefas de outro usuário.

const db = require('../config/db');

const TaskModel = {
  // Lista todas as tarefas do usuário, mais recentes primeiro
  async findAllByUser(userId) {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  // Busca uma tarefa específica (e verifica que pertence ao usuário)
  async findByIdAndUser(taskId, userId) {
    const [rows] = await db.query(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );
    return rows[0];
  },

  // Cria uma nova tarefa para o usuário
  async create({ userId, title, description }) {
    const [result] = await db.query(
      'INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)',
      [userId, title, description]
    );
    return result.insertId;
  },

  // Atualiza título, descrição e status de uma tarefa
  async update({ taskId, userId, title, description, status }) {
    const [result] = await db.query(
      `UPDATE tasks
       SET title = ?, description = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [title, description, status, taskId, userId]
    );
    return result.affectedRows; // 0 = não encontrou, 1 = atualizou
  },

  // Deleta uma tarefa (verificando que pertence ao usuário)
  async delete(taskId, userId) {
    const [result] = await db.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );
    return result.affectedRows;
  }
};

module.exports = TaskModel;
