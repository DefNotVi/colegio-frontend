import { useEffect, useState } from 'react';
import { getAlumnos } from './services/academicaservice';
import { getAsistencias } from './services/asistenciaservice';
import './App.css';

function App() {
  const [alumnos, setAlumnos] = useState([]);
  const [asistencias, setAsistencias] = useState([]);

  useEffect(() => {
    getAlumnos()
      .then(data => setAlumnos(data || []))
      .catch(err => console.error("Error Académica:", err));

    getAsistencias()
      .then(data => setAsistencias(data || []))
      .catch(err => console.error("Error Asistencias:", err));
  }, []);

  return (
    <div className="dashboard">
      <header className="header">
        <div className="logo">COLEGIO // MANAGER</div>
        <div className="status-badge">GATEWAY: ONLINE</div>
      </header>

      <div className="grid-container">
        {/* Panel Izquierdo: Académica - AHORA ES BOTÓN */}
        <div 
          className="card" 
          onClick={() => window.open('http://localhost:8080/alumnos', '_blank')}
          title="Click para ver datos crudos de Alumnos"
        >
          <h2><span>📁</span> GESTIÓN ACADÉMICA</h2>
          <div className="card-content">
            {alumnos.length > 0 ? (
              <table>
                <thead>
                  <tr><th>ESTUDIANTE</th><th>ID</th></tr>
                </thead>
                <tbody>
                  {alumnos.map(a => (
                    <tr key={a.id}>
                      <td>{a.nombre}</td>
                      <td className="dim-text">#{a.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="status-msg">No se detectan alumnos (Puerto 8080)...</p>
            )}
          </div>
        </div>

        {/* Panel Derecho: Asistencias - AHORA ES BOTÓN */}
        <div 
          className="card" 
          onClick={() => window.open('http://localhost:8081/asistencias', '_blank')}
          title="Click para ver datos crudos de Asistencias"
        >
          <h2><span>📊</span> ASISTENCIAS</h2>
          <div className="card-content">
            {asistencias.length > 0 ? (
              <table>
                <thead>
                  <tr><th>ID</th><th>ESTADO</th></tr>
                </thead>
                <tbody>
                  {asistencias.map(as => (
                    <tr key={as.id}>
                      <td>ID: {as.alumnoId}</td>
                      <td>
                        <span className={`badge ${as.estado?.toLowerCase() === 'presente' ? 'presente' : 'ausente'}`}>
                          ● {as.estado?.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="status-msg">Esperando datos (Puerto 8081)...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;