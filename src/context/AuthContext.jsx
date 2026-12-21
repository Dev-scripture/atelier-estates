import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [favouriteIds, setFavouriteIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((payload) => {
    setUser(payload?.user || null);
    setFavouriteIds(payload?.favouriteIds || []);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const result = await api('/api/auth/me');
      applySession(result.data);
      return result.data.user;
    } catch (error) {
      if (error.status === 401) {
        setUser(null);
        setFavouriteIds([]);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (credentials) => {
      const result = await api('/api/auth/login', { method: 'POST', body: credentials });
      applySession(result.data);
      return result.data.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (details) => {
      const result = await api('/api/auth/register', { method: 'POST', body: details });
      applySession(result.data);
      return result.data.user;
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setFavouriteIds([]);
    }
  }, []);

  const updateProfile = useCallback(
    async (details) => {
      const result = await api('/api/auth/profile', { method: 'PATCH', body: details });
      applySession(result.data);
      return result.data.user;
    },
    [applySession],
  );

  const toggleFavourite = useCallback(
    async (propertyId) => {
      if (!user) return { requiresAuth: true, saved: false };
      const saved = favouriteIds.includes(propertyId);
      setFavouriteIds((current) =>
        saved ? current.filter((id) => id !== propertyId) : [...current, propertyId],
      );
      try {
        await api(`/api/favourites/${propertyId}`, { method: saved ? 'DELETE' : 'POST' });
        return { saved: !saved };
      } catch (error) {
        setFavouriteIds((current) =>
          saved ? [...current, propertyId] : current.filter((id) => id !== propertyId),
        );
        throw error;
      }
    },
    [favouriteIds, user],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      favouriteIds,
      isFavourite: (id) => favouriteIds.includes(id),
      login,
      register,
      logout,
      refresh,
      updateProfile,
      toggleFavourite,
    }),
    [user, loading, favouriteIds, login, register, logout, refresh, updateProfile, toggleFavourite],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
