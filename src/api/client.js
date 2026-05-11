import axios from 'axios';

const client = axios.create({
  // El Gateway corre en el puerto 9000
  // Agregamos /api porque en el Gateway vimos que las rutas empiezan con /api
  baseURL: 'http://localhost:9000/api', 
  headers: {
    'Content-Type': 'application/json'
  }
});

export default client;