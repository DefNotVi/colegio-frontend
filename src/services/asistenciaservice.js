import client from '../api/client';

export const getAsistencias = async () => {
  try {
    const response = await client.get('/asistencias');
    return response.data;
  } catch (error) {
    console.error("Error al obtener asistencias:", error);
    throw error;
  }
};