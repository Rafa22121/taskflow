// src/config/db.js
//
// RESPONSABILIDADE: Criar e exportar a conexão com o MySQL.
// Usamos "pool" em vez de uma conexão única porque o pool
// gerencia múltiplas conexões simultâneas automaticamente,
// o que é essencial para uma API que atende vários usuários.

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,  // aguarda uma conexão livre ao invés de lançar erro
  connectionLimit: 10,       // máximo de conexões abertas ao mesmo tempo
  queueLimit: 0              // fila ilimitada de requisições esperando conexão
});

// Testa a conexão assim que o módulo é carregado
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL conectado com sucesso!');
    conn.release(); // devolve a conexão para o pool
  })
  .catch(err => {
    console.error('❌ Erro ao conectar no MySQL:', err.message);
    process.exit(1); // encerra o servidor se não conseguir conectar
  });

module.exports = pool;
