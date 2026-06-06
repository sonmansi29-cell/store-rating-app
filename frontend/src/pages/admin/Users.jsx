import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const SortIcon = ({ field, sortBy, sortOrder }) => {
  if (sortBy !== field) return <span className="sort-icon" style={{opacity:0.3}}>↕</span>;
  return <span className="sort-icon">{sortOrder === 'ASC' ? '↑' : '↓'}</span>;
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [sortBy, sortOrder]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setSortOrder('ASC'); }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const showDetail = async (id) => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setSelectedUser(res.data.user);
    } catch (err) { console.error(err); }
  };

  return (
    <div>
      <div className="flex-between mb-6">
        <div className="page-header" style={{margin:0}}>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage all users on the platform</p>
        </div>
        <Link to="/admin/users/add" className="btn btn-primary">+ Add User</Link>
      </div>

      <div className="card mb-4">
        <form className="filter-bar" onSubmit={handleFilter}>
          <input className="form-input" placeholder="Filter by name..." value={filters.name}
            onChange={e => setFilters({...filters, name: e.target.value})} />
          <input className="form-input" placeholder="Filter by email..." value={filters.email}
            onChange={e => setFilters({...filters, email: e.target.value})} />
          <input className="form-input" placeholder="Filter by address..." value={filters.address}
            onChange={e => setFilters({...filters, address: e.target.value})} />
          <select className="form-select" style={{maxWidth:160}} value={filters.role}
            onChange={e => setFilters({...filters, role: e.target.value})}>
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="store_owner">Store Owner</option>
          </select>
          <button className="btn btn-primary btn-sm" type="submit">Search</button>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setFilters({name:'',email:'',address:'',role:''}); setTimeout(fetchUsers, 0); }}>Clear</button>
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
                  <th onClick={() => handleSort('role')}>Role <SortIcon field="role" sortBy={sortBy} sortOrder={sortOrder} /></th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr><td colSpan="5"><div className="empty-state">No users found</div></td></tr>
                )}
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{fontWeight:600}}>{u.name}</td>
                    <td className="text-muted">{u.email}</td>
                    <td className="text-muted text-small">{u.address || '—'}</td>
                    <td><span className={`badge badge-${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => showDetail(u.id)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">User Details</h2>
              <button className="modal-close" onClick={() => setSelectedUser(null)}>✕</button>
            </div>
            <div style={{display:'grid', gap:'12px'}}>
              {[['Name', selectedUser.name], ['Email', selectedUser.email], ['Address', selectedUser.address || '—'], ['Role', selectedUser.role]].map(([k, v]) => (
                <div key={k} style={{display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)'}}>
                  <span className="text-muted text-small">{k}</span>
                  <span style={{fontWeight:600, textAlign:'right'}}>{v}</span>
                </div>
              ))}
              {selectedUser.role === 'store_owner' && (
                <div style={{display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)'}}>
                  <span className="text-muted text-small">Store Rating</span>
                  <span style={{fontWeight:600}}>{selectedUser.avg_rating ? `⭐ ${selectedUser.avg_rating}` : 'No ratings yet'}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
