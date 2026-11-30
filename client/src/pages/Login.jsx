import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Login page: a controlled form. Every input's value lives in useState.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault(); // stops the browser from reloading the page
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required');
      return;
    }
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data); // AuthContext saves the session; the page never touches storage itself
      navigate('/profile');
    } catch (err) {
      // The server's message is "Invalid credentials" on a wrong login.
      setError((err.response && err.response.data && err.response.data.message) || 'Login failed');
    }
  };

  return (
    <section className="card auth-card">
      <h1>Login</h1>
      {error && <p className="error-banner">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <label className="form-field">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="form-field">
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">Login</button>
      </form>
    </section>
  );
}
