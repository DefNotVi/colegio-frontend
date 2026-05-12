import axios from 'axios';

// Vite usa import.meta.env para acceder a las variables
const baseURL = import.meta.env.VITE_API_URL;

const client = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default client;