import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, Inbox, Layers, ChevronRight, ChevronLeft } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('standard'); 
  const [notifications, setNotifications] = useState([]);
  const [priorityInbox, setPriorityInbox] = useState({ primary: [], other: [] });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');

  // Fetch standard feed
  useEffect(() => {
    if (view === 'standard') {
      const url = `http://localhost:5000/api/v1/notifications?page=${page}&limit=2${categoryFilter ? `&category=${categoryFilter}` : ''}`;
      fetch(url)
        .then(res => res.json())
        .then(res => {
          setNotifications(res.data);
          setTotalPages(res.pagination.totalPages);
        })
        .catch(err => console.error("Error loading notifications stream:", err));
    }
  }, [view, page, categoryFilter]);

  // Fetch priority inbox
  useEffect(() => {
    if (view === 'priority') {
      fetch('http://localhost:5000/api/v1/notifications/priority-inbox')
        .then(res => res.json())
        .then(res => setPriorityInbox(res.data))
        .catch(err => console.error("Error loading priority layers:", err));
    }
  }, [view]);

  const Card = ({ item }) => (
    <div style={{
      background: '#ffffff', padding: '16px', borderRadius: '12px', marginBottom: '12px',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderLeft: item.priority === 'critical' ? '5px solid #dc2626' : item.priority === 'high' ? '5px solid #ea580c' : '5px solid #cbd5e1'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b' }}>{item.category}</span>
        <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 8px', borderRadius: '20px' }}>{item.priority}</span>
      </div>
      <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#0f172a' }}>{item.title}</h3>
      <p style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '14px' }}>{item.body}</p>
      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(item.createdAt).toLocaleString()}</div>
    </div>
  );

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}><Bell /> Portal Center</h1>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => { setView('standard'); setPage(1); }} style={{ padding: '8px 12px', borderRadius: '8px', border: 'none', background: view === 'standard' ? '#0f172a' : '#e2e8f0', color: view === 'standard' ? '#ffffff' : '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}><Layers size={16}/> Stream</button>
            <button onClick={() => setView('priority')} style={{ padding: '8px 12px', borderRadius: '8px', border: 'none', background: view === 'priority' ? '#0f172a' : '#e2e8f0', color: view === 'priority' ? '#ffffff' : '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}><Inbox size={16}/> Priority Inbox</button>
          </div>
        </header>

        {view === 'standard' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <select onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}>
                <option value="">All Categories</option>
                <option value="placement">Placements</option>
                <option value="event">Campus Events</option>
                <option value="result">Academic Results</option>
              </select>
            </div>

            {notifications.map(item => <Card key={item.id} item={item} />)}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: page === 1 ? 'not-allowed' : 'pointer', background: '#fff' }}><ChevronLeft size={18}/></button>
              <span style={{ fontSize: '14px', color: '#475569' }}>Page {page} of {totalPages}</span>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: page === totalPages ? 'not-allowed' : 'pointer', background: '#fff' }}><ChevronRight size={18}/></button>
            </div>
          </div>
        )}

        {view === 'priority' && (
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '14px', color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '4px' }}><ShieldAlert size={16}/> Primary Core Updates</h2>
              {priorityInbox.primary.length === 0 ? <p style={{ fontSize: '14px', color: '#64748b' }}>No critical updates.</p> : priorityInbox.primary.map(item => <Card key={item.id} item={item} />)}
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '24px 0' }} />
            <div>
              <h2 style={{ fontSize: '14px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px 0' }}>Other Notifications</h2>
              {priorityInbox.other.length === 0 ? <p style={{ fontSize: '14px', color: '#64748b' }}>No secondary updates.</p> : priorityInbox.other.map(item => <Card key={item.id} item={item} />)}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}