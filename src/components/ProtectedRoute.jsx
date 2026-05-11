import { useAuth } from '../hooks/useAuth';

export const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="protected-route-error">
        <h2>Acceso denegado</h2>
        <p>Debes iniciar sesión para acceder a esta página.</p>
      </div>
    );
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user?.rol)) {
    return (
      <div className="protected-route-error">
        <h2>No tienes permisos</h2>
        <p>Tu rol ({user?.rol}) no tiene acceso a este recurso.</p>
      </div>
    );
  }

  return children;
};
