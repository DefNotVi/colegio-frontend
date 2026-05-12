import React, { useEffect, useState, useContext } from 'react';
import { AlumnoContext } from '../context/AlumnoContext';
import { getAsignaturas, getEvaluaciones, postEvaluacion } from '../api/services';

const Evaluaciones = () => {
  const { alumnos, cargando: cargandoAlumnos } = useContext(AlumnoContext);
  const [asignaturas, setAsignaturas] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [errorServidor, setErrorServidor] = useState(false);
  const [form, setForm] = useState({ 
    alumnoId: '', asignaturaId: '', nota: '', tipo: 'Prueba',
    fecha: new Date().toISOString().split('T')[0] 
  });

  const cargarTodo = async () => {
    setErrorServidor(false);
    try {
      // 1. Cargar Asignaturas
      const resAs = await getAsignaturas();
      setAsignaturas(resAs.data);
      
      // Pequeño respiro para la base de datos antes de la siguiente petición
      await new Promise(r => setTimeout(r, 500));

      // 2. Cargar Evaluaciones
      const resEv = await getEvaluaciones();
      setEvaluaciones(resEv.data);
    } catch (e) {
      console.error("Error en servicio Gestión Académica:", e);
      setErrorServidor(true);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await postEvaluacion(form);
      setForm({ ...form, nota: '' });
      cargarTodo(); // Recargar tabla
      alert("✅ Nota registrada correctamente");
    } catch (err) {
      alert("❌ Error al guardar la nota. Revisa los datos.");
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Gestión de Notas</h2>
        
        {errorServidor && (
          <div style={{background: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '8px', marginBottom: '15px'}}>
            ⚠️ El servidor está tardando en responder. 
            <button onClick={cargarTodo} style={{marginLeft: '10px', background: '#b91c1c', color: 'white', padding: '4px 8px'}}>Reintentar</button>
          </div>
        )}

        <form onSubmit={handleSave} className="grid-form">
          <div>
            <label>Alumno</label>
            <select value={form.alumnoId} onChange={e => setForm({...form, alumnoId: e.target.value})} required>
              <option value="">{cargandoAlumnos ? "Cargando lista..." : "Seleccionar..."}</option>
              {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
            </select>
          </div>

          <div>
            <label>Asignatura</label>
            <select value={form.asignaturaId} onChange={e => setForm({...form, asignaturaId: e.target.value})} required>
              <option value="">{asignaturas.length === 0 ? "Buscando asignaturas..." : "Seleccionar..."}</option>
              {asignaturas.map(as => <option key={as.id} value={as.id}>{as.nombre}</option>)}
            </select>
          </div>

          <div>
            <label>Nota</label>
            <input type="number" step="0.1" min="1" max="7" value={form.nota} onChange={e => setForm({...form, nota: e.target.value})} required />
          </div>

          <button type="submit" className="btn-primary">Guardar</button>
        </form>
      </div>

      <div className="card">
        <h3>Historial de Evaluaciones</h3>
        <table>
          <thead>
            <tr><th>Alumno</th><th>Asignatura</th><th>Nota</th><th>Fecha</th></tr>
          </thead>
          <tbody>
            {evaluaciones.map(ev => (
              <tr key={ev.id}>
                <td>{ev.alumno?.nombre} {ev.alumno?.apellido}</td>
                <td>{ev.asignatura?.nombre}</td>
                <td><strong>{ev.nota}</strong></td>
                <td>{ev.fecha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Evaluaciones;