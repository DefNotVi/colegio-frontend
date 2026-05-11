# Sistema de Autenticación con JWT - Frontend

## Descripción

Sistema completo de autenticación con JWT (JSON Web Tokens), roles y login/logout para la aplicación de Colegio.

## Roles Soportados

- **admin**: Acceso total a la aplicación
- **profesor**: Acceso a gestión académica
- **apoderado**: Acceso a información de sus pupilos
- **alumno**: Acceso a su información académica

## Estructura de Archivos Creados

### Contexto de Autenticación
- `src/context/AuthContext.jsx` - Contexto global que maneja:
  - Estado de autenticación
  - Almacenamiento de token JWT
  - Funciones login, logout, register
  - Métodos para verificar roles

### Hooks
- `src/hooks/useAuth.js` - Hook personalizado para acceder al contexto de autenticación

### Componentes
- `src/components/Login.jsx` - Página de login
- `src/components/ProtectedRoute.jsx` - Componente para proteger rutas por roles
- `src/components/navbar.jsx` - Navbar mejorado con información de usuario y logout

### Estilos
- `src/components/Login.css` - Estilos del formulario de login
- `src/components/navbar.css` - Estilos del navbar
- `src/App.css` - Estilos principales de la aplicación
- `src/index.css` - Estilos globales

### API
- `src/api/client.js` - Cliente HTTP con interceptores para:
  - Agregar token JWT automáticamente
  - Manejar errores de autenticación (401)

## Cómo Usar

### 1. Envolver la App con AuthProvider

En `src/App.jsx` (ya hecho):

```jsx
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
```

### 2. Usar el Hook useAuth en Componentes

```jsx
import { useAuth } from '../hooks/useAuth';

function MiComponente() {
  const { user, isAuthenticated, logout, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <p>No autorizado</p>;
  }

  return (
    <div>
      <p>Bienvenido, {user.nombre}</p>
      <p>Rol: {user.rol}</p>
      {hasRole('admin') && <p>Tienes permisos de administrador</p>}
      <button onClick={logout}>Cerrar Sesión</button>
    </div>
  );
}
```

### 3. Proteger Rutas por Roles

```jsx
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute requiredRoles={['admin']}>
            <AdminPage />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}
```

## Métodos Disponibles en useAuth

| Método | Descripción | Parámetros |
|--------|-------------|-----------|
| `login` | Inicia sesión | `email`, `password` |
| `logout` | Cierra sesión | - |
| `register` | Registra un nuevo usuario | `nombre`, `email`, `password`, `rol` |
| `hasRole` | Verifica si tiene un rol | `role` |
| `hasAnyRole` | Verifica si tiene alguno de los roles | `roles[]` |
| `user` | Objeto del usuario actual | - |
| `isAuthenticated` | Indica si está autenticado | - |
| `loading` | Indica si se está cargando | - |
| `error` | Mensaje de error | - |

## Almacenamiento de Token

El token JWT se almacena en `localStorage` bajo la clave `token`.

## Interceptores HTTP

### Solicitud
- Agrega automáticamente el header `Authorization: Bearer {token}` a cada solicitud

### Respuesta
- Si recibe un error 401 (No autorizado), limpia el token y redirige a `/login`

## Backend Requerido

El backend debe tener los siguientes endpoints:

### POST /api/auth/login
Parámetros:
- `email` (string)
- `password` (string)

Respuesta:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@colegio.com",
    "rol": "alumno"
  }
}
```

### POST /api/auth/register
Parámetros:
- `nombre` (string)
- `email` (string)
- `password` (string)
- `rol` (string: admin, profesor, apoderado, alumno)

Respuesta: (misma estructura que login)

### GET /api/auth/validate
Headers:
- `Authorization: Bearer {token}`

Respuesta:
```json
{
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@colegio.com",
    "rol": "alumno"
  }
}
```

## Flujo de Autenticación

1. Usuario accede a la aplicación
2. Se verifica si existe un token en localStorage
3. Si existe, se valida con el backend
4. Si es válido, se muestra la aplicación
5. Si no es válido o no existe, se muestra la página de login
6. Al login exitoso, se almacena el token y se actualiza el estado
7. El navbar muestra la información del usuario y opción de logout
8. Al logout, se limpia el token y se redirige a login

## Variables de Estado

- `user` - Objeto con los datos del usuario autenticado
- `loading` - Indica si se está realizando una operación de autenticación
- `error` - Mensaje de error si ocurre algo
- `isAuthenticated` - Boolean que indica si está autenticado

## Credenciales de Prueba

(Para testing, incluir en el frontend temporalmente)
- Admin: `admin@colegio.com` / `admin123`
- Profesor: `profesor@colegio.com` / `prof123`
- Apoderado: `apoderado@colegio.com` / `apod123`
- Alumno: `alumno@colegio.com` / `alum123`

Estas credenciales deben ser creadas en el backend para testing.
