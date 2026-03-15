// src/routes/taskRoutes.js
//
// RESPONSABILIDADE: Mapear URLs de tarefas para controllers.
// Rotas PRIVADAS — todas passam pelo authMiddleware.
//
// O authMiddleware verifica o JWT e injeta req.userId
// antes de qualquer controller ser chamado.

const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const TaskController = require('../controllers/taskController');

// Aplica o middleware em todas as rotas deste arquivo
router.use(authMiddleware);

// GET    /api/tasks       → lista tarefas do usuário
// POST   /api/tasks       → cria nova tarefa
// PUT    /api/tasks/:id   → atualiza tarefa
// DELETE /api/tasks/:id   → deleta tarefa
router.get   ('/',    TaskController.index);
router.post  ('/',    TaskController.create);
router.put   ('/:id', TaskController.update);
router.delete('/:id', TaskController.delete);

module.exports = router;
