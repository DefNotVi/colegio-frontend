import React, { useEffect, useState, useContext } from 'react';
import { AlumnoContext } from '../context/AlumnoContext';
import { getAnotaciones, postAnotacion, deleteAnotacion } from '../api/services';

const Anotaciones = () => {
  const { alumnos } = useContext(AlumnoContext);
  const [anotaciones, setAnotaciones] = useState([]);
  const [form, setForm] = useState({ alumnoId: '', descripcion: '', tipo: 'Positiva' });

  const cargar = async () => {
    const res = await getAnotaciones();
    setAnotaciones(res.data);
  };

  useEffect(() => { cargar(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await postAnotacion(form);
    setForm({ alumnoId: '', descripcion: '', tipo: 'Positiva' });
    cargar();
  };

  const eliminar = async (id) => {
    if(window.confirm("¿Eliminar esta anotación?")) {
      await deleteAnotacion(id);
      cargar();
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Nueva Anotación</h2>
        <form onSubmit={handleSubmit} className="grid-form">
          <select value={form.alumnoId} onChange={e => setForm({...form, alumnoId: e.target.value})} required>
            <option value="">Alumno...</option>
            {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
          </select>
          <select value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})}>
            <option value="Positiva">Positiva 👍</option>
            <option value="Negativa">Negativa 👎</option>
          </select>
          <input placeholder="Descripción..." value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} required />
          <button type="submit" className="btn-primary">Guardar</button>
        </form>
      </div>

      <div className="card">
        <h3>Libro de Vida</h3>
        {anotaciones.map(an => (
          <div key={an.id} style={{padding: '1rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between'}}>
            <div>
              <strong>{alumnos.find(a => a.id == an.alumnoId)?.nombre}: </strong>
              <span>{an.descripcion}</span>
              <small style={{marginLeft: '10px', color: an.tipo === 'Positiva' ? 'green' : 'red'}}>({an.tipo})</small>
            </div>
            <button onClick={() => eliminar(an.id)} style={{background: 'none', color: 'red', padding: 0}}>Eliminar</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Anotaciones;