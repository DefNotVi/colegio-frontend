import client from './client';

export const getAlumnos = () => client.get('/alumnos');
export const getAsignaturas = () => client.get('/asignaturas');
export const getEvaluaciones = () => client.get('/evaluaciones');
export const getAsistencias = () => client.get('/asistencias');
export const getAnotaciones = () => client.get('/anotaciones');

export const postEvaluacion = (data) => client.post('/evaluaciones', {
  alumno: { id: Number(data.alumnoId) },
  asignatura: { id: Number(data.asignaturaId) },
  nota: parseFloat(data.nota),
  tipo: data.tipo,
  fecha: data.fecha
});

export const postAsistencia = (data) => client.post('/asistencias', {
  alumnoId: Number(data.alumnoId),
  fecha: data.fecha,
  presente: Boolean(data.presente),
  observacion: data.observacion
});

export const postAnotacion = (data) => client.post('/anotaciones', {
  alumnoId: Number(data.alumnoId),
  descripcion: data.descripcion,
  tipo: data.tipo,
  fecha: new Date().toISOString().split('T')[0]
});

export const deleteAnotacion = (id) => client.delete(`/anotaciones/${id}`);