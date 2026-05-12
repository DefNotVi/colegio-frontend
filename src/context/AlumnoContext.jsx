import React, { createContext, useState, useEffect } from 'react';
import { getAlumnos } from '../api/services';

export const AlumnoContext = createContext();

export const AlumnoProvider = ({ children }) => {
  const [alumnos, setAlumnos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarAlumnos = async () => {
    try {
      const res = await getAlumnos();
      setAlumnos(res.data);
    } catch (e) {
      console.error("Error cargando alumnos (posible suspensión de servicio):", e);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarAlumnos();
  }, []);

  return (
    <AlumnoContext.Provider value={{ alumnos, cargando, actualizarAlumnos: cargarAlumnos }}>
      {children}
    </AlumnoContext.Provider>
  );
};