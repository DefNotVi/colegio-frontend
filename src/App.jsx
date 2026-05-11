import { useEffect, useState } from 'react';
import client from './api/client';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { Login } from './components/Login';
import { Navbar } from './components/navbar';
import './App.css';

function AppContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const [alumnos, setAlumnos] = useState([]);
  const [appLoading, setAppLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Solo cargar alumnos si está autenticado
    if (isAuthenticated && !loading) {
      loadAlumnos();
    }
  }, [isAuthenticated, loading]);

  const loadAlumnos = async () => {
    setAppLoading(true);
    setError(null);
    try {
      const res = await client.get('/alumnos');
      setAlumnos(res.data);
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Error al conectar con Gestión Académica";
      setError(errorMsg);
      console.error("Error:", err);
    } finally {
      setAppLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container"><div>Cargando...</div></div>;
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <>
      <Navbar />
      <main className="app-container">
        <section className="content">
          <h2>Gestión de Alumnos</h2>
          {user && <p className="user-welcome">Bienvenido, {user.nombre}! (Rol: {user.rol})</p>}
          
          {appLoading && <p className="loading-text">Cargando alumnos...</p>}
          {error && <p className="error-text">{error}</p>}
          
          {alumnos.length > 0 ? (
            <div className="alumnos-list">
              <ul>
                {alumnos.map(a => (
                  <li key={a.id} className="alumno-item">
                    <span className="alumno-nombre">{a.nombre}</span>
                    {a.email && <span className="alumno-email">{a.email}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="no-data">Conexión exitosa, pero no hay alumnos registrados en la base de datos.</p>
          )}
        </section>
      </main>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;