import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.user, res.data.token);
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'user') navigate('/stores');
      else navigate('/owner/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>StoreRate</h1>
          <p>Rate and discover stores on our platform</p>
        </div>
        <div className="card">
          <h2 style={{marginBottom: '24px', fontSize: '1.1rem', fontWeight: 700}}>Sign In</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{width:'100%', justifyContent:'center', marginTop:'8px'}}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <hr className="divider" />
          <p className="text-small text-muted" style={{textAlign:'center'}}>
            New user? <Link to="/register" style={{color: 'var(--accent)'}}>Create an account</Link>
          </p>
        </div>
        <p className="text-small text-muted" style={{textAlign:'center', marginTop:'16px'}}>
          Default admin: <strong>admin@roxiler.com</strong> / <strong>Admin@1234</strong>
        </p>
      </div>
    </div>
  );
}
