import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Building2, Eye, EyeOff, ClipboardList, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [email,         setEmail]         = useState('');
  const [password,      setPassword]      = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [showPw,        setShowPw]        = useState(false);
  const [error,         setError]         = useState('');
  const [loading,       setLoading]       = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, workspaceName || null);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      {/* Left visual */}
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-visual-icon">
            <ClipboardList size={36} color="#fff" />
          </div>
          <h1>TaskBoard</h1>
          <p>Manage tasks, track progress, and collaborate with your team — all in one place.</p>
        </div>
      </div>

      {/* Right form */}
      <div className="auth-form-panel">
        <div className="auth-form-box">
          <h2>Welcome back</h2>
          <p className="auth-sub">Sign in to your workspace</p>

          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <div className="input-wrap">
                <Mail size={15} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="form-control has-icon-l"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-pw">Password</label>
              <div className="input-wrap">
                <Lock size={15} className="input-icon" />
                <input
                  id="login-pw"
                  type={showPw ? 'text' : 'password'}
                  className="form-control has-icon-l has-icon-r"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <span className="input-icon-right" onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-ws">
                Workspace name
                <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>
                  (optional)
                </span>
              </label>
              <div className="input-wrap">
                <Building2 size={15} className="input-icon" />
                <input
                  id="login-ws"
                  type="text"
                  className="form-control has-icon-l"
                  value={workspaceName}
                  onChange={e => setWorkspaceName(e.target.value)}
                  placeholder="Acme Corp"
                />
              </div>
              <span className="form-hint">Only required if your email exists in multiple workspaces.</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 4 }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-link-row">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create one</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
