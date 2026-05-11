import { useAuth } from '../hooks/useAuth';
import './navbar.css';

export const Navbar = () => {
  const { user, isAuthenticated, logout, loading } = useAuth();

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return <nav className="navbar"><div>Cargando...</div></nav>;
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>🎓 Colegio</h1>
        </div>

        <div className="navbar-content">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">{user?.nombre}</span>
                <span className={`user-role role-${user?.rol}`}>
                  {user?.rol}
                </span>
              </div>
              <button className="logout-btn" onClick={handleLogout}>
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <div className="auth-message">
              Por favor inicia sesión
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
