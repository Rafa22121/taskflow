// src/components/TaskCard.jsx
//
// RESPONSABILIDADE: Renderizar visualmente uma tarefa.
// Componente "burro" (dumb component) — só recebe dados e dispara
// eventos para o pai via callbacks (onEdit, onDelete).
// Não faz chamadas à API, não tem lógica de negócio.

import styles from './TaskCard.module.css';

const STATUS_CONFIG = {
  pending:     { label: 'Pendente',     color: '#f59e0b' },
  in_progress: { label: 'Em progresso', color: '#3b82f6' },
  done:        { label: 'Concluída',    color: '#10b981' }
};

export default function TaskCard({ task, onEdit, onDelete }) {
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;

  // Formata a data de criação
  const createdAt = new Date(task.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short'
  });

  return (
    <div className={styles.card} style={{ '--status-color': status.color }}>
      {/* Barra de status no topo */}
      <div className={styles.statusBar} />

      <div className={styles.body}>
        <div className={styles.statusBadge} style={{ color: status.color, background: `${status.color}18` }}>
          {status.label}
        </div>

        <h3 className={styles.title}>{task.title}</h3>

        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}

        <div className={styles.footer}>
          <span className={styles.date}>{createdAt}</span>

          <div className={styles.actions}>
            <button
              className={styles.editBtn}
              onClick={() => onEdit(task)}
              title="Editar"
            >
              ✎
            </button>
            <button
              className={styles.deleteBtn}
              onClick={() => onDelete(task.id)}
              title="Deletar"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
