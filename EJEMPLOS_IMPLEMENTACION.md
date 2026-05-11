# Ejemplos de Implementación - Sistema de Autenticación

## 1. Componente Simple que Verifica Autenticación

```jsx
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Bienvenido, {user?.nombre}!</h1>
      <p>Email: {user?.email}</p>
      <p>Rol: {user?.rol}</p>
      <button onClick={logout}>Cerrar Sesión</button>
    </div>
  );
}

export default Dashboard;
```

---

## 2. Componente con Verificación de Roles

```jsx
import { useAuth } from '../hooks/useAuth';

function AdminPanel() {
  const { user, hasRole } = useAuth();

  if (!hasRole('admin')) {
    return <div>No tienes acceso a esta sección</div>;
  }

  return (
    <div className="admin-panel">
      <h1>Panel de Administrador</h1>
      <p>Solo administradores pueden ver esto</p>
      {/* Contenido del panel de admin */}
    </div>
  );
}

export default AdminPanel;
```

---

## 3. Componente con Múltiples Roles

```jsx
import { useAuth } from '../hooks/useAuth';

function Notas() {
  const { user, hasAnyRole } = useAuth();

  if (!hasAnyRole(['profesor', 'apoderado', 'alumno'])) {
    return <div>No tienes acceso</div>;
  }

  return (
    <div className="notas">
      <h1>Notas</h1>
      
      {user?.rol === 'profesor' && (
        <div>
          <h2>Cargar Calificaciones</h2>
          {/* Formulario para cargar notas */}
        </div>
      )}

      {user?.rol === 'alumno' && (
        <div>
          <h2>Mis Calificaciones</h2>
          {/* Mostrar calificaciones del alumno */}
        </div>
      )}

      {user?.rol === 'apoderado' && (
        <div>
          <h2>Calificaciones de mi hijo</h2>
          {/* Mostrar calificaciones del pupilos */}
        </div>
      )}
    </div>
  );
}

export default Notas;
```

---

## 4. Formulario de Cambio de Contraseña

```jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import client from '../api/client';

function ChangePassword() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await client.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      
      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cambiar contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password">
      <h2>Cambiar Contraseña</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Contraseña Actual</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label>Nueva Contraseña</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label>Confirmar Nueva Contraseña</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">Contraseña cambiada exitosamente</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Guardando...' : 'Cambiar Contraseña'}
        </button>
      </form>
    </div>
  );
}

export default ChangePassword;
```

---

## 5. Sistema de Rutas Protegidas (React Router v6)

```jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './components/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import StudentGrades from './pages/StudentGrades';
import TeacherPanel from './pages/TeacherPanel';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/admin" 
        element={
          <ProtectedRoute requiredRoles={['admin']}>
            <AdminPanel />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/grades" 
        element={
          <ProtectedRoute requiredRoles={['alumno', 'apoderado']}>
            <StudentGrades />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/teacher" 
        element={
          <ProtectedRoute requiredRoles={['profesor']}>
            <TeacherPanel />
          </ProtectedRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;
```

---

## 6. Hook Personalizado para Llamadas API Protegidas

```jsx
import { useState, useCallback } from 'react';
import { useAuth } from './useAuth';
import client from '../api/client';

export const useAuthenticatedFetch = () => {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await client(url, options);
      return { data: response.data, error: null };
    } catch (err) {
      if (err.response?.status === 401) {
        // Token expirado o inválido
        logout();
      }

      const errorMessage = err.response?.data?.message || err.message;
      setError(errorMessage);
      return { data: null, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [logout]);

  return { fetch, loading, error };
};

// Uso:
function MiComponente() {
  const { fetch, loading, error } = useAuthenticatedFetch();

  const obtenerDatos = async () => {
    const { data } = await fetch('/api/datos');
    if (data) {
      console.log('Datos:', data);
    }
  };

  return (
    <div>
      <button onClick={obtenerDatos} disabled={loading}>
        {loading ? 'Cargando...' : 'Obtener Datos'}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

---

## 7. Componente de Perfil de Usuario

```jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import client from '../api/client';

function UserProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setMessage('');

    try {
      await client.put(`/api/usuarios/${user?.id}`, { nombre });
      setMessage('Perfil actualizado correctamente');
      setIsEditing(false);
    } catch (err) {
      setMessage('Error al actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile">
      <h2>Mi Perfil</h2>
      
      <div className="profile-info">
        <div className="info-group">
          <label>Nombre:</label>
          {isEditing ? (
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={loading}
            />
          ) : (
            <span>{user?.nombre}</span>
          )}
        </div>

        <div className="info-group">
          <label>Email:</label>
          <span>{user?.email}</span>
        </div>

        <div className="info-group">
          <label>Rol:</label>
          <span>{user?.rol}</span>
        </div>
      </div>

      {message && <p className="message">{message}</p>}

      {isEditing ? (
        <div className="button-group">
          <button onClick={handleSave} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button onClick={() => setIsEditing(false)}>Cancelar</button>
        </div>
      ) : (
        <button onClick={() => setIsEditing(true)}>Editar Perfil</button>
      )}
    </div>
  );
}

export default UserProfile;
```

---

## 8. Notificación de Expiración de Sesión

```jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

function SessionExpirationWarning() {
  const { logout } = useAuth();
  const [timeLeft, setTimeLeft] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Configurar alerta a los 5 minutos antes de expiración (ej: 24h - 5min)
    const timer = setTimeout(() => {
      setShowWarning(true);
      startCountdown();
    }, 24 * 60 * 60 * 1000 - 5 * 60 * 1000); // 24 horas - 5 minutos

    return () => clearTimeout(timer);
  }, []);

  const startCountdown = () => {
    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          logout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimeLeft(5 * 60); // 5 minutos en segundos
  };

  if (!showWarning) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="session-warning">
      <div className="warning-content">
        <h3>⚠️ Tu sesión está por expirar</h3>
        <p>Tiempo restante: {minutes}:{seconds.toString().padStart(2, '0')}</p>
        <button onClick={() => logout()}>Cerrar Sesión Ahora</button>
      </div>
    </div>
  );
}

export default SessionExpirationWarning;
```

---

## 9. Envío de Solicitud POST Autenticada

```jsx
import { useAuth } from '../hooks/useAuth';
import client from '../api/client';

async function crearAlumno(datosAlumno) {
  const { user } = useAuth();
  
  try {
    // El token se agrega automáticamente por el interceptor
    const response = await client.post('/api/alumnos', {
      ...datosAlumno,
      creadoPor: user?.id
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al crear alumno:', error);
    throw error;
  }
}
```

---

## 10. Verificación de Permisos Antes de Renderizar

```jsx
import { useAuth } from '../hooks/useAuth';

function ConditionalContent() {
  const { hasRole, hasAnyRole } = useAuth();

  return (
    <div>
      {/* Solo si es admin */}
      {hasRole('admin') && (
        <section>
          <h3>Panel de Administración</h3>
          {/* Contenido solo para admins */}
        </section>
      )}

      {/* Si es profesor O admin */}
      {hasAnyRole(['profesor', 'admin']) && (
        <section>
          <h3>Gestión de Cursos</h3>
          {/* Contenido para profesores y admins */}
        </section>
      )}

      {/* Si es alumno */}
      {hasRole('alumno') && (
        <section>
          <h3>Mis Tareas</h3>
          {/* Contenido solo para alumnos */}
        </section>
      )}
    </div>
  );
}

export default ConditionalContent;
```

---

## Notas Importantes

- Todos los ejemplos usan el hook `useAuth()` para acceder al contexto
- El token se agrega automáticamente a todas las solicitudes mediante interceptores
- Si el token expira (error 401), se limpia automáticamente y redirige a login
- Siempre valida los permisos en el backend, no solo en el frontend
- Protege las rutas con `ProtectedRoute` para mejor UX
