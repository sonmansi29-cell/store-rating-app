import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AddStore() {
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/users', { params: { role: 'store_owner' } }).then(res => setOwners(res.data.users));
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60) errs.name = 'Store name must be 20–60 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (form.address && form.address.length > 400) errs.address = 'Max 400 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setApiError('');
    setLoading(true);
    try {
      await api.post('/admin/stores', { ...form, owner_id: form.owner_id || undefined });
      navigate('/admin/stores');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({...form, [field]: e.target.value}) });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Add New Store</h1>
        <p className="page-subtitle">Register a new store on the platform</p>
      </div>
      <div className="card" style={{maxWidth: 520}}>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Store Name <span style={{color:'var(--text3)'}}>(20–60 chars)</span></label>
            <input className="form-input" type="text" placeholder="Official store name here..." {...f('name')} />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" {...f('email')} />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea className="form-input" rows="2" {...f('address')} style={{resize:'vertical'}} />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Assign Store Owner <span style={{color:'var(--text3)'}}>(optional)</span></label>
            <select className="form-select" {...f('owner_id')}>
              <option value="">— No owner assigned —</option>
              {owners.map(o => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
          </div>
          <div style={{display:'flex', gap:'10px', marginTop:'8px'}}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Store'}
            </button>
            <Link to="/admin/stores" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
