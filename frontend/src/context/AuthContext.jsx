import { createContext, useContext, useEffect, useState } from 'react';
import { getProfile, loginUser, signupUser, setAuthToken } from '../services/authAPI.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      getProfile()
        .then((res) => setUser(res.user))
        .catch(() => {
          localStorage.removeItem('token');
          setAuthToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    setError(null);
    const res = await loginUser(credentials);
    localStorage.setItem('token', res.token);
    setAuthToken(res.token);
    setUser(res.user);
  };

  const signup = async (payload) => {
    setError(null);
    const res = await signupUser(payload);
    localStorage.setItem('token', res.token);
    setAuthToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    login,
    signup,
    logout,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
