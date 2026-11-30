import { createContext, useState, useContext } from 'react';

// STEP 1: declare the channel once, outside any component.
export const AuthContext = createContext(null);

// STEP 2: the provider keeps the logged-in user and shares login/logout with every page.
export function AuthProvider({ children }) {
  // Lazy initial state: read the saved user once, so the session survives F5.
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('clubhub_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData) => {
    // userData = { _id, name, email, role, token } from the server
    localStorage.setItem('clubhub_token', userData.token);
    localStorage.setItem('clubhub_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('clubhub_token');
    localStorage.removeItem('clubhub_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// STEP 3: a custom hook with a guard, so a missing provider fails loudly.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return context;
}
