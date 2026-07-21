import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, AlertCircle, Users } from 'lucide-react';
import api from '../api';

const COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981',
  '#3b82f6','#ef4444','#14b8a6','#f97316','#84cc16',
];

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function AssigneeModal({ assignee, onSave, onClose }) {
  const isEdit = Boolean(assignee);
  const [name,   setName]  = useState(assignee?.name         || '');
  const [email,  setEmail] = useState(assignee?.email        || '');
  const [color,  setColor] = useState(assignee?.avatar_color || COLORS[0]);
  const [error,  setError] = useState('');
  const [saving, setSaving]= useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim())  { setError('Name is required.');  return; }
    if (!email.trim()) { setError('Email is required.'); return; }

    setError(''); setSaving(true);
    try {
      const payload = { name: name.trim(), email: email.trim(), avatarColor: color };
      const res = isEdit
        ? await api.patch(`/assignees/${assignee.id}`, payload)
        : await api.post('/assignees', payload);
      onSave(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save assignee.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-box" role="dialog" aria-modal="true">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Assignee' : 'Add Assignee'}</span>
          <button className="btn-icon-only" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            {/* Avatar preview */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div
                className="avatar"
                style={{
                  width: 60, height: 60, fontSize: '1.2rem',
                  background: color,
                  boxShadow: `0 4px 16px ${color}55`,
                }}
              >
                {initials(name) || '?'}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="am-name">Full name *</label>
              <input
                id="am-name"
                className="form-control"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Jane Smith"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="am-email">Email address *</label>
              <input
                id="am-email"
                type="email"
                className="form-control"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="jane@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Avatar colour</label>
              <div className="color-swatch-row">
                {COLORS.map(c => (
                  <div
                    key={c}
                    className={`color-swatch${color === c ? ' selected' : ''}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                    title={c}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add assignee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AssigneesPage() {
  const [assignees, setAssignees] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);

  async function load() {
    setLoading(true);
    try {
      const r = await api.get('/assignees');
      setAssignees(r.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() { setEditing(null);  setShowModal(true); }
  function openEdit(a)  { setEditing(a);     setShowModal(true); }
  function closeModal() { setShowModal(false); setEditing(null); }

  function handleSaved(saved) {
    closeModal();
    setAssignees(prev =>
      editing
        ? prev.map(a => a.id === saved.id ? saved : a)
        : [...prev, saved]
    );
  }

  async function handleDelete(id) {
    if (!confirm('Remove this assignee? Tasks assigned to them will become unassigned.')) return;
    try {
      await api.delete(`/assignees/${id}`);
      setAssignees(prev => prev.filter(a => a.id !== id));
    } catch {
      alert('Failed to remove assignee.');
    }
  }

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            Team Members
            <span style={{
              marginLeft: 8,
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              fontSize: '.72rem', fontWeight: 700,
              padding: '2px 8px', borderRadius: 20,
            }}>
              {assignees.length}
            </span>
          </span>
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={14} /> Add Member
          </button>
        </div>

        {/* Info note */}
        <p style={{
          fontSize: '.8rem', color: 'var(--text-muted)',
          marginBottom: 16, lineHeight: 1.5,
        }}>
          Team members can be assigned to tasks. They are managed by workspace admins and do not have login access.
        </p>

        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : assignees.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 0' }}>
            <div className="empty-state-icon"><Users size={24} /></div>
            <h3>No team members yet</h3>
            <p>Add people who can be assigned to tasks.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Email</th>
                  <th>Added</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignees.map(a => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ background: a.avatar_color }}>
                          {initials(a.name)}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '.88rem' }}>{a.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '.85rem' }}>
                      {a.email}
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '.82rem' }}>
                      {new Date(a.created_at).toLocaleDateString(undefined, {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          className="btn-icon-only"
                          onClick={() => openEdit(a)}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="btn-icon-only danger"
                          onClick={() => handleDelete(a.id)}
                          title="Remove"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <AssigneeModal assignee={editing} onSave={handleSaved} onClose={closeModal} />
      )}
    </div>
  );
}
