import { Link } from 'react-router-dom';

// Catch-all page for unknown URLs (App.jsx: path="*").
// Use Link, never <a href>, so navigation stays inside the single-page app.
export default function NotFound() {
  return (
    <section className="card">
      <h1>404: page not found</h1>
      <p>This page does not exist.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </section>
  );
}
