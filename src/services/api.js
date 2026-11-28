import axios from 'axios';
import { leerSesion } from './sesionStorage';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:8080') + '/api/v1';
const api = axios.create({ baseURL, timeout: 15000 });
export const acceso = axios.create({ baseURL: baseURL + '/auth', timeout: 15000 });

api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  if (sesion) config.headers.Authorization = 'Bearer ' + sesion.accessToken;
  return config;
});

export function mensajeError(error) {
  if (!error.response) return 'No se pudo conectar con el servidor. Vuelve a intentar.';
  return error.response.data?.detail || 'No se pudo completar la operación. Revisa los datos.';
}

export default api;
