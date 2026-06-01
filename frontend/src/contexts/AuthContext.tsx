import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, User } from '../services/authService';


interface AuthContextType {
  user: User | null;
  permissions: Record<string, boolean>;
  visibleTabs: string[];
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: any) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(authService.getUser());
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [visibleTabs, setVisibleTabs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (authService.isAuthenticated()) {
        const response = await authService.getMe();
        if (response.success && response.data) {
          setUser(response.data.user);
          setPermissions(response.data.permissions || {});
          setVisibleTabs(response.data.visibleTabs || []);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          if (response.data.permissions) {
            localStorage.setItem('permissions', JSON.stringify(response.data.permissions));
          }
          if (response.data.visibleTabs) {
            localStorage.setItem('visibleTabs', JSON.stringify(response.data.visibleTabs));
          }
        } else {
          authService.logout();
          setUser(null);
          setPermissions({});
          setVisibleTabs([]);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: any) => {
    const response = await authService.login(credentials);
    if (response.success && response.data) {
      setUser(response.data.user);
      setPermissions(response.data.permissions || {});
      setVisibleTabs(response.data.visibleTabs || []);
      return true;
    }
    return false;
  };

  const register = async (data: any) => {
    const response = await authService.register(data);
    if (response.success && response.data) {
      setUser(response.data.user);
      setPermissions({});
      setVisibleTabs([]);
      return true;
    }
    return false;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setPermissions({});
    setVisibleTabs([]);
  };

  return (
    <AuthContext.Provider value={{ user, permissions, visibleTabs, isAuthenticated: !!user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
