import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setStats(res.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of the entire platform</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="stat-value">{stats?.totalUsers ?? '—'}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card pink">
          <div className="stat-value">{stats?.totalStores ?? '—'}</div>
          <div className="stat-label">Total Stores</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{stats?.totalRatings ?? '—'}</div>
          <div className="stat-label">Ratings Submitted</div>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px'}}>
        <div className="card">
          <h3 style={{marginBottom:'16px', fontSize:'1rem', fontWeight:700}}>Quick Actions</h3>
          <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
            <Link to="/admin/users/add" className="btn btn-primary" style={{justifyContent:'center'}}>
              + Add New User
            </Link>
            <Link to="/admin/stores/add" className="btn btn-secondary" style={{justifyContent:'center'}}>
              + Add New Store
            </Link>
          </div>
        </div>
        <div className="card">
          <h3 style={{marginBottom:'16px', fontSize:'1rem', fontWeight:700}}>Navigation</h3>
          <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
            <Link to="/admin/users" className="btn btn-secondary" style={{justifyContent:'center'}}>
              Manage Users
            </Link>
            <Link to="/admin/stores" className="btn btn-secondary" style={{justifyContent:'center'}}>
              Manage Stores
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
