import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

// The datetime-local input needs text like "2026-12-05T18:30", not an ISO string.
function toInputValue(isoDate) {
  const d = new Date(isoDate);
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
    'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function errorText(err, fallback) {
  return (err.response && err.response.data && err.response.data.message) || fallback;
}

// One form for two jobs: create (/admin/events/new) and edit (/admin/events/:id/edit).
export default function AdminEventForm() {
  const { id } = useParams(); // undefined when creating
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('10');
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Workshop management (edit mode only: a workshop needs an existing event id).
  const [workshops, setWorkshops] = useState([]);
  const [wsTitle, setWsTitle] = useState('');
  const [wsSpeaker, setWsSpeaker] = useState('');
  const [wsStart, setWsStart] = useState('');
  const [wsError, setWsError] = useState(null);

  useEffect(() => {
    // Create mode has nothing to load.
    if (!isEdit) return;

    async function fetchEvent() {
      try {
        setLoading(true);
        const res = await api.get('/events/' + id);
        const eventItem = res.data.event;
        setTitle(eventItem.title);
        setDescription(eventItem.description);
        setDate(toInputValue(eventItem.date));
        setLocation(eventItem.location);
        setCapacity(String(eventItem.capacity));
        setWorkshops(res.data.workshops);
      } catch (err) {
        setLoadError(errorText(err, 'Event not found.'));
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stops the browser from reloading the page
    if (!title.trim() || !description.trim() || !location.trim() || !date) {
      setFormError('Title, description, date and location are required');
      return;
    }
    if (Number(capacity) < 1) {
      setFormError('Capacity must be at least 1');
      return;
    }

    const body = {
      title,
      description,
      date: new Date(date).toISOString(),
      location,
      capacity: Number(capacity)
    };

    setSaving(true);
    setFormError(null);
    try {
      // The server validates again; its message is shown if it refuses.
      let res;
      if (isEdit) {
        res = await api.put('/events/' + id, body);
      } else {
        res = await api.post('/events', body);
      }
      navigate('/events/' + res.data._id);
    } catch (err) {
      setFormError(errorText(err, 'Could not save the event.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!window.confirm('Delete this event with its workshops and reviews?')) return;
    try {
      await api.delete('/events/' + id);
      navigate('/events');
    } catch (err) {
      setFormError(errorText(err, 'Could not delete the event.'));
    }
  };

  const handleAddWorkshop = async (e) => {
    e.preventDefault();
    if (!wsTitle.trim() || !wsSpeaker.trim() || !wsStart) {
      setWsError('Title, speaker and start time are required');
      return;
    }
    setWsError(null);
    try {
      const res = await api.post('/workshops', {
        title: wsTitle,
        speaker: wsSpeaker,
        startTime: new Date(wsStart).toISOString(),
        event: id
      });
      setWorkshops((list) => [...list, res.data]); // a new array, never a push into state
      setWsTitle('');
      setWsSpeaker('');
      setWsStart('');
    } catch (err) {
      setWsError(errorText(err, 'Could not add the workshop.'));
    }
  };

  const handleDeleteWorkshop = async (workshopId) => {
    setWsError(null);
    try {
      await api.delete('/workshops/' + workshopId);
      setWorkshops((list) => list.filter((w) => w._id !== workshopId));
    } catch (err) {
      setWsError(errorText(err, 'Could not delete the workshop.'));
    }
  };

  if (loading) return <p>Loading event...</p>;
  if (loadError) return <div className="error-banner">{loadError}</div>;

  return (
    <section className="card form-card">
      <h1>{isEdit ? 'Edit event' : 'New event'}</h1>
      {formError && <div className="error-banner">{formError}</div>}

      <form onSubmit={handleSubmit} className="form">
        <label className="form-field">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="form-field">
          Description
          <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label className="form-field">
          Date and time
          <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="form-field">
          Location
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label className="form-field">
          Capacity (at least 1)
          <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {isEdit ? 'Save changes' : 'Create event'}
          </button>
          {isEdit && (
            <button type="button" className="btn btn-danger" onClick={handleDeleteEvent}>
              Delete event
            </button>
          )}
        </div>
      </form>

      {isEdit ? (
        <section className="detail-section">
          <h2>Workshops</h2>
          {wsError && <div className="error-banner">{wsError}</div>}
          {workshops.length === 0 && <p>No workshops yet.</p>}
          <ul className="plain-list">
            {workshops.map((w) => (
              <li key={w._id} className="card workshop-item">
                <strong>{w.title}</strong> with {w.speaker}
                <div className="event-meta">{new Date(w.startTime).toLocaleString()}</div>
                <div className="form-actions">
                  <button type="button" className="btn btn-danger" onClick={() => handleDeleteWorkshop(w._id)}>
                    Delete workshop
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <h3>Add a workshop</h3>
          <form onSubmit={handleAddWorkshop} className="form">
            <label className="form-field">
              Workshop title
              <input value={wsTitle} onChange={(e) => setWsTitle(e.target.value)} />
            </label>
            <label className="form-field">
              Speaker
              <input value={wsSpeaker} onChange={(e) => setWsSpeaker(e.target.value)} />
            </label>
            <label className="form-field">
              Start time
              <input type="datetime-local" value={wsStart} onChange={(e) => setWsStart(e.target.value)} />
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Add workshop</button>
            </div>
          </form>
        </section>
      ) : (
        <p className="hint">Save the event first, then you can add its workshops.</p>
      )}
    </section>
  );
}
