import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Vérifier la session au chargement de l'app
  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
        // Optionnel : vérifier la validité du token via API ici
      }
      setLoading(false);
    };
    checkUser();
  }, []);

  // Action de Connexion
  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      toast.success(`Ravi de vous revoir, ${data.user.nom || 'User'} !`);
      return { success: true, role: data.user.role };
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Erreur de connexion");
      return { success: false };
    }
  };

  // Action de Déconnexion
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success("Déconnecté avec succès");
    window.location.href = '/login'; // Force refresh pour nettoyer les états
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Hook personnalisé pour utiliser l'auth partout
export const useAuth = () => useContext(AuthContext);