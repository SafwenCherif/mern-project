import { useState } from 'react';
import api from '../services/api';
import ReviewForm from './ReviewForm';

// Shows the reviews of one event. Owners can edit their own review; owners and admins can delete.
export default function ReviewList({ reviews, user, onChanged }) {
  const [editingId, setEditingId] = useState(null); // the review currently open in the edit form
  const [error, setError] = useState(null);

  if (reviews.length === 0) {
    return <p>No reviews yet.</p>;
  }

  const handleDelete = async (reviewId) => {
    setError(null);
    try {
      await api.delete('/reviews/' + reviewId);
      onChanged(); // ask the page to fetch the event again from the server
    } catch (err) {
      setError((err.response && err.response.data && err.response.data.message) || 'Could not delete the review.');
    }
  };

  return (
    <div>
      {error && <div className="error-banner">{error}</div>}
      <ul className="plain-list">
        {reviews.map((review) => {
          // review.user is populated with name only; _id is always included.
          const isOwner = review.user._id === user._id;
          const canDelete = isOwner || user.role === 'admin';

          if (editingId === review._id) {
            return (
              <li key={review._id} className="card review-item">
                <ReviewForm
                  review={review}
                  onSaved={() => {
                    setEditingId(null);
                    onChanged();
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            );
          }

          return (
            <li key={review._id} className="card review-item">
              <p>
                <strong>{review.user.name}</strong>{' '}
                <span className="badge">{review.rating} / 5</span>
              </p>
              <p>{review.comment}</p>
              <div className="form-actions">
                {isOwner && (
                  <button type="button" className="btn" onClick={() => setEditingId(review._id)}>
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(review._id)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
