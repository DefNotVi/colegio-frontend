import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAlumnos, getAnotaciones, getAsistencias } from '../api/services';
import '../App.css';

const Inicio = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ alumnos: 0, anotaciones: 0, asistencias: 0 });

  useEffect(() => {
    const precargar = async () => {
      try {
        const [al, an, as] = await Promise.all([
          getAlumnos(), getAnotaciones(), getAsistencias()
        ]);
        setStats({
          alumnos: al.data.length,
          anotaciones: an.data.length,
          asistencias: as.data.length
        });
      } catch (e) { console.log("Despertando servicios..."); }
    };
    precargar();
  }, []);

  return (
    <div className="page-container">
      <div className="header-section">
        <h1>Panel de Control</h1>
        <p>Bienvenido al Sistema de Gestión Colegio O'Higgins</p>
      </div>

      <div className="modern-form" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '40px' }}>
        <div className="card" style={{textAlign: 'center'}}>
          <h2 style={{justifyContent: 'center'}}>👥 {stats.alumnos}</h2>
          <p>Alumnos</p>
        </div>
        <div className="card" style={{textAlign: 'center'}}>
          <h2 style={{justifyContent: 'center'}}>📝 {stats.anotaciones}</h2>
          <p>Anotaciones</p>
        </div>
        <div className="card" style={{textAlign: 'center'}}>
          <h2 style={{justifyContent: 'center'}}>📅 {stats.asistencias}</h2>
          <p>Asistencias</p>
        </div>
      </div>

      <div className="modern-form">
        <button className="btn-gradient" onClick={() => navigate('/asistencias')}>Ir a Asistencias</button>
        <button className="btn-gradient" onClick={() => navigate('/anotaciones')}>Ir a Anotaciones</button>
        <button className="btn-gradient" onClick={() => navigate('/evaluaciones')}>Ir a Evaluaciones</button>
      </div>
    </div>
  );
};

export default Inicio;