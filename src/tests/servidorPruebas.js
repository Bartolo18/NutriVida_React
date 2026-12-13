import { beforeEach, afterEach, vi } from 'vitest';
import api, { acceso } from '../services/api';
import { productos } from './datos/catalogo';
import { leerSesion } from '../services/sesionStorage';

export function prepararServidor() {
  const perfiles = ['Administrador', 'Vendedor', 'Cliente'];
  const correos = ['admin@duoc.cl', 'vendedor@duoc.cl', 'cliente@gmail.com'];
  beforeEach(() => {
    localStorage.clear();
    const cuentas = correos.map((correo, i) => ({
      id: i + 1, nombre: ['Camila', 'Diego', 'Andrea'][i], apellidos: ['Soto', 'Rojas', 'Muñoz'][i],
      correo, perfil: perfiles[i],
    }));
    const catalogo = productos.map((p) => ({ ...p, stock: 10 }));
    const solicitud = { id: 1, servicio: 'Primera consulta', nombre: 'Andrea Muñoz', correo: correos[2],
      jornada: 'Mañana', fecha: '2099-01-01', estado: 'Pendiente' };
    vi.spyOn(acceso, 'post').mockImplementation(async (ruta, datos) => {
      if (ruta === '/logout') return { status: 204 };
      if (ruta === '/register') {
        cuentas.push({ id: cuentas.length + 1, correo: datos.username, perfil: 'Cliente' });
        return { data: { username: datos.username, rol: 'Cliente', accessToken: 'acceso', refreshToken: 'renovacion' } };
      }
      const cuenta = cuentas.find((c) => c.correo === datos.username);
      if (!cuenta || datos.password !== 'nutrivida') throw { response: { status: 401 } };
      return { data: { username: cuenta.correo, rol: cuenta.perfil, accessToken: 'acceso', refreshToken: 'renovacion' } };
    });
    vi.spyOn(api, 'get').mockImplementation(async (ruta) => {
      if (ruta === '/auth/me') {
        const cuenta = cuentas.find((c) => c.correo === leerSesion()?.username);
        if (!cuenta) throw { response: { status: 401 } };
        return { data: cuenta };
      }
      if (ruta === '/productos') return { data: [...catalogo] };
      if (ruta === '/usuarios') return { data: [...cuentas] };
      if (ruta === '/solicitudes') return { data: [solicitud] };
      if (ruta === '/solicitudes/1') return { data: solicitud };
      if (ruta === '/solicitudes/mias') return { data: leerSesion()?.username === correos[2] ? [solicitud] : [] };
      const producto = catalogo.find((p) => ruta.toUpperCase() === '/PRODUCTOS/' + p.codigo);
      if (producto) return { data: producto };
      throw { response: { status: 404 } };
    });
    vi.spyOn(api, 'put').mockImplementation(async (ruta, datos) => {
      const registro = ruta.startsWith('/usuarios/')
        ? cuentas.find((c) => c.id === datos.id) : catalogo.find((p) => p.codigo === datos.codigo);
      Object.assign(registro, datos);
      return { data: registro };
    });
    vi.spyOn(api, 'post').mockResolvedValue({ data: { id: 1 } });
  });
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
}
