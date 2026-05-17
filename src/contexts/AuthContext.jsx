import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // { email, idToken, accessToken }
  const [loading, setLoading] = useState(true);

  // Restore from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('auth');
      if (stored) setUser(JSON.parse(stored));
    } catch (_) {}
    setLoading(false);
  }, []);

  const signIn = useCallback(async (email, password) => {
  const data = await authApi.signIn(email, password);
  const payload = parseJwtPayload(data.idToken);
  const u = {
    email,
    sub: payload.sub ?? '',
    idToken: data.idToken,
    accessToken: data.accessToken,
  };
  setUser(u);
  sessionStorage.setItem('auth', JSON.stringify(u));
  return u;
}, []);

  const signOut = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('auth');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

function parseJwtPayload(token) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return {};
  }
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
