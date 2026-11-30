import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Home page: a short welcome. The buttons depend on whether the visitor is logged in.
export default function Home() {
  const { user } = useAuth();

  return (
    <section className="card hero">
      <h1>Welcome to ClubHub</h1>
      <p className="hero-text">
        Meet the club members, join events, follow the workshops and share your reviews.
      </p>
      <div className="form-actions hero-actions">
        {user ? (
          <Link to="/events" className="btn btn-primary">Explore events</Link>
        ) : (
          <>
            <Link to="/register" className="btn btn-primary">Register</Link>
            <Link to="/login" className="btn">Login</Link>
          </>
        )}
      </div>
    </section>
  );
}
