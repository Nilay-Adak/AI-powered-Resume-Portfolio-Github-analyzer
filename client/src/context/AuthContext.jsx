/**
 * ==========================================================================
 * CODEFOLIO AI - REACT AUTHENTICATION CONTEXT
 * ==========================================================================
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('cf_user_data');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('cf_jwt_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync token and user across tabs & check auth validity
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        const res = await api.getMe();
        if (res.ok && res.data.success && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('cf_user_data', JSON.stringify(res.data.user));
        } else if (res.status === 401) {
          logout();
        }
      }
      setLoading(false);
    };

    const handleAuthExpired = () => logout();
    window.addEventListener('cf_auth_expired', handleAuthExpired);

    checkAuth();

    return () => window.removeEventListener('cf_auth_expired', handleAuthExpired);
  }, [token]);

  const setSession = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('cf_user_data', JSON.stringify(userData));
    localStorage.setItem('cf_jwt_token', jwtToken);
  };

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    if (!res.ok || !res.data.success) {
      throw new Error(res.data.error || 'Invalid credentials');
    }
    setSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    if (!res.ok || !res.data.success) {
      throw new Error(res.data.error || 'Registration failed');
    }
    setSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const loginWithGoogle = async (name, email) => {
    const res = await api.googleLogin({ name, email });
    if (!res.ok || !res.data.success) {
      throw new Error(res.data.error || 'Google login failed');
    }
    setSession(res.data.user, res.data.token);
    return res.data.user;
  };

  // Optimistic local update — instant UI refresh without waiting for the server
  const updateUser = (partialData) => {
    setUser(prev => {
      const updated = { ...prev, ...partialData };
      localStorage.setItem('cf_user_data', JSON.stringify(updated));
      return updated;
    });
  };

  const updateProfile = async (partialData) => {
    const res = await api.updateProfile(partialData);
    if (!res.ok || !res.data.success) {
      throw new Error(res.data.error || 'Failed to update profile');
    }
    // Merge server response with current user so no field is lost
    setUser(prev => {
      const merged = { ...prev, ...res.data.user };
      localStorage.setItem('cf_user_data', JSON.stringify(merged));
      return merged;
    });
    return res.data.user;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('cf_user_data');
    localStorage.removeItem('cf_jwt_token');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    loginWithGoogle,
    updateUser,
    updateProfile,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
