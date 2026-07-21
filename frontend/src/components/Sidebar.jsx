import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, Users, LogOut, ClipboardList,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks',     icon: CheckSquare,     label: 'All Tasks'  },
  { to: '/assignees', icon: Users,           label: 'Assignees'  },
];

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <ClipboardList size={18} />
        </div>
        <div>
          <div className="sidebar-logo-text">TaskBoard</div>
          <div className="sidebar-logo-sub">Project Manager</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-title">Navigation</div>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              'sidebar-item' + (isActive ? ' active' : '')
            }
          >
            <Icon size={17} className="sidebar-icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={handleLogout} title="Sign out">
          <div
            className="avatar"
            style={{ background: '#4f46e5' }}
          >
            {initials(user?.name)}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-ws">{user?.workspaceName || 'Workspace'}</div>
          </div>
          <LogOut size={15} style={{ color: '#7c88d4', flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  );
}
