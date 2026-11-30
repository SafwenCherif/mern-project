import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Register page: same controlled-form pattern as Login.
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Name, email and password are required');
      return;
    }
    try {
      // The server always creates a student, whatever the form sends.
      const res = await api.post('/auth/register', { name, email, password });
      login(res.data); // registration logs the new user in straight away
      navigate('/profile');
    } catch (err) {
      setError((err.response && err.response.data && err.response.data.message) || 'Registration failed');
    }
  };

  return (
    <section className="card auth-card">
      <h1>Register</h1>
      {error && <p className="error-banner">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <label className="form-field">
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="form-field">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="form-field">
          Password (at least 6 characters)
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">Create account</button>
      </form>
    </section>
  );
}
