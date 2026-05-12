import React, { useEffect, useState, useContext } from 'react';
import { AlumnoContext } from '../context/AlumnoContext';
import { getAsistencias, postAsistencia } from '../api/services';

const Asistencias = () => {
  const { alumnos } = useContext(AlumnoContext);
  const [asistencias, setAsistencias] = useState([]);
  const [form, setForm] = useState({ 
    alumnoId: '', 
    presente: true, 
    fecha: new Date().toISOString().split('T')[0],
    observacion: ''
  });

  const cargarAsistencias = async () => {
    try {
      const res = await getAsistencias();
      setAsistencias(res.data);
    } catch (e) { console.error("Error al cargar asistencias", e); }
  };

  useEffect(() => {
    cargarAsistencias();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await postAsistencia(form);
      setForm({ ...form, alumnoId: '', observacion: '' });
      cargarAsistencias();
      alert("✅ Asistencia registrada correctamente");
    } catch (err) { alert("❌ Error al registrar asistencia"); }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Control de Asistencia</h2>
        <form onSubmit={handleSave} className="grid-form">
          <div>
            <label>Alumno</label>
            <select value={form.alumnoId} onChange={e => setForm({...form, alumnoId: e.target.value})} required>
              <option value="">Seleccionar...</option>
              {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
            </select>
          </div>
          <div>
            <label>Estado</label>
            <select value={form.presente} onChange={e => setForm({...form, presente: e.target.value === "true"})}>
              <option value="true">Presente ✅</option>
              <option value="false">Ausente ❌</option>
            </select>
          </div>
          <div>
            <label>Fecha</label>
            <input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary">Registrar</button>
        </form>
      </div>

      <div className="card">
        <h3>Historial Reciente</h3>
        <table>
          <thead>
            <tr><th>Alumno</th><th>Estado</th><th>Fecha</th></tr>
          </thead>
          <tbody>
            {asistencias.map(as => (
              <tr key={as.id}>
                <td>{alumnos.find(al => al.id == as.alumnoId)?.nombre || "Alumno #" + as.alumnoId}</td>
                <td>
                  <span className="badge" style={{background: as.presente ? '#dcfce7' : '#fee2e2', color: as.presente ? 'green' : 'red'}}>
                    {as.presente ? 'Presente' : 'Ausente'}
                  </span>
                </td>
                <td>{as.fecha}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Asistencias;