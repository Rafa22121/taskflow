# ✦ TaskFlow — Guia Completo do Projeto

Projeto educacional: CRUD completo com autenticação, React + Node.js + MySQL.

---

## 📁 Estrutura de Arquivos

```
taskflow/
│
├── database/
│   └── schema.sql              ← Script SQL para criar as tabelas
│
├── backend/                    ← API REST (Node.js + Express)
│   ├── server.js               ← Ponto de entrada do servidor
│   ├── .env.example            ← Variáveis de ambiente (copie para .env)
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── db.js           ← Conexão com MySQL (pool)
│       ├── models/
│       │   ├── userModel.js    ← Queries SQL de usuários
│       │   └── taskModel.js    ← Queries SQL de tarefas
│       ├── controllers/
│       │   ├── authController.js   ← Lógica de login e cadastro
│       │   └── taskController.js   ← Lógica do CRUD de tarefas
│       ├── middlewares/
│       │   └── authMiddleware.js   ← Verifica JWT em rotas privadas
│       └── routes/
│           ├── authRoutes.js   ← POST /api/auth/login e /register
│           └── taskRoutes.js   ← GET/POST/PUT/DELETE /api/tasks
│
└── frontend/                   ← Interface React (Vite)
    ├── package.json
    └── src/
        ├── main.jsx            ← Ponto de entrada React
        ├── App.jsx             ← Rotas e proteção de páginas
        ├── index.css           ← Reset e estilos globais
        ├── api/
        │   └── api.js          ← Instância Axios com interceptors
        ├── context/
        │   └── AuthContext.jsx ← Estado global de autenticação
        ├── pages/
        │   ├── LoginPage.jsx   ← Tela de login e cadastro
        │   └── DashboardPage.jsx ← Tela principal com tarefas
        └── components/
            ├── Navbar.jsx      ← Barra de navegação
            ├── TaskCard.jsx    ← Card de exibição de tarefa
            └── TaskModal.jsx   ← Modal de criar/editar tarefa
```

---

## 🧠 Conceitos Fundamentais Explicados

### 1. Arquitetura em Camadas (Backend)

O backend segue o padrão **MVC** (Model-View-Controller):

```
Request HTTP
    ↓
  Route          → "Qual URL chamaram? Qual função executar?"
    ↓
Middleware       → "O usuário tem permissão? Token válido?"
    ↓
Controller       → "Qual é a lógica de negócio aqui?"
    ↓
  Model          → "Como busco/salvo no banco de dados?"
    ↓
  MySQL
    ↓
Response HTTP
```

**Por que separar em camadas?**
- Cada arquivo tem uma única responsabilidade
- Se trocar MySQL por PostgreSQL, só mexe nos Models
- Se mudar uma regra de negócio, só mexe no Controller
- Mais fácil de testar cada parte isoladamente

---

### 2. Autenticação com JWT

**Fluxo de login:**
```
1. Usuário envia { email, senha }
2. Backend confere email no banco
3. bcrypt compara senha digitada com hash do banco
4. Se correto → gera Token JWT assinado
5. Frontend guarda o token no localStorage
6. Em toda request futura → envia token no header:
   Authorization: Bearer <token>
7. Backend verifica o token antes de processar a request
```

**Por que JWT?**
- Sem estado (stateless): o servidor não precisa guardar sessões
- O token contém o userId — o server sabe quem é sem consultar o banco
- Expiração configurável: token velho = acesso negado automaticamente

---

### 3. Segurança de Senhas com bcrypt

Nunca salve senhas em texto puro. O bcrypt gera um hash único:

```js
// Cadastro: transforma "123456" em hash
const hash = await bcrypt.hash("123456", 10);
// → "$2b$10$92IXUNpkjO0rOQ5byMi..."

// Login: compara sem precisar decifrar
const match = await bcrypt.compare("123456", hashDoB anco);
// → true ou false
```

O "salt rounds" (10) define quantas vezes o algoritmo roda —
mais rounds = mais seguro, mas mais lento. 10 é o padrão recomendado.

---

### 4. Pool de Conexões MySQL

```js
// ❌ Conexão simples: uma só, pode travar com múltiplos usuários
const conn = mysql.createConnection({...});

// ✅ Pool: gerencia várias conexões simultâneas
const pool = mysql.createPool({ connectionLimit: 10, ... });
```

O pool mantém conexões "prontas para usar". Quando chegam 5 requests
ao mesmo tempo, cada uma pega uma conexão do pool sem esperar a outra terminar.

---

### 5. Context API no React

```jsx
// Problema sem Context: "prop drilling" — passar dados por muitos níveis
<App user={user}>
  <Dashboard user={user}>
    <Navbar user={user}>        // Navbar precisa do user
      <Avatar user={user} />   // mas tem que passar por tudo
    </Navbar>
  </Dashboard>
</App>

// Solução com Context: qualquer componente acessa diretamente
const { user, logout } = useAuth(); // em qualquer lugar da árvore
```

---

### 6. Interceptors do Axios

```js
// Sem interceptor: repetir em cada chamada
api.get('/tasks', { headers: { Authorization: `Bearer ${token}` } });
api.post('/tasks', data, { headers: { Authorization: `Bearer ${token}` } });

// Com interceptor: adicionado automaticamente em todas as requests
api.interceptors.request.use(config => {
  config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});
```

---

### 7. CSS Modules

```css
/* TaskCard.module.css */
.title { color: #f0f0f8; }
```

```jsx
// TaskCard.jsx — importa como objeto
import styles from './TaskCard.module.css';
<h3 className={styles.title}>...</h3>
```

O Vite transforma `.title` em `.TaskCard_title__abc123` — único globalmente.
Você pode usar `.title` em qualquer arquivo sem conflito!

---

### 8. Variáveis de Ambiente (.env)

```
# .env — NUNCA suba para o GitHub
DB_PASSWORD=minhasenha123
JWT_SECRET=chave_super_secreta
```

```js
// Acessa no código
process.env.DB_PASSWORD
process.env.JWT_SECRET
```

`.env` fica no `.gitignore`. O `.env.example` vai para o GitHub como template.
Isso protege credenciais de banco e chaves secretas.

---

## 🚀 Como Rodar o Projeto

### Pré-requisitos
- Node.js 18+
- MySQL 8+

### 1. Banco de dados
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # preencha com seus dados
npm install
npm run dev                 # roda em http://localhost:3001
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                 # roda em http://localhost:5173
```

---

## 🔌 Endpoints da API

| Método | Rota                  | Auth? | Descrição              |
|--------|-----------------------|-------|------------------------|
| POST   | /api/auth/register    | Não   | Cria conta             |
| POST   | /api/auth/login       | Não   | Login (retorna token)  |
| GET    | /api/tasks            | Sim   | Lista suas tarefas     |
| POST   | /api/tasks            | Sim   | Cria tarefa            |
| PUT    | /api/tasks/:id        | Sim   | Atualiza tarefa        |
| DELETE | /api/tasks/:id        | Sim   | Deleta tarefa          |
| GET    | /api/health           | Não   | Verifica se API está ok|

---

## 🎓 Ordem de Leitura Recomendada

Para entender o projeto, leia nesta sequência:

**Backend:**
1. `database/schema.sql` → estrutura dos dados
2. `backend/src/config/db.js` → conexão
3. `backend/src/models/` → queries SQL
4. `backend/src/middlewares/authMiddleware.js` → JWT
5. `backend/src/controllers/` → lógica
6. `backend/src/routes/` → URLs
7. `backend/server.js` → montagem final
 
**Frontend:**
1. `frontend/src/main.jsx` → entrada
2. `frontend/src/App.jsx` → rotas
3. `frontend/src/context/AuthContext.jsx` → estado global
4. `frontend/src/api/api.js` → comunicação com backend
5. `frontend/src/pages/LoginPage.jsx` → tela de login
6. `frontend/src/pages/DashboardPage.jsx` → tela principal
7. `frontend/src/components/` → componentes reutilizáveis


## 2. O que instalar na sua máquina

Você vai precisar de quatro coisas. Vou explicar o que é cada uma e como instalar.

---

### 1. Node.js

**O que é:** um ambiente que permite rodar JavaScript fora do navegador. Sem ele, seu computador não entende arquivos `.js` no terminal, e o backend não funciona.

**O que vem junto:** quando você instala o Node, ele traz automaticamente o **npm** (Node Package Manager) — o gerenciador de pacotes que baixa as bibliotecas como Express, bcrypt, etc.

**Como instalar:** acesse `nodejs.org` e baixe a versão **LTS** (Long Term Support). É a mais estável.

Para confirmar que instalou certo, abra o terminal do VS Code (`Ctrl + '`) e rode:

```bash
node --version   # deve mostrar algo como v20.x.x
npm --version    # deve mostrar algo como 10.x.x
```

--- 

### 2. MySQL

**O que é:** o banco de dados em si. O servidor que fica rodando na sua máquina e armazena os dados.

**Como instalar:** a forma mais fácil é pelo **MySQL Installer**. Acesse `dev.mysql.com/downloads/installer`, baixe o installer e durante a instalação escolha a opção **Developer Default**. Ele vai instalar o servidor MySQL e o MySQL Workbench (interface visual para ver o banco).

Durante a instalação ele vai pedir para você criar uma senha para o usuário `root` — anote essa senha, você vai precisar no arquivo `.env` do projeto.
My_sql_password_4_dev_projects

Para confirmar:

```bash
mysql --version  # deve mostrar algo como mysql  Ver 8.x.x
```

---

### 3. Git (recomendado)

**O que é:** controle de versão. Não é obrigatório para rodar o projeto agora, mas é essencial no dia a dia de qualquer dev — você vai precisar em breve.

**Como instalar:** acesse `git-scm.com` e baixe o instalador para Windows.

```bash
git --version  # deve mostrar git version 2.x.x
```
---

### 4. As dependências do projeto (npm install)

Esse passo não é um download manual — o próprio npm faz o trabalho. Cada pasta que tem um `package.json` precisa ter suas dependências instaladas. Você roda um comando dentro de cada pasta:

```bash
# No terminal, entre na pasta do backend
cd taskflow/backend
npm install
# O npm lê o package.json e baixa todas as bibliotecas
# (express, bcryptjs, jsonwebtoken, mysql2, etc.)
# Elas ficam numa pasta chamada node_modules/

# Depois entre na pasta do frontend
cd ../frontend
npm install
# Baixa react, react-router-dom, axios, vite, etc.
```

A pasta `node_modules` é gerada automaticamente e pode ter centenas de MB. Por isso ela **nunca vai para o GitHub** — o `.gitignore` a exclui. Qualquer pessoa que clonar o projeto roda `npm install` e recria a pasta.

---

### Ordem de configuração para rodar o projeto

Com tudo instalado, a sequência é:

```bash
# 1. Criar o banco de dados
# Abra o MySQL Workbench, conecte, e execute o conteúdo de database/schema.sql

# 2. Configurar as variáveis de ambiente do backend
cd taskflow/backend
cp .env.example .env
# Abra o .env no VS Code e preencha DB_PASSWORD com sua senha do MySQL

# 3. Instalar dependências do backend e rodar
cd taskflow/backend
npm install
npm run dev     # servidor rodando em http://localhost:3001

# 4. Em outro terminal, instalar dependências do frontend e rodar
cd taskflow/frontend
npm install
npm run dev     # interface rodando em http://localhost:5173
```

Abra `http://localhost:5173` no navegador e o projeto estará funcionando.

---

### Extensões úteis no VS Code

Já que você tem o VS Code, algumas extensões vão facilitar muito sua vida:

- **ESLint** — aponta erros de JavaScript em tempo real
- **Prettier** — formata o código automaticamente ao salvar
- **ES7+ React Snippets** — atalhos para criar componentes React rapidamente
- **MySQL** (de Weijan Chen) — permite ver e consultar o banco direto no VS Code
