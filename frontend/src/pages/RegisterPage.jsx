import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Building2, Eye, EyeOff, ClipboardList, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [workspaceName, setWsName]   = useState('');
  const [name,          setName]     = useState('');
  const [email,         setEmail]    = useState('');
  const [password,      setPassword] = useState('');
  const [showPw,        setShowPw]   = useState(false);
  const [error,         setError]    = useState('');
  const [loading,       setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(workspaceName, name, email, password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        'Registration failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-visual-icon">
            <ClipboardList size={36} color="#fff" />
          </div>
          <h1>Get started</h1>
          <p>Create your workspace and start managing tasks with your team in minutes.</p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-box">
          <h2>Create account</h2>
          <p className="auth-sub">Set up your workspace today</p>

          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-error">
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="r-ws">Workspace name</label>
              <div className="input-wrap">
                <Building2 size={15} className="input-icon" />
                <input
                  id="r-ws"
                  className="form-control has-icon-l"
                  value={workspaceName}
                  onChange={e => setWsName(e.target.value)}
                  placeholder="Acme Corp"
                  autoFocus required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-name">Your name</label>
              <div className="input-wrap">
                <User size={15} className="input-icon" />
                <input
                  id="r-name"
                  className="form-control has-icon-l"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Jane Smith"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-email">Email address</label>
              <div className="input-wrap">
                <Mail size={15} className="input-icon" />
                <input
                  id="r-email"
                  type="email"
                  className="form-control has-icon-l"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="r-pw">Password</label>
              <div className="input-wrap">
                <Lock size={15} className="input-icon" />
                <input
                  id="r-pw"
                  type={showPw ? 'text' : 'password'}
                  className="form-control has-icon-l has-icon-r"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required minLength={6}
                />
                <span className="input-icon-right" onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 4 }}
            >
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <div className="auth-link-row">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
