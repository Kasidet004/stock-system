import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserPrincipal } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: UserPrincipal | null;
  loading: boolean;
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

  useEffect(() => {
    let isMounted = true;
    api.getCurrentUser()
      .then((currUser) => {
        if (isMounted) setUser(currUser);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, pass: string) => {
    const loggedInUser = await api.login(email, pass);
    setUser(loggedInUser);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.warn('Logout network error:', err);
    } finally {
      setUser(null);
    }
  };

  const isAdmin = Boolean(
    user?.roles.some((r) => ['admin', 'owner', 'seed admin (fake)'].includes(r.toLowerCase())) ||
    user?.permissions.includes('inventory.approve')
  );
  const isStaff = Boolean(
    isAdmin ||
    user?.roles.some((r) => ['staff', 'seed staff (fake)', 'manager', 'technician'].includes(r.toLowerCase()))
  );

  const hasPermission = (permission: string) => {
    if (!user) return false;
    if (isAdmin) return true;
    return user.permissions.includes(permission);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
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
