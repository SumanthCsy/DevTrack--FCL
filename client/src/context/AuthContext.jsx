// Shared Authentication State and Actions
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

// Shared signed-in user and authentication actions.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Session restoration on app startup.
  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Login request and user state update.
  async function login(values) {
    const { data } = await api.post('/auth/login', values);
    setUser(data.user);
  }

  // Registration request and user state update.
  async function register(values) {
    const { data } = await api.post('/auth/register', values);
    setUser(data.user);
  }

  // Logout request and user state reset.
  async function logout() {
    await api.post('/auth/logout');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Shared authentication context access.
export function useAuth() {
  return useContext(AuthContext);
}
