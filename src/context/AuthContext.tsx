import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'client' | 'barber' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
}

export interface AccessibilitySettings {
  fontSize: number;        // 1 = normal, 1.25 = large, 1.5 = XL
  highContrast: boolean;
  reduceMotion: boolean;
  screenReaderHints: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  accessibility: AccessibilitySettings;
  login: (email: string, password: string, role?: UserRole) => Promise<void>;
  logout: () => void;
  updateAccessibility: (settings: Partial<AccessibilitySettings>) => void;
}

const defaultAccessibility: AccessibilitySettings = {
  fontSize: 1,
  highContrast: false,
  reduceMotion: false,
  screenReaderHints: true,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(defaultAccessibility);

  const login = async (email: string, _password: string, role: UserRole = 'client') => {
    // Simulated login - replace with real API call
    const mockUser: User = {
      id: '1',
      name: email.split('@')[0],
      email,
      role,
      phone: '+52 722 123 4567',
    };
    setUser(mockUser);
  };

  const logout = () => setUser(null);

  const updateAccessibility = (settings: Partial<AccessibilitySettings>) => {
    setAccessibility(prev => ({ ...prev, ...settings }));
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      accessibility,
      login,
      logout,
      updateAccessibility,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};