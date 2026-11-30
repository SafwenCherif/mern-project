import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { updateEvent } from '../redux/eventsSlice';
import { showToast } from '../redux/uiSlice';
import WorkshopList from '../components/WorkshopList';
import ReviewList from '../components/ReviewList';
import ReviewForm from '../components/ReviewForm';

// Event detail page: GET /events/:id returns { event, workshops, reviews } in one call.
export default function EventDetail() {
  const { id } = useParams(); // the :id part of /events/:id
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [data, setData] = useState(null); // { event, workshops, reviews }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Adding 1 to reloadKey makes the effect below run again: a fresh copy from the server.
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [participants, setParticipants] = useState(null); // admin only
  const [participantsError, setParticipantsError] = useState(null);

  const isAdmin = user.role === 'admin';

  useEffect(() => {
    async function fetchEvent() {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get('/events/' + id);
        setData(res.data);
      } catch (err) {
        // 400 = malformed id, 404 = no such event: both mean "not found" for the user.
        const status = err.response ? err.response.status : 0;
        setError(status === 400 || status === 404 ? 'Event not found.' : 'Unable to load this event.');
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
  }, [id, reloadKey]);

  useEffect(() => {
    // Students never call the admin-only participants endpoint.
    if (!isAdmin) return;

    async function fetchParticipants() {
      try {
        const res = await api.get('/events/' + id + '/participants');
        setParticipants(res.data);
      } catch (err) {
        setParticipantsError('Unable to load participants.');
      }
    }
    fetchParticipants();
  }, [id, reloadKey, isAdmin]);

  const reload = () => setReloadKey((key) => key + 1);

  if (loading) return <p>Loading event...</p>;
  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return null;

  const eventItem = data.event;
  const isJoined = eventItem.participants.includes(user._id);
  const isFull = eventItem.participants.length >= eventItem.capacity;
  const myReview = data.reviews.find((review) => review.user._id === user._id);

  const handleJoinLeave = async () => {
    setBusy(true);
    try {
      let res;
      if (isJoined) {
        res = await api.post('/events/' + eventItem._id + '/leave');
      } else {
        res = await api.post('/events/' + eventItem._id + '/join');
      }
      // The server returns the plain event: keep our copy of it and the Redux list in step.
      setData({ ...data, event: res.data });
      dispatch(updateEvent(res.data));
      dispatch(showToast(isJoined ? 'You left the event' : 'You joined the event'));
    } catch (err) {
      dispatch(showToast((err.response && err.response.data && err.response.data.message) || 'Action failed'));
    } finally {
      setBusy(false);
    }
  };

  let buttonLabel = 'Join';
  if (isJoined) {
    buttonLabel = 'Leave';
  } else if (isFull) {
    buttonLabel = 'Join (full)';
  }

  return (
    <section>
      <Link to="/events" className="back-link">← Back to events</Link>

      <article className="card">
        <h1>{eventItem.title}</h1>
        <p className="event-meta">
          {new Date(eventItem.date).toLocaleString()} · {eventItem.location}
        </p>
        <p>{eventItem.description}</p>
        <p>
          <span className="badge">
            {eventItem.participants.length} / {eventItem.capacity} participants
          </span>
          {isJoined && <span className="badge badge-joined">Joined</span>}
        </p>
        <button type="button" className="btn btn-primary" onClick={handleJoinLeave} disabled={busy}>
          {buttonLabel}
        </button>
        {isAdmin && (
          <Link to={'/admin/events/' + eventItem._id + '/edit'} className="btn edit-link">
            Edit event
          </Link>
        )}
      </article>

      <section className="detail-section">
        <h2>Workshops</h2>
        <WorkshopList workshops={data.workshops} />
      </section>

      <section className="detail-section">
        <h2>Reviews</h2>
        {!isJoined && <p className="hint">Join this event to leave a review.</p>}
        {isJoined && !myReview && <ReviewForm eventId={eventItem._id} onSaved={reload} />}
        <ReviewList reviews={data.reviews} user={user} onChanged={reload} />
      </section>

      {isAdmin && (
        <section className="detail-section">
          <h2>Participants</h2>
          {participantsError && <div className="error-banner">{participantsError}</div>}
          {!participantsError && participants === null && <p>Loading participants...</p>}
          {participants !== null && participants.length === 0 && <p>No participants yet.</p>}
          {participants !== null && participants.length > 0 && (
            <ul className="plain-list">
              {participants.map((person) => (
                <li key={person._id}>
                  {person.name} · {person.email}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </section>
  );
}
