export default function StatusBadge({ status }) {
  const map = {
    'Todo':        { cls: 'status-todo',     label: 'Todo' },
    'In Progress': { cls: 'status-progress', label: 'In Progress' },
    'Done':        { cls: 'status-done',     label: 'Done' },
    'Overdue':     { cls: 'status-overdue',  label: 'Overdue' },
  };
  const { cls, label } = map[status] || map['Todo'];
  return (
    <span className={`status-pill ${cls}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
