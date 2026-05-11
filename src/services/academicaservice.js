import client from '../api/client';

// IMPORTANTE: El nombre debe ser exactamente getAlumnos
export const getAlumnos = async () => {
  try {
    const response = await client.get('/alumnos');
    return response.data;
  } catch (error) {
    console.error("Error al obtener alumnos:", error);
    throw error;
  }
};

// Si tienes getAsignaturas, también con export
export const getAsignaturas = async () => {
  try {
    const response = await client.get('/asignaturas');
    return response.data;
  } catch (error) {
    console.error("Error al obtener asignaturas:", error);
    throw error;
  }
};