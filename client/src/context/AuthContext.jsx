import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../api/auth';
import { tokenStore } from '../api/http';

const AuthContext = createContext(null);

// Holds the logged-in user and the login/register/logout actions for the whole app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token was saved earlier, check it with the server before showing protected pages.
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    fetchCurrentUser()
      .then(setUser)
      .catch(() => tokenStore.clear()) // expired or invalid token
      .finally(() => setChecking(false));
  }, []);

  // Fired by the axios interceptor when any request comes back 401.
  useEffect(() => {
    const handleLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, user: loggedIn } = await loginUser(credentials);
    tokenStore.set(token);
    setUser(loggedIn);
  }, []);

  const register = useCallback(async (details) => {
    const { token, user: created } = await registerUser(details);
    tokenStore.set(token);
    setUser(created);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, checking, login, register, logout }),
    [user, checking, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
