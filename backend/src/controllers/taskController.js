// src/controllers/taskController.js
//
// RESPONSABILIDADE: Lógica de negócio para o CRUD de tarefas.
// req.userId vem do authMiddleware — é o ID do usuário logado.
//
// Rotas protegidas: todas passam pelo authMiddleware antes.

const TaskModel = require('../models/taskModel');

const TaskController = {
  // GET /api/tasks — Lista todas as tarefas do usuário logado
  async index(req, res) {
    try {
      const tasks = await TaskModel.findAllByUser(req.userId);
      return res.json(tasks);
    } catch (err) {
      console.error('Erro ao listar tarefas:', err);
      return res.status(500).json({ error: 'Erro ao buscar tarefas.' });
    }
  },

  // POST /api/tasks — Cria uma nova tarefa
  async create(req, res) {
    try {
      const { title, description } = req.body;

      if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'O título é obrigatório.' });
      }

      const taskId = await TaskModel.create({
        userId: req.userId,
        title: title.trim(),
        description: description?.trim() || null
      });

      // Busca a tarefa recém-criada para retornar o objeto completo
      const task = await TaskModel.findByIdAndUser(taskId, req.userId);

      return res.status(201).json(task);
    } catch (err) {
      console.error('Erro ao criar tarefa:', err);
      return res.status(500).json({ error: 'Erro ao criar tarefa.' });
    }
  },

  // PUT /api/tasks/:id — Atualiza uma tarefa existente
  async update(req, res) {
    try {
      const taskId = parseInt(req.params.id);
      const { title, description, status } = req.body;

      // Verifica se a tarefa existe E pertence ao usuário logado
      const existing = await TaskModel.findByIdAndUser(taskId, req.userId);
      if (!existing) {
        return res.status(404).json({ error: 'Tarefa não encontrada.' });
      }

      if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'O título é obrigatório.' });
      }

      const validStatuses = ['pending', 'in_progress', 'done'];
      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Status inválido.' });
      }

      await TaskModel.update({
        taskId,
        userId: req.userId,
        title: title.trim(),
        description: description?.trim() || null,
        status: status || existing.status
      });

      // Retorna a tarefa atualizada
      const updated = await TaskModel.findByIdAndUser(taskId, req.userId);
      return res.json(updated);
    } catch (err) {
      console.error('Erro ao atualizar tarefa:', err);
      return res.status(500).json({ error: 'Erro ao atualizar tarefa.' });
    }
  },

  // DELETE /api/tasks/:id — Deleta uma tarefa
  async delete(req, res) {
    try {
      const taskId = parseInt(req.params.id);

      const existing = await TaskModel.findByIdAndUser(taskId, req.userId);
      if (!existing) {
        return res.status(404).json({ error: 'Tarefa não encontrada.' });
      }

      await TaskModel.delete(taskId, req.userId);

      // 204 = sucesso sem conteúdo para retornar
      return res.status(204).send();
    } catch (err) {
      console.error('Erro ao deletar tarefa:', err);
      return res.status(500).json({ error: 'Erro ao deletar tarefa.' });
    }
  }
};

module.exports = TaskController;
