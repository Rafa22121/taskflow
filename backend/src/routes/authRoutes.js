// src/routes/authRoutes.js
//
// RESPONSABILIDADE: Mapear URLs de autenticação para seus controllers.
// Rotas públicas — não exigem token JWT.

const express = require('express');
const router  = express.Router();
const AuthController = require('../controllers/authController');

// POST /api/auth/register → cria conta
router.post('/register', AuthController.register);

// POST /api/auth/login → retorna token JWT
router.post('/login', AuthController.login);

module.exports = router;
