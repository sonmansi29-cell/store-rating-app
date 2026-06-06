import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  useEffect(() => {
    api.get('/owner/dashboard')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  const { store, raters } = data || {};

  const sorted = [...(raters || [])].sort((a, b) => {
    let va = a[sortField], vb = b[sortField];
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va < vb) return sortOrder === 'ASC' ? -1 : 1;
    if (va > vb) return sortOrder === 'ASC' ? 1 : -1;
    return 0;
  });

  const handleSort = (field) => {
    if (sortField === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortField(field); setSortOrder('ASC'); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span style={{opacity:0.3}}>↕</span>;
    return <span>{sortOrder === 'ASC' ? '↑' : '↓'}</span>;
  };

  const StarBar = ({ rating }) => (
    <div style={{display:'flex', gap:'2px', alignItems:'center'}}>
      {[1,2,3,4,5].map(n => (
        <span key={n} style={{color: n <= rating ? '#ffa502' : 'var(--text3)', fontSize:'0.9rem'}}>★</span>
      ))}
      <span style={{marginLeft:'6px', fontFamily:'var(--mono)', fontWeight:700}}>{rating}</span>
    </div>
  );

  if (!store) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">My Store</h1>
        </div>
        <div className="card">
          <div className="empty-state">
            <p>No store assigned to your account yet. Contact an administrator.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Store Dashboard</h1>
        <p className="page-subtitle">View ratings and feedback for your store</p>
      </div>

      <div className="stat-grid" style={{marginBottom:'24px'}}>
        <div className="stat-card blue">
          <div className="stat-value">{store.avg_rating ? parseFloat(store.avg_rating).toFixed(1) : '—'}</div>
          <div className="stat-label">Average Rating</div>
        </div>
        <div className="stat-card pink">
          <div className="stat-value">{store.rating_count}</div>
          <div className="stat-label">Total Reviews</div>
        </div>
      </div>

      <div className="card mb-4">
        <h3 style={{marginBottom:'16px', fontSize:'1rem', fontWeight:700}}>Store Info</h3>
        <div style={{display:'grid', gap:'10px'}}>
          {[['Name', store.name], ['Email', store.email], ['Address', store.address || '—']].map(([k, v]) => (
            <div key={k} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)'}}>
              <span className="text-muted text-small">{k}</span>
              <span style={{fontWeight:600}}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 style={{marginBottom:'16px', fontSize:'1rem', fontWeight:700}}>Users Who Rated Your Store</h3>
        {sorted.length === 0 ? (
          <div className="empty-state"><p>No ratings yet.</p></div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')} style={{cursor:'pointer'}}>Name <SortIcon field="name" /></th>
                  <th onClick={() => handleSort('email')} style={{cursor:'pointer'}}>Email <SortIcon field="email" /></th>
                  <th onClick={() => handleSort('rating')} style={{cursor:'pointer'}}>Rating <SortIcon field="rating" /></th>
                  <th onClick={() => handleSort('updated_at')} style={{cursor:'pointer'}}>Date <SortIcon field="updated_at" /></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(r => (
                  <tr key={r.id}>
                    <td style={{fontWeight:600}}>{r.name}</td>
                    <td className="text-muted">{r.email}</td>
                    <td><StarBar rating={r.rating} /></td>
                    <td className="text-muted text-small">{new Date(r.updated_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
