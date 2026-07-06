import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '../types';
import { logActivity } from '../utils/activity';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (name: string, avatar: string) => Promise<boolean>;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('buildflow_session_user');
    return saved ? JSON.parse(saved) : null;
  });

  const isAuthenticated = currentUser !== null;

  // Track logins/session updates
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('buildflow_session_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('buildflow_session_user');
    }
  }, [currentUser]);

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    const usersJson = localStorage.getItem('buildflow_users') || '[]';
    const users = JSON.parse(usersJson);
    
    // Check duplicate
    const exists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      email,
      password, // In a real app we'd hash this, but client-side is fine for mock
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + encodeURIComponent(name),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('buildflow_users', JSON.stringify(users));

    // Auto login
    const userSession: User = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      avatar: newUser.avatar,
      createdAt: newUser.createdAt
    };
    setCurrentUser(userSession);
    
    logActivity('auth', `New user registered: ${name} (${email})`, { userId: newUser.id, userName: newUser.name });
    
    return true;
  };

  const login = async (email: string, password: string, rememberMe: boolean): Promise<boolean> => {
    const usersJson = localStorage.getItem('buildflow_users') || '[]';
    const users = JSON.parse(usersJson);

    const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const userSession: User = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt
    };

    setCurrentUser(userSession);

    if (rememberMe) {
      localStorage.setItem('buildflow_remember_me', 'true');
    } else {
      localStorage.removeItem('buildflow_remember_me');
    }

    logActivity('auth', `User logged in: ${userSession.name}`, { userId: userSession.id, userName: userSession.name });
    return true;
  };

  const logout = () => {
    if (currentUser) {
      logActivity('auth', `User logged out: ${currentUser.name}`, { userId: currentUser.id, userName: currentUser.name });
    }
    setCurrentUser(null);
    localStorage.removeItem('buildflow_session_user');
  };

  const updateProfile = async (name: string, avatar: string): Promise<boolean> => {
    if (!currentUser) return false;

    // Update in users registry
    const usersJson = localStorage.getItem('buildflow_users') || '[]';
    const users = JSON.parse(usersJson);
    const userIndex = users.findIndex((u: any) => u.id === currentUser.id);

    if (userIndex !== -1) {
      users[userIndex].name = name;
      users[userIndex].avatar = avatar;
      localStorage.setItem('buildflow_users', JSON.stringify(users));
    }

    // Update in current session
    const updated = { ...currentUser, name, avatar };
    setCurrentUser(updated);

    logActivity('auth', `Updated profile for user: ${name}`, { userId: currentUser.id, userName: name });
    return true;
  };

  const deleteAccount = () => {
    if (!currentUser) return;
    const usersJson = localStorage.getItem('buildflow_users') || '[]';
    let users = JSON.parse(usersJson);
    users = users.filter((u: any) => u.id !== currentUser.id);
    localStorage.setItem('buildflow_users', JSON.stringify(users));
    logout();
  };

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated, login, signup, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
