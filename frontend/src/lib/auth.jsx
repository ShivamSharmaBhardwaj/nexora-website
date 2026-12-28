import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, session } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!session.get());

  const refresh = useCallback(() => (session.get()
    ? api('/auth/me').then((r) => setUser(r.user)).catch(() => {}).finally(() => setReady(true))
    : Promise.resolve()), []);

  useEffect(() => {
    refresh();
    const end = () => setUser(null);
    window.addEventListener('session-ended', end);
    return () => window.removeEventListener('session-ended', end);
  }, [refresh]);

  const value = useMemo(() => ({
    user, ready, refresh, setUser,
    signIn: (r) => { session.set(r.token); setUser(r.user); },
    signOut: () => { session.set(null); setUser(null); },
  }), [user, ready, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
