import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { updateEvent } from '../redux/eventsSlice';
import { showToast } from '../redux/uiSlice';

// One event in the grid, with its join/leave button.
export default function EventCard({ event }) {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false); // true while the request is running

  // participants is an array of user ids (strings in the JSON response).
  const isJoined = event.participants.includes(user._id);
  const isFull = event.participants.length >= event.capacity;

  let buttonLabel = 'Join';
  if (isJoined) {
    buttonLabel = 'Leave';
  } else if (isFull) {
    buttonLabel = 'Join (full)';
  }

  const handleJoinLeave = async () => {
    setBusy(true);
    try {
      // 1. Ask the server first: it is the source of truth.
      let res;
      if (isJoined) {
        res = await api.post('/events/' + event._id + '/leave');
      } else {
        res = await api.post('/events/' + event._id + '/join');
      }
      // 2. Then store the updated event returned by the server.
      dispatch(updateEvent(res.data));
      dispatch(showToast(isJoined ? 'You left the event' : 'You joined the event'));
    } catch (err) {
      // 409 already joined, 400 event full, ...: show the server's message.
      dispatch(showToast(err.response?.data?.message || 'Action failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="card event-card">
      <h2>
        <Link to={'/events/' + event._id}>{event.title}</Link>
      </h2>
      <p className="event-meta">
        {new Date(event.date).toLocaleDateString()} · {event.location}
      </p>
      <p>{event.description}</p>
      <p>
        <span className="badge">
          {event.participants.length} / {event.capacity} participants
        </span>
        {isJoined && <span className="badge badge-joined">Joined</span>}
      </p>
      <button type="button" className="btn btn-primary" onClick={handleJoinLeave} disabled={busy}>
        {buttonLabel}
      </button>
    </article>
  );
}
