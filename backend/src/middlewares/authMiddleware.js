// src/middlewares/authMiddleware.js
//
// RESPONSABILIDADE: Proteger rotas privadas verificando o JWT.
// Middleware é uma função que roda ENTRE a requisição chegar
// e o controller processar — pense como um "segurança da portaria".
//
// Fluxo: Request → authMiddleware → Controller → Response

const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  // O token vem no header: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido.' });
  }

  // "Bearer eyJhbGc..." → separamos e pegamos só o token
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Formato de token inválido.' });
  }

  try {
    // jwt.verify lança exceção se o token for inválido ou expirado
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Injetamos o userId no objeto req para os controllers usarem
    req.userId = decoded.userId;

    next(); // tudo certo, passa para o próximo handler (controller)
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

module.exports = authMiddleware;
