// src/pages/DashboardPage.jsx
//
// RESPONSABILIDADE: Tela principal após login.
// Gerencia o estado das tarefas e orquestra os componentes.
// Toda a lógica de chamadas à API fica aqui — componentes filhos
// recebem dados e funções via props.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import Navbar    from '../components/Navbar';
import TaskCard  from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import styles from './DashboardPage.module.css';

const STATUS_LABELS = {
  all:         'Todas',
  pending:     'Pendente',
  in_progress: 'Em progresso',
  done:        'Concluída'
};

export default function DashboardPage() {
  const { user } = useAuth();

  // ─── Estado da página ─────────────────────────────────────────────────────
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [filter, setFilter]       = useState('all');       // filtro por status
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);    // null = nova tarefa

  // ─── Busca tarefas da API ─────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/tasks');
      setTasks(data);
      setError(null);
    } catch (err) {
      setError('Não foi possível carregar as tarefas.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carrega as tarefas quando o componente monta
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ─── Handlers do CRUD ─────────────────────────────────────────────────────
  async function handleSave({ title, description, status }) {
    try {
      if (editingTask) {
        // Atualiza tarefa existente
        const { data } = await api.put(`/tasks/${editingTask.id}`, {
          title, description, status
        });
        setTasks(prev => prev.map(t => t.id === data.id ? data : t));
      } else {
        // Cria nova tarefa
        const { data } = await api.post('/tasks', { title, description });
        setTasks(prev => [data, ...prev]); // adiciona no início da lista
      }
      closeModal();
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao salvar tarefa.');
    }
  }

  async function handleDelete(taskId) {
    if (!confirm('Deletar esta tarefa?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch {
      alert('Erro ao deletar tarefa.');
    }
  }

  function openNewTask() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEditTask(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingTask(null);
  }

  // ─── Filtragem local ──────────────────────────────────────────────────────
  const filteredTasks = filter === 'all'
    ? tasks
    : tasks.filter(t => t.status === filter);

  // ─── Estatísticas ─────────────────────────────────────────────────────────
  const stats = {
    total:       tasks.length,
    pending:     tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done:        tasks.filter(t => t.status === 'done').length
  };

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.main}>
        {/* Cabeçalho */}
        <div className={styles.header}>
          <div>
            <h2 className={styles.welcome}>
              Olá, {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className={styles.summary}>
              {stats.total === 0
                ? 'Nenhuma tarefa ainda. Crie a primeira!'
                : `${stats.done} de ${stats.total} tarefas concluídas`}
            </p>
          </div>
          <button className={styles.newBtn} onClick={openNewTask}>
            + Nova tarefa
          </button>
        </div>

        {/* Cards de estatísticas */}
        <div className={styles.stats}>
          {['pending','in_progress','done'].map(s => (
            <div
              key={s}
              className={`${styles.statCard} ${styles[s]}`}
              onClick={() => setFilter(filter === s ? 'all' : s)}
            >
              <span className={styles.statNum}>{stats[s]}</span>
              <span className={styles.statLabel}>{STATUS_LABELS[s]}</span>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div className={styles.filters}>
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <button
              key={key}
              className={`${styles.filterBtn} ${filter === key ? styles.active : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
              {key !== 'all' && <span className={styles.badge}>{stats[key] || 0}</span>}
            </button>
          ))}
        </div>

        {/* Lista de tarefas */}
        {loading ? (
          <div className={styles.loading}>Carregando tarefas...</div>
        ) : error ? (
          <div className={styles.error}>{error}</div>
        ) : filteredTasks.length === 0 ? (
          <div className={styles.empty}>
            {filter === 'all' ? 'Nenhuma tarefa ainda.' : `Nenhuma tarefa ${STATUS_LABELS[filter].toLowerCase()}.`}
          </div>
        ) : (
          <div className={styles.taskGrid}>
            {filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={openEditTask}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal de criação/edição */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
