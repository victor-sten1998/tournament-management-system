import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('nexus_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('nexus_user'); }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data);
      localStorage.setItem('nexus_user', JSON.stringify(data));
      toast.success(`Welcome back, ${data.name}!`);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (name, email, password, role = 'Spectator') => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role });
      // If registration returns a token, auto-login
      if (data.token) {
        setUser(data);
        localStorage.setItem('nexus_user', JSON.stringify(data));
        toast.success(data.message || 'Account created successfully!');
      } else {
        toast.success(data.message || 'Account created successfully!');
      }
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      return null;
    }
  };

  const forgotPassword = async (email) => {
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message || 'Password reset sent');
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate reset token');
      return null;
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      toast.success('Password reset successful');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password reset failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    finally {
      setUser(null);
      localStorage.removeItem('nexus_user');
      toast.info('Signed out successfully');
    }
  };

  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    setUser(merged);
    localStorage.setItem('nexus_user', JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      forgotPassword,
      resetPassword,
      logout,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
