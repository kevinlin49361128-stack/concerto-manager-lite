import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'cml-auth-token';
const USER_KEY = 'cml-auth-user';

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => {
    try { return localStorage.getItem(TOKEN_KEY) || null; } catch { return null; }
  });
  const [user, setUserState] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  });
  const [authStatus, setAuthStatus] = useState({ configured: false, loading: true });

  const setToken = useCallback((t) => {
    setTokenState(t);
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }, []);

  const setUser = useCallback((u) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
      else localStorage.removeItem(USER_KEY);
    } catch {}
  }, []);

  const login = useCallback((tokenVal, userVal) => {
    setToken(tokenVal);
    setUser(userVal);
  }, [setToken, setUser]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, [setToken, setUser]);

  // Check auth status on mount
  useEffect(() => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch('/api/auth/status', { headers })
      .then(r => r.json())
      .then(data => {
        setAuthStatus({ configured: data.configured, loading: false, userCount: data.userCount });
        if (data.user) {
          setUser(data.user);
        } else if (token) {
          // Token is invalid, clear it
          logout();
        }
      })
      .catch(() => {
        setAuthStatus({ configured: false, loading: false });
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider value={{ token, user, authStatus, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
