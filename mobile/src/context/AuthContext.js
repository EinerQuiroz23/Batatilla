import React, { createContext, useContext, useEffect, useState } from 'react';
import { seedLocalDatabase } from '../database/seed';
import {
  getSavedSessionUser,
  loginOfflineFirst,
  logoutSession
} from '../services/auth.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedLocalDatabase();
    const saved = getSavedSessionUser();
    if (saved) {
      setUser(saved);
    }
    setReady(true);
  }, []);

  async function signIn(username, password) {
    const result = await loginOfflineFirst(username, password);
    setUser(result.user);
    return result;
  }

  function signOut() {
    logoutSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, ready, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
