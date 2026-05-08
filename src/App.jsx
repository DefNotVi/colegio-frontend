import { useEffect, useState } from 'react';
import client from './api/client';

function App() {
  const [alumnos, setAlumnos] = useState([]);

  useEffect(() => {
    // El Gateway recibe /api/alumnos y redirige al puerto 8080
    client.get('/alumnos')
      .then(res => setAlumnos(res.data))
      .catch(err => console.error("Error al conectar con Gestión Académica", err));
  }, []);

  return (
  <section>
    <h2>Gestión de Alumnos</h2>
    {alumnos.length > 0 ? (
      <ul>
        {alumnos.map(a => <li key={a.id}>{a.nombre}</li>)}
      </ul>
    ) : (
      <p>Conexión exitosa, pero no hay alumnos registrados en la base de datos.</p>
    )}
  </section>)
}

export default App;