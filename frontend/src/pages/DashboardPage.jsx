import { useState, useEffect, useCallback } from 'react';
import { Plus, RotateCcw, CheckCircle2, Clock, AlertCircle, ListTodo } from 'lucide-react';
import api from '../api';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

const STATUSES   = ['Todo', 'In Progress', 'Done'];
const SORT_OPTS  = [
  { value: 'created_at', label: 'Date created' },
  { value: 'due_date',   label: 'Due date'     },
];
const LIMIT_OPTS = [1, 5, 10, 15, 25, 50];

export default function DashboardPage() {
  const [tasks,      setTasks]     = useState([]);
  const [assignees,  setAssignees] = useState([]);
  const [pagination, setPag]       = useState({ total: 0, totalPages: 1 });
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState('');

  // Filters
  const [statusFilter,   setStatus]   = useState('');
  const [assigneeFilter, setAssignee] = useState('');
  const [sortBy,         setSortBy]   = useState('created_at');
  const [sortOrder,      setSortOrder]= useState('desc');
  const [page,           setPage]     = useState(1);
  const [limit,          setLimit]    = useState(10);

  // Modal
  const [showForm,   setShowForm]  = useState(false);
  const [editTask,   setEditTask]  = useState(null);

  // Load assignees once
  useEffect(() => {
    api.get('/assignees').then(r => setAssignees(r.data)).catch(() => {});
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = { page, limit, sortBy, sortOrder };
      if (statusFilter)   params.status     = statusFilter;
      if (assigneeFilter) params.assigneeId = assigneeFilter;
      const r = await api.get('/tasks', { params });
      setTasks(r.data.data);
      setPag(r.data.pagination);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, assigneeFilter, sortBy, sortOrder]);

  useEffect(() => { setPage(1); }, [statusFilter, assigneeFilter, sortBy, sortOrder, limit]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Stats (computed from current page; real counts come from pagination)
  const total    = pagination.total;
  const doneCnt  = tasks.filter(t => t.status === 'Done').length;
  const inProg   = tasks.filter(t => t.status === 'In Progress').length;
  const now = new Date(); now.setHours(0,0,0,0);
  const overdue  = tasks.filter(t =>
    t.due_date && t.status !== 'Done' && new Date(t.due_date) < now
  ).length;

  function openCreate() { setEditTask(null); setShowForm(true); }
  function openEdit(t)  { setEditTask(t);    setShowForm(true); }
  function closeForm()  { setShowForm(false); setEditTask(null); }

  function handleSaved() { closeForm(); fetchTasks(); }

  async function handleDelete(id) {
    if (!confirm('Delete this task and all its sub-tasks?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch { alert('Failed to delete task.'); }
  }

  function resetFilters() {
    setStatus(''); setAssignee(''); setSortBy('created_at'); setSortOrder('desc'); setLimit(10);
  }

  return (
    <div className="page-content">
      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff' }}>
            <ListTodo size={20} color="#3b82f6" />
          </div>
          <div>
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{total}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eff6ff' }}>
            <Clock size={20} color="#3b82f6" />
          </div>
          <div>
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{inProg}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>
            <CheckCircle2 size={20} color="#22c55e" />
          </div>
          <div>
            <div className="stat-label">Completed</div>
            <div className="stat-value">{doneCnt}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2' }}>
            <AlertCircle size={20} color="#ef4444" />
          </div>
          <div>
            <div className="stat-label">Overdue</div>
            <div className="stat-value" style={{ color: overdue > 0 ? 'var(--danger)' : undefined }}>
              {overdue}
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={statusFilter} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Assignee</label>
          <select className="form-control" value={assigneeFilter} onChange={e => setAssignee(e.target.value)}>
            <option value="">Anyone</option>
            {assignees.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Sort by</label>
          <select className="form-control" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            {SORT_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Order</label>
          <select className="form-control" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Per page</label>
          <select className="form-control" value={limit} onChange={e => setLimit(Number(e.target.value))}>
            {LIMIT_OPTS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="toolbar-spacer" />
        <button className="btn btn-secondary btn-sm" onClick={resetFilters}>
          <RotateCcw size={13} /> Reset
        </button>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={14} /> New Task
        </button>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : error ? (
        <div className="alert alert-error"><AlertCircle size={15} />{error}</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ListTodo size={24} /></div>
          <h3>No tasks found</h3>
          <p>Create your first task or adjust the filters.</p>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(t => (
            <TaskCard key={t.id} task={t} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.total > 0 && (
        <Pagination
          page={page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={limit}
          onPageChange={setPage}
        />
      )}

      {showForm && (
        <TaskForm task={editTask} onSave={handleSaved} onClose={closeForm} />
      )}
    </div>
  );
}

/* ── Pagination component ────────────────────────────────────────────────── */
function getPageNumbers(current, total) {
  // Always show: first, last, current ±1, and ellipsis gaps
  const pages = new Set([1, total, current, current - 1, current + 1]);
  return [...pages]
    .filter(p => p >= 1 && p <= total)
    .sort((a, b) => a - b);
}

function Pagination({ page, totalPages, total, limit, onPageChange }) {
  const from  = Math.min((page - 1) * limit + 1, total);
  const to    = Math.min(page * limit, total);
  const pages = getPageNumbers(page, totalPages);

  return (
    <div className="pagination-wrap">
      <span className="pag-range">
        {from}–{to} of {total} task{total !== 1 ? 's' : ''}
      </span>

      <div className="pag-controls">
        {/* Prev */}
        <button
          className="pag-btn"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          ‹
        </button>

        {/* Numbered pages with ellipsis */}
        {pages.map((p, i) => {
          const prev = pages[i - 1];
          return (
            <span key={p} style={{ display: 'contents' }}>
              {prev && p - prev > 1 && (
                <span className="pag-ellipsis">…</span>
              )}
              <button
                className={`pag-btn${p === page ? ' pag-btn-active' : ''}`}
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </button>
            </span>
          );
        })}

        {/* Next */}
        <button
          className="pag-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </div>
  );
}
