import { createContext, useState, useEffect, useCallback } from 'react';
import client from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verificar si existe un token guardado al cargar
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Validar el token con el backend
      validateToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  // Validar token con el servidor
  const validateToken = async (token) => {
    try {
      const response = await client.get('/auth/validate', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data.user);
      setError(null);
    } catch (err) {
      localStorage.removeItem('token');
      setUser(null);
      setError(err.response?.data?.message || 'Token inválido');
    } finally {
      setLoading(false);
    }
  };

  // Login
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await client.post('/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      setUser(user);
      
      // Agregar el token a los headers por defecto del cliente
      client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error al iniciar sesión';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    delete client.defaults.headers.common['Authorization'];
    setError(null);
  }, []);

  // Registrarse
  const register = useCallback(async (nombre, email, password, rol) => {
    setLoading(true);
    setError(null);
    try {
      const response = await client.post('/auth/register', {
        nombre,
        email,
        password,
        rol
      });
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      setUser(user);
      client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error al registrarse';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // Verificar si el usuario tiene un rol específico
  const hasRole = useCallback((role) => {
    if (!user) return false;
    return user.rol === role;
  }, [user]);

  // Verificar si el usuario tiene alguno de los roles
  const hasAnyRole = useCallback((roles) => {
    if (!user) return false;
    return roles.includes(user.rol);
  }, [user]);

  // Verificar si el usuario está autenticado
  const isAuthenticated = !!user;

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    register,
    isAuthenticated,
    hasRole,
    hasAnyRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
