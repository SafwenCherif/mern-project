import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { setEvents } from '../redux/eventsSlice';
import EventCard from '../components/EventCard';

// Events page: the list comes from the API and is stored in Redux.
export default function Events() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const events = useSelector((state) => state.events.items);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchEvents() {
      try {
        setLoading(true);
        const res = await api.get('/events');
        dispatch(setEvents(res.data)); // already sorted by date by the server
      } catch (err) {
        setError('Unable to load events.');
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, [dispatch]);

  if (loading) return <p>Loading events...</p>;
  if (error) return <div className="error-banner">Error: {error}</div>;

  // In-memory search: filter returns a NEW array, the Redux list is not changed.
  const term = search.trim().toLowerCase();
  const visibleEvents = events.filter((event) => {
    return (
      event.title.toLowerCase().includes(term) ||
      event.location.toLowerCase().includes(term)
    );
  });

  return (
    <section>
      <div className="page-header">
        <h1>Events</h1>
        {/* UX only: the API refuses event creation for students (403). */}
        {user?.role === 'admin' && (
          <Link to="/admin/events/new" className="btn btn-primary">
            + New event
          </Link>
        )}
      </div>

      <input
        type="search"
        className="search-input"
        placeholder="Search by title or location"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {events.length === 0 && <p>No events yet.</p>}
      {events.length > 0 && visibleEvents.length === 0 && <p>No event matches your search.</p>}

      <div className="card-grid">
        {visibleEvents.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </section>
  );
}
