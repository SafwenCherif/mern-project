import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Lets logged-in users through; sends everyone else to /login.
// This is UX only: the real protection is the protect middleware in the API.
export default function ProtectedRoute() {
  const { user } = useAuth();
  if (!user) {
    // replace: the back button does not return to the protected page.
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
