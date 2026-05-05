import { createContext, useState, useEffect, useContext } from 'react';
import { apiAuth } from '../api/axiosConfig.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await apiAuth.post('/auth/login', { username, password });
      const { token } = response.data;
      
      // Decode JWT or use a mock user object since backend usually returns user info
      // For now, let's just store the username if the backend only sends a token
      const userData = { username, role: 'admin' }; 
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return true;
    } catch (error) {
      console.error('Login error', error);
      if (error.code === 'ERR_NETWORK') {
        throw new Error('Erreur de réseau : Le backend est-il lancé ? (Problème de CORS ou Serveur éteint)');
      }
      throw new Error(error.response?.data?.message || 'Identifiants invalides');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
