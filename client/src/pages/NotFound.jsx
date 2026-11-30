import { Link, useNavigate } from 'react-router-dom';

// Catch-all page for unknown URLs (App.jsx: path="*").
// Use Link, never <a href>, so navigation stays inside the single-page app.
export default function NotFound() {
  const navigate = useNavigate();

  return (
    <section className="card">
      <h1>404: page not found</h1>
      <p>This page does not exist.</p>
      <div className="form-actions">
        {/* navigate(-1) goes back one step in the browser history. */}
        <button type="button" className="btn" onClick={() => navigate(-1)}>Go back</button>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </section>
  );
}
