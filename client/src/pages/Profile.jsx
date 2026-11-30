import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  // registeredEvents is populated by the server with title, date and location.
  const registeredEvents = user.registeredEvents;

  return (
    <section className="card">
      <h1>Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> <span className="badge">{user.role}</span></p>

      <h2 className="detail-heading">Member card</h2>
      {memberCard ? (
        <>
          <p><strong>Card number:</strong> {memberCard.cardNumber}</p>
          <p><strong>Member since:</strong> {new Date(memberCard.joinDate).toLocaleDateString()}</p>
        </>
      ) : (
        <p>No member card found.</p>
      )}

      <h2 className="detail-heading">My events</h2>
      {registeredEvents.length === 0 && (
        <p>You have not joined any event yet. <Link to="/events">Browse events</Link></p>
      )}
      {registeredEvents.length > 0 && (
        <ul className="plain-list">
          {registeredEvents.map((eventItem) => (
            <li key={eventItem._id} className="card workshop-item">
              <Link to={'/events/' + eventItem._id}>{eventItem.title}</Link>
              <div className="event-meta">
                {new Date(eventItem.date).toLocaleDateString()} · {eventItem.location}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
