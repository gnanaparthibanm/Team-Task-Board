import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import api from '../api';

/**
 * Create / edit modal for tasks.
 *
 * Props:
 *   task      – existing task object for edit, or null for create
 *   parentId  – UUID of parent task when creating a subtask
 *   onSave    – called with saved task object
 *   onClose   – dismiss modal
 */
export default function TaskForm({ task, parentId, onSave, onClose }) {
  const isEdit = Boolean(task);

  // ── Field state — always initialised from task when editing ────────────────
  const [title,      setTitle]      = useState(task?.title       ?? '');
  const [desc,       setDesc]       = useState(task?.description ?? '');
  const [status,     setStatus]     = useState(task?.status      ?? 'Todo');
  const [assigneeId, setAssigneeId] = useState(task?.assignee_id ?? '');
  const [dueDate,    setDueDate]    = useState(
    task?.due_date ? task.due_date.slice(0, 10) : ''
  );

  const [assignees, setAssignees] = useState([]);
  const [error,     setError]     = useState('');
  const [saving,    setSaving]    = useState(false);

  // Load workspace assignees
  useEffect(() => {
    api.get('/assignees').then(r => setAssignees(r.data)).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    setError('');
    setSaving(true);

    const payload = {
      title:      title.trim(),
      description: desc.trim() || null,
      status,
      assigneeId:  assigneeId || null,   // UUID string — no Number() conversion!
      dueDate:     dueDate    || null,
    };
    if (!isEdit && parentId) payload.parentId = parentId;

    try {
      const res = isEdit
        ? await api.patch(`/tasks/${task.id}`, payload)
        : await api.post('/tasks', payload);
      onSave(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        'Failed to save task.'
      );
    } finally {
      setSaving(false);
    }
  }

  const modalTitle = isEdit ? 'Edit Task' : parentId ? 'New Sub-task' : 'New Task';

  return (
    <div
      className="modal-backdrop"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="tf-title">
        <div className="modal-header">
          <span className="modal-title" id="tf-title">{modalTitle}</span>
          <button className="btn-icon-only" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="tf-title-inp">Title *</label>
              <input
                id="tf-title-inp"
                className="form-control"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Task title…"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tf-desc">Description</label>
              <textarea
                id="tf-desc"
                className="form-control form-control-textarea"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Optional details…"
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tf-status">Status</label>
                <select
                  id="tf-status"
                  className="form-control"
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tf-due">Due date</label>
                <input
                  id="tf-due"
                  type="date"
                  className="form-control"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tf-assignee">Assignee</label>
              <select
                id="tf-assignee"
                className="form-control"
                value={assigneeId}
                onChange={e => setAssigneeId(e.target.value)}
              >
                <option value="">— Unassigned —</option>
                {assignees.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
