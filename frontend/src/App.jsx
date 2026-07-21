import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar        from './components/Sidebar';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import DashboardPage  from './pages/DashboardPage';
import TaskDetailPage from './pages/TaskDetailPage';
import AssigneesPage  from './pages/AssigneesPage';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
function GuestRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}

// Layout with sidebar
function AppLayout({ title, children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <header className="topbar">
          <span className="topbar-title">{title}</span>
        </header>
        {children}
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Guest only */}
      <Route path="/login"    element={<GuestRoute><LoginPage    /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

      {/* Authenticated */}
      <Route path="/" element={
        <PrivateRoute>
          <AppLayout title="Dashboard">
            <DashboardPage />
          </AppLayout>
        </PrivateRoute>
      } />
      <Route path="/tasks" element={
        <PrivateRoute>
          <AppLayout title="All Tasks">
            <DashboardPage />
          </AppLayout>
        </PrivateRoute>
      } />
      <Route path="/tasks/:id" element={
        <PrivateRoute>
          <AppLayout title="Task Detail">
            <TaskDetailPage />
          </AppLayout>
        </PrivateRoute>
      } />
      <Route path="/assignees" element={
        <PrivateRoute>
          <AppLayout title="Assignees">
            <AssigneesPage />
          </AppLayout>
        </PrivateRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
