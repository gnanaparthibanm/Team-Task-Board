import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, Calendar, User, Flag, GitBranch } from 'lucide-react';
import api from '../api';
import StatusBadge from '../components/StatusBadge';
import TaskCard   from '../components/TaskCard';
import TaskForm   from '../components/TaskForm';

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function TaskDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const [task,     setTask]    = useState(null);
  const [loading,  setLoading] = useState(true);
  const [error,    setError]   = useState('');

  const [showEdit,    setShowEdit]    = useState(false);
  const [showSubForm, setShowSubForm] = useState(false);
  const [editSub,     setEditSub]     = useState(null);

  const fetchTask = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await api.get(`/tasks/${id}`);
      setTask(r.data);
    } catch (err) {
      setError(err.response?.status === 404 ? 'Task not found.' : 'Failed to load task.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchTask(); }, [fetchTask]);

  const now = new Date(); now.setHours(0, 0, 0, 0);
  const isOverdue = task?.due_date && task.status !== 'Done' && new Date(task.due_date) < now;

  async function deleteTask() {
    if (!confirm('Delete this task and all sub-tasks?')) return;
    await api.delete(`/tasks/${id}`);
    navigate('/tasks');
  }
  async function deleteSub(subId) {
    if (!confirm('Delete this sub-task?')) return;
    await api.delete(`/tasks/${subId}`);
    setTask(t => ({ ...t, subtasks: t.subtasks.filter(s => s.id !== subId) }));
  }

  function handleSaved() {
    setShowEdit(false); setShowSubForm(false); setEditSub(null);
    fetchTask();
  }

  if (loading) return (
    <div className="page-content spinner-wrap"><div className="spinner" /></div>
  );
  if (error) return (
    <div className="page-content">
      <div className="alert alert-error">{error}</div>
    </div>
  );
  if (!task) return null;

  return (
    <div className="page-content">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={15} /> Back
      </button>

      <div className="task-detail-grid">
        {/* Left — main content */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {isOverdue && (
                  <span style={{
                    width: 8, height: 8, background: 'var(--danger)',
                    borderRadius: '50%', flexShrink: 0
                  }} title="Overdue" />
                )}
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{task.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
                  <Pencil size={13} /> Edit
                </button>
                <button className="btn btn-danger btn-sm" onClick={deleteTask}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>

            {task.description ? (
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {task.description}
              </p>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '.85rem' }}>
                No description provided.
              </p>
            )}
          </div>

          {/* Subtasks */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                Sub-tasks
                <span style={{ color: 'var(--text-muted)', fontSize: '.8rem', fontWeight: 400, marginLeft: 6 }}>
                  ({task.subtasks?.length || 0})
                </span>
              </span>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => { setEditSub(null); setShowSubForm(true); }}
              >
                <Plus size={13} /> Add sub-task
              </button>
            </div>

            {!task.subtasks?.length ? (
              <div className="empty-state" style={{ padding: '28px 0' }}>
                <div className="empty-state-icon"><GitBranch size={20} /></div>
                <p>No sub-tasks yet.</p>
              </div>
            ) : (
              <div className="task-list">
                {task.subtasks.map(sub => (
                  <TaskCard
                    key={sub.id}
                    task={sub}
                    onEdit={s => { setEditSub(s); setShowSubForm(true); }}
                    onDelete={deleteSub}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — meta */}
        <div className="card task-detail-meta-card">
          <div className="card-title" style={{ marginBottom: 16 }}>Details</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <MetaRow icon={<Flag size={14} />} label="Status">
              <StatusBadge status={isOverdue && task.status !== 'Done' ? 'Overdue' : task.status} />
            </MetaRow>

            <MetaRow icon={<User size={14} />} label="Assignee">
              {task.assignee_name ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div
                    className="avatar avatar-sm"
                    style={{ background: task.assignee_color || '#6366f1' }}
                  >
                    {initials(task.assignee_name)}
                  </div>
                  <span style={{ fontSize: '.85rem' }}>{task.assignee_name}</span>
                </span>
              ) : (
                <span style={{ fontSize: '.85rem', color: 'var(--text-muted)' }}>Unassigned</span>
              )}
            </MetaRow>

            <MetaRow icon={<Calendar size={14} />} label="Due date">
              <span style={{
                fontSize: '.85rem',
                color: isOverdue ? 'var(--danger)' : 'var(--text-secondary)',
                fontWeight: isOverdue ? 600 : 400,
              }}>
                {fmtDate(task.due_date)}
              </span>
            </MetaRow>

            <MetaRow icon={<Calendar size={14} />} label="Created">
              <span style={{ fontSize: '.85rem', color: 'var(--text-secondary)' }}>
                {fmtDate(task.created_at)}
              </span>
            </MetaRow>

            {task.parent_id && (
              <MetaRow icon={<GitBranch size={14} />} label="Parent task">
                <Link
                  to={`/tasks/${task.parent_id}`}
                  style={{ fontSize: '.85rem', color: 'var(--primary)', fontWeight: 500 }}
                >
                  View parent
                </Link>
              </MetaRow>
            )}
          </div>
        </div>
      </div>

      {showEdit && (
        <TaskForm task={task} onSave={handleSaved} onClose={() => setShowEdit(false)} />
      )}
      {showSubForm && (
        <TaskForm
          task={editSub}
          parentId={editSub ? undefined : task.id}
          onSave={handleSaved}
          onClose={() => { setShowSubForm(false); setEditSub(null); }}
        />
      )}
    </div>
  );
}

function MetaRow({ icon, label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{
        fontSize: '.7rem', fontWeight: 600, textTransform: 'uppercase',
        letterSpacing: '.06em', color: 'var(--text-muted)',
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        {icon}{label}
      </span>
      <div style={{ paddingLeft: 19 }}>{children}</div>
    </div>
  );
}
