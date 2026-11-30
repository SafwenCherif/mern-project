import { useEffect, useState } from 'react';
import api from '../services/api';

// Profile page: calls GET /auth/me, which is protected by the JWT on every request.
// It proves the request interceptor (sends the token) and response interceptor (401 -> /login).
export default function Profile() {
  const [data, setData] = useState(null); // { user, memberCard }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // The fetch is an inner async function, called straight away.
    async function fetchProfile() {
      try {
        const res = await api.get('/auth/me');
        setData(res.data);
      } catch (err) {
        setError('Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []); // [] = run once when the page opens

  if (loading) return <p>Loading profile...</p>;
  if (error) return <div className="error-banner">Error: {error}</div>;

  const { user, memberCard } = data;
  return (
    <section className="card">
      <h1>Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> <span className="badge">{user.role}</span></p>
      {memberCard && <p><strong>Member card:</strong> {memberCard.cardNumber}</p>}
    </section>
  );
}
