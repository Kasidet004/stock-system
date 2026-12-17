import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserPrincipal } from '../types';
import { api, AUTH_EXPIRED_EVENT } from '../lib/api';

interface AuthContextType {
  user: UserPrincipal | null;
  loading: boolean;
  sessionExpired: boolean;
  justLoggedIn: boolean;
  clearJustLoggedIn: () => void;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserPrincipal | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  const clearJustLoggedIn = useCallback(() => {
    setJustLoggedIn(false);
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.getCurrentUser()
      .then((currUser) => {
        if (isMounted) setUser(currUser);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    const handleAuthExpired = () => {
      if (isMounted) {
        setUser(null);
        setSessionExpired(true);
      }
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);

    return () => {
      isMounted = false;
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, []);

  const login = async (email: string, pass: string) => {
    const loggedInUser = await api.login(email, pass);
    setSessionExpired(false);
    setJustLoggedIn(true);
    setUser(loggedInUser);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.warn('Logout network error:', err);
    } finally {
      setSessionExpired(false);
      setJustLoggedIn(false);
      setUser(null);
    }
  };

  const isAdmin = Boolean(
    user?.roles.some((r) => ['admin', 'owner'].includes(r.toLowerCase()))
  );
  const isStaff = Boolean(
    isAdmin ||
    user?.roles.some((r) => ['staff', 'manager', 'technician'].includes(r.toLowerCase()))
  );

  // Align strictly with cirrus_backend PermissionsService (exact permission code check, no wildcard bypass)
  const hasPermission = (permission: string) => {
    if (!user) return false;
    return user.permissions.includes(permission);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionExpired,
        justLoggedIn,
        clearJustLoggedIn,
        login,
        logout,
        hasPermission,
        isAdmin,
        isStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
