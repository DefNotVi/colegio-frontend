import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

export const Login = () => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('Por favor completa todos los campos');
      return;
    }

    const result = await login(email, password);
    if (!result.success) {
      setLocalError(result.error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Iniciar Sesión</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              disabled={loading}
            />
          </div>

          {(error || localError) && (
            <div className="error-message">
              {error || localError}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Cargando...' : 'Ingresar'}
          </button>
        </form>

        <div className="demo-credentials">
          <p><strong>Credenciales de prueba:</strong></p>
          <ul>
            <li><strong>Admin:</strong> admin@colegio.com / admin123</li>
            <li><strong>Profesor:</strong> profesor@colegio.com / prof123</li>
            <li><strong>Apoderado:</strong> apoderado@colegio.com / apod123</li>
            <li><strong>Alumno:</strong> alumno@colegio.com / alum123</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
