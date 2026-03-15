// src/components/TaskModal.jsx
//
// RESPONSABILIDADE: Modal para criar ou editar uma tarefa.
// Quando "task" é null → modo criação.
// Quando "task" tem dados → modo edição (pré-preenche os campos).
//
// Padrão de modal: overlay escuro + card centralizado.

import { useState, useEffect } from 'react';
import styles from './TaskModal.module.css';

export default function TaskModal({ task, onSave, onClose }) {
  const isEditing = !!task;

  const [form, setForm] = useState({
    title:       '',
    description: '',
    status:      'pending'
  });

  // Preenche o formulário quando está editando
  useEffect(() => {
    if (task) {
      setForm({
        title:       task.title       || '',
        description: task.description || '',
        status:      task.status      || 'pending'
      });
    }
  }, [task]);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  }

  // Fecha ao clicar no overlay (fora do card)
  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3>{isEditing ? 'Editar tarefa' : 'Nova tarefa'}</h3>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="title">Título *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="O que precisa ser feito?"
              value={form.title}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="description">Descrição</label>
            <textarea
              id="description"
              name="description"
              placeholder="Detalhes opcionais..."
              value={form.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          {/* Status só aparece na edição — nova tarefa começa como "pending" */}
          {isEditing && (
            <div className={styles.field}>
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="pending">Pendente</option>
                <option value="in_progress">Em progresso</option>
                <option value="done">Concluída</option>
              </select>
            </div>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className={styles.saveBtn}>
              {isEditing ? 'Salvar alterações' : 'Criar tarefa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
