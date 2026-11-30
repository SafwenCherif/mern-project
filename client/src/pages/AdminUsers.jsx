import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function errorText(err, fallback) {
  return (err.response && err.response.data && err.response.data.message) || fallback;
}

// Admin user table: list users, change a role, delete a user. The API never returns passwords.
export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // loading error
  const [actionError, setActionError] = useState(null); // role change or delete error

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await api.get('/users');
        setUsers(res.data);
      } catch (err) {
        setError('Unable to load users.');
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, role) => {
    setActionError(null);
    try {
      const res = await api.put('/users/' + userId + '/role', { role });
      // Replace only that row with the copy the server sent back.
      setUsers((list) => list.map((u) => (u._id === res.data._id ? res.data : u)));
    } catch (err) {
      setActionError(errorText(err, 'Could not change the role.'));
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm('Delete ' + name + '? Their card and reviews are removed too.')) return;
    setActionError(null);
    try {
      await api.delete('/users/' + userId);
      setUsers((list) => list.filter((u) => u._id !== userId));
    } catch (err) {
      setActionError(errorText(err, 'Could not delete the user.'));
    }
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <section className="card">
      <h1>Users</h1>
      {actionError && <div className="error-banner">{actionError}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              // The admin cannot change or delete their own row here (the API allows it, the UI does not).
              const isMe = u._id === me._id;
              return (
                <tr key={u._id}>
                  <td>{u.name}{isMe && ' (you)'}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      disabled={isMe}
                      aria-label={'Role of ' + u.name}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    >
                      <option value="student">student</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isMe}
                      onClick={() => handleDelete(u._id, u.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
