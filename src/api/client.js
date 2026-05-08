import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:9000/api', // Prefijo /api/ para el Gateway
  headers: {
    'Content-Type': 'application/json'
  }
});

export default client;