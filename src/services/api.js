import axios from 'axios';
import { leerSesion, guardarSesion, borrarSesion } from './sesionStorage';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:8080') + '/api/v1';
const api = axios.create({ baseURL, timeout: 15000 });
export const acceso = axios.create({ baseURL: baseURL + '/auth', timeout: 15000 });

api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  if (sesion) config.headers.Authorization = 'Bearer ' + sesion.accessToken;
  return config;
});

let renovacion;
function renovar(sesion) {
  if (!renovacion) {
    renovacion = acceso.post('/refresh', { refreshToken: sesion.refreshToken })
      .then(({ data }) => {
        if (leerSesion()?.refreshToken === sesion.refreshToken) guardarSesion(data);
      })
      .catch((error) => {
        if (error.response?.status === 401 && leerSesion()?.refreshToken === sesion.refreshToken) borrarSesion();
        throw error;
      })
      .finally(() => { renovacion = null; });
  }
  return renovacion;
}

api.interceptors.response.use((respuesta) => respuesta, async (error) => {
  const original = error.config;
  const sesion = leerSesion();
  if (error.response?.status !== 401 || !sesion || !original || original.reintentada) throw error;
  original.reintentada = true;
  if (original.headers.Authorization === 'Bearer ' + sesion.accessToken) await renovar(sesion);
  if (leerSesion()?.username !== sesion.username) throw error;
  return api(original);
});

export function mensajeError(error) {
  if (!error.response) return 'No se pudo conectar con el servidor. Vuelve a intentar.';
  if (error.response.status === 403) return 'Tu perfil no tiene permiso para esta operación.';
  return error.response.data?.detail || 'No se pudo completar la operación. Revisa los datos.';
}

export async function cerrarSesion() {
  const actual = leerSesion();
  borrarSesion();
  if (actual) await acceso.post('/logout', { refreshToken: actual.refreshToken });
}

export default api;
