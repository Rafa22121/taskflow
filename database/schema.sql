-- =============================================================
--  TASKFLOW — Schema do Banco de Dados
--  Execute este arquivo no MySQL para criar as tabelas
-- =============================================================

CREATE DATABASE IF NOT EXISTS taskflow_db;
USE taskflow_db;

-- Tabela de usuários
-- Armazena as credenciais de login de cada usuário
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,   -- senha sempre armazenada como hash (bcrypt)
  created_at  DATETIME      DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de tarefas
-- Cada tarefa pertence a um usuário (relação 1:N via user_id)
CREATE TABLE IF NOT EXISTS tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT           NOT NULL,
  title       VARCHAR(200)  NOT NULL,
  description TEXT,
  status      ENUM('pending','in_progress','done') DEFAULT 'pending',
  created_at  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Chave estrangeira: se o usuário for deletado, suas tarefas também são
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Usuário de exemplo para testes (senha: 123456)
INSERT INTO users (name, email, password) VALUES
  ('Dev Teste', 'dev@taskflow.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
