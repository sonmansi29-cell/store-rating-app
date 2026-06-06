import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60) errs.name = 'Name must be 20–60 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password || form.password.length < 8 || form.password.length > 16) errs.password = 'Password must be 8–16 characters';
    else if (!/[A-Z]/.test(form.password)) errs.password = 'Must contain at least one uppercase letter';
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) errs.password = 'Must contain at least one special character';
    if (form.address && form.address.length > 400) errs.address = 'Max 400 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.user, res.data.token);
      navigate('/stores');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({...form, [field]: e.target.value}) });

  return (
    <div className="auth-page">
      <div className="auth-card" style={{maxWidth: '480px'}}>
        <div className="auth-logo">
          <h1>StoreRate</h1>
          <p>Create your free account</p>
        </div>
        <div className="card">
          <h2 style={{marginBottom:'24px', fontSize:'1.1rem', fontWeight:700}}>Create Account</h2>
          {apiError && <div className="alert alert-error">{apiError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name <span style={{color:'var(--text3)'}}>(20–60 chars)</span></label>
              <input className="form-input" type="text" placeholder="Your full name here" {...f('name')} />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com" {...f('email')} />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Password <span style={{color:'var(--text3)'}}>(8–16 chars, 1 uppercase, 1 special)</span></label>
              <input className="form-input" type="password" placeholder="••••••••" {...f('password')} />
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Address <span style={{color:'var(--text3)'}}>(optional)</span></label>
              <textarea className="form-input" rows="2" placeholder="Your address..." {...f('address')} style={{resize:'vertical'}} />
              {errors.address && <p className="form-error">{errors.address}</p>}
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{width:'100%', justifyContent:'center', marginTop:'8px'}}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <hr className="divider" />
          <p className="text-small text-muted" style={{textAlign:'center'}}>
            Already have an account? <Link to="/login" style={{color:'var(--accent)'}}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
