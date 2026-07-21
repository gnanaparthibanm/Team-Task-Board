import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Calendar, Link2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function fmtDate(d) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const navigate = useNavigate();

  const now = new Date(); now.setHours(0, 0, 0, 0);
  const isOverdue = task.due_date && task.status !== 'Done' && new Date(task.due_date) < now;
  const isDone    = task.status === 'Done';
  const subtaskCount = Number(task.subtask_count || 0);
  const openSubs     = Number(task.open_subtask_count || 0);

  const checkCls = isDone ? 'done' : task.status === 'In Progress' ? 'progress' : '';

  return (
    <div
      className={['task-row', isOverdue ? 'is-overdue' : '', isDone ? 'is-done' : ''].join(' ')}
      onClick={() => navigate(`/tasks/${task.id}`)}
    >
      {/* Status circle */}
      <div className={`task-row-check ${checkCls}`}>
        {isDone && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {/* Body */}
      <div className="task-row-body">
        <div className="task-row-title">{task.title}</div>
        <div className="task-row-meta">
          <StatusBadge status={isOverdue && !isDone ? 'Overdue' : task.status} />

          {task.assignee_name && (
            <span className="assignee-chip">
              <div
                className="avatar avatar-sm"
                style={{ background: task.assignee_color || '#6366f1' }}
              >
                {initials(task.assignee_name)}
              </div>
              {task.assignee_name}
            </span>
          )}

          {task.due_date && (
            <span className={`due-chip ${isOverdue && !isDone ? 'overdue' : ''}`}>
              <Calendar size={11} />
              {fmtDate(task.due_date)}
            </span>
          )}

          {subtaskCount > 0 && (
            <span className="due-chip" title={`${openSubs} open`}>
              <Link2 size={11} />
              {subtaskCount - openSubs}/{subtaskCount} subtasks
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div
        className="task-row-actions"
        onClick={e => e.stopPropagation()}
      >
        <button
          className="btn-icon-only"
          onClick={() => onEdit(task)}
          title="Edit"
        >
          <Pencil size={15} />
        </button>
        <button
          className="btn-icon-only danger"
          onClick={() => onDelete(task.id)}
          title="Delete"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
