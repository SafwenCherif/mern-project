import { useState } from 'react';
import api from '../services/api';

// One form for two jobs: create a review (no `review` prop) or edit one (`review` prop given).
export default function ReviewForm({ eventId, review, onSaved, onCancel }) {
  const isEdit = Boolean(review);
  const [rating, setRating] = useState(review ? String(review.rating) : '5');
  const [comment, setComment] = useState(review ? review.comment : '');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stops the browser from reloading the page
    if (!comment.trim()) {
      setError('Comment is required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      // The server checks participation, duplicates and ownership; its answer is what counts.
      if (isEdit) {
        await api.put('/reviews/' + review._id, { rating: Number(rating), comment });
      } else {
        await api.post('/reviews', { event: eventId, rating: Number(rating), comment });
      }
      onSaved();
    } catch (err) {
      setError((err.response && err.response.data && err.response.data.message) || 'Could not save the review.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      {error && <div className="error-banner">{error}</div>}
      <label className="form-field">
        Rating (1 to 5)
        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>
      </label>
      <label className="form-field">
        Comment
        <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {isEdit ? 'Save review' : 'Post review'}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}
