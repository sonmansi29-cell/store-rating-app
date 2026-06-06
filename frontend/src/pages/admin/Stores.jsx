import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const SortIcon = ({ field, sortBy, sortOrder }) => {
  if (sortBy !== field) return <span className="sort-icon" style={{opacity:0.3}}>↕</span>;
  return <span className="sort-icon">{sortOrder === 'ASC' ? '↑' : '↓'}</span>;
};

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      const res = await api.get('/admin/stores', { params });
      setStores(res.data.stores);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStores(); }, [sortBy, sortOrder]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setSortOrder('ASC'); }
  };

  const Stars = ({ val }) => {
    if (!val) return <span className="text-muted">No ratings</span>;
    return <span style={{fontWeight:700, fontFamily:'var(--mono)'}}>⭐ {parseFloat(val).toFixed(1)}</span>;
  };

  return (
    <div>
      <div className="flex-between mb-6">
        <div className="page-header" style={{margin:0}}>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">All registered stores on the platform</p>
        </div>
        <Link to="/admin/stores/add" className="btn btn-primary">+ Add Store</Link>
      </div>

      <div className="card mb-4">
        <form className="filter-bar" onSubmit={e => { e.preventDefault(); fetchStores(); }}>
          <input className="form-input" placeholder="Filter by name..." value={filters.name}
            onChange={e => setFilters({...filters, name: e.target.value})} />
          <input className="form-input" placeholder="Filter by email..." value={filters.email}
            onChange={e => setFilters({...filters, email: e.target.value})} />
          <input className="form-input" placeholder="Filter by address..." value={filters.address}
            onChange={e => setFilters({...filters, address: e.target.value})} />
          <button className="btn btn-primary btn-sm" type="submit">Search</button>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setFilters({name:'',email:'',address:''}); setTimeout(fetchStores, 0); }}>Clear</button>
        </form>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')}>Name <SortIcon field="name" sortBy={sortBy} sortOrder={sortOrder} /></th>
                  <th onClick={() => handleSort('email')}>Email <SortIcon field="email" sortBy={sortBy} sortOrder={sortOrder} /></th>
                  <th onClick={() => handleSort('address')}>Address <SortIcon field="address" sortBy={sortBy} sortOrder={sortOrder} /></th>
                  <th onClick={() => handleSort('avg_rating')}>Rating <SortIcon field="avg_rating" sortBy={sortBy} sortOrder={sortOrder} /></th>
                  <th>Reviews</th>
                </tr>
              </thead>
              <tbody>
                {stores.length === 0 && (
                  <tr><td colSpan="5"><div className="empty-state">No stores found</div></td></tr>
                )}
                {stores.map(s => (
                  <tr key={s.id}>
                    <td style={{fontWeight:600}}>{s.name}</td>
                    <td className="text-muted">{s.email}</td>
                    <td className="text-muted text-small">{s.address || '—'}</td>
                    <td><Stars val={s.avg_rating} /></td>
                    <td className="text-muted">{s.rating_count} review{s.rating_count !== '1' ? 's' : ''}</td>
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
