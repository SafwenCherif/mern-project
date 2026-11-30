import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// Admin dashboard: the counts from GET /users/stats, shown as cards.
export default function AdminDashboard() {
  const [stats, setStats] = useState(null); // { users, events, workshops, reviews }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await api.get('/users/stats');
        setStats(res.data);
      } catch (err) {
        setError('Unable to load the statistics.');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) return <p>Loading statistics...</p>;
  if (error) return <div className="error-banner">{error}</div>;

  const cards = [
    ['Users', stats.users],
    ['Events', stats.events],
    ['Workshops', stats.workshops],
    ['Reviews', stats.reviews]
  ];

  return (
    <section>
      <div className="page-header">
        <h1>Admin dashboard</h1>
        <Link to="/admin/events/new" className="btn btn-primary">+ New event</Link>
      </div>

      <div className="stats-grid">
        {cards.map(([label, value]) => (
          <div key={label} className="card stat-card">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
          </div>
        ))}
      </div>

      <p><Link to="/admin/users">Manage users and roles</Link></p>
    </section>
  );
}
