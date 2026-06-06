import { useEffect, useState } from 'react';
import api from '../../api/axios';

const StarPicker = ({ value, onChange }) => (
  <div className="star-rating">
    {[1,2,3,4,5].map(n => (
      <button key={n} type="button" onClick={() => onChange(n)}
        style={{background:'none', border:'none', cursor:'pointer', fontSize:'1.4rem', color: n <= value ? '#ffa502' : 'var(--text3)', transition:'color 0.15s'}}>
        ★
      </button>
    ))}
  </div>
);

const StarDisplay = ({ value }) => {
  if (!value) return <span className="text-muted text-small">No ratings yet</span>;
  return (
    <span style={{display:'flex', alignItems:'center', gap:'4px'}}>
      {[1,2,3,4,5].map(n => (
        <span key={n} style={{color: n <= Math.round(value) ? '#ffa502' : 'var(--text3)', fontSize:'0.9rem'}}>★</span>
      ))}
      <span style={{fontFamily:'var(--mono)', fontWeight:700, marginLeft:'4px', fontSize:'0.85rem'}}>{parseFloat(value).toFixed(1)}</span>
    </span>
  );
};

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [message, setMessage] = useState({});

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
      const r = {};
      res.data.stores.forEach(s => { if (s.user_rating) r[s.id] = s.user_rating; });
      setRating(r);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStores(); }, [sortBy, sortOrder]);

  const handleSubmitRating = async (storeId) => {
    if (!rating[storeId]) return;
    setSubmitting(s => ({...s, [storeId]: true}));
    try {
      await api.post(`/stores/${storeId}/rating`, { rating: rating[storeId] });
      setMessage(m => ({...m, [storeId]: 'Rating saved!'}));
      setTimeout(() => setMessage(m => ({...m, [storeId]: ''})), 2000);
      fetchStores();
    } catch (err) {
      setMessage(m => ({...m, [storeId]: 'Failed to save'}));
    } finally {
      setSubmitting(s => ({...s, [storeId]: false}));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Browse Stores</h1>
        <p className="page-subtitle">Find and rate stores on the platform</p>
      </div>

      <div className="card mb-4">
        <form className="filter-bar" onSubmit={e => { e.preventDefault(); fetchStores(); }}>
          <input className="form-input" placeholder="Search by name..." value={filters.name}
            onChange={e => setFilters({...filters, name: e.target.value})} />
          <input className="form-input" placeholder="Search by address..." value={filters.address}
            onChange={e => setFilters({...filters, address: e.target.value})} />
          <select className="form-select" style={{maxWidth:180}} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="name">Sort by Name</option>
            <option value="address">Sort by Address</option>
            <option value="avg_rating">Sort by Rating</option>
          </select>
          <button className="btn btn-icon" type="button" title="Toggle order" onClick={() => setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC')}>
            {sortOrder === 'ASC' ? '↑' : '↓'}
          </button>
          <button className="btn btn-primary btn-sm" type="submit">Search</button>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setFilters({name:'',address:''}); setTimeout(fetchStores, 0); }}>Clear</button>
        </form>
      </div>

      {loading ? <div className="loading">Loading stores...</div> : (
        <>
          {stores.length === 0 ? (
            <div className="empty-state"><p>No stores found.</p></div>
          ) : (
            <div className="store-grid">
              {stores.map(store => (
                <div key={store.id} className="store-card">
                  <div className="store-name">{store.name}</div>
                  <div className="store-address">📍 {store.address || 'Address not provided'}</div>
                  <div className="store-meta">
                    <div>
                      <div style={{fontSize:'0.7rem', color:'var(--text3)', marginBottom:'4px'}}>Overall Rating</div>
                      <StarDisplay value={store.avg_rating} />
                      <div className="rating-count">{store.rating_count} review{store.rating_count !== '1' ? 's' : ''}</div>
                    </div>
                    {store.user_rating && (
                      <div style={{textAlign:'right'}}>
                        <div style={{fontSize:'0.7rem', color:'var(--text3)', marginBottom:'4px'}}>Your Rating</div>
                        <div style={{fontFamily:'var(--mono)', fontWeight:700, color:'var(--accent3)'}}>⭐ {store.user_rating}</div>
                      </div>
                    )}
                  </div>
                  <hr className="divider" style={{margin:'12px 0'}} />
                  <div>
                    <div style={{fontSize:'0.75rem', color:'var(--text2)', marginBottom:'8px', fontWeight:600}}>
                      {store.user_rating ? 'Update your rating:' : 'Rate this store:'}
                    </div>
                    <StarPicker value={rating[store.id] || 0} onChange={val => setRating(r => ({...r, [store.id]: val}))} />
                    <div style={{display:'flex', alignItems:'center', gap:'10px', marginTop:'10px'}}>
                      <button className="btn btn-primary btn-sm" onClick={() => handleSubmitRating(store.id)}
                        disabled={!rating[store.id] || submitting[store.id]}>
                        {submitting[store.id] ? '...' : store.user_rating ? 'Update' : 'Submit'}
                      </button>
                      {message[store.id] && (
                        <span style={{fontSize:'0.75rem', color:'var(--success)'}}>{message[store.id]}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
