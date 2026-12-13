import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import App from '../App';
import api, { acceso } from '../services/api';
import { guardarSesion, leerSesion } from '../services/sesionStorage';
import { prepararServidor } from './servidorPruebas';

prepararServidor();

function abrir(ruta, username, rol) {
  if (username) guardarSesion({ username, rol, accessToken: 'acceso', refreshToken: 'renovacion' });
  return render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

it('redirecciona una ruta protegida al ingreso cuando no hay sesión', async () => {
  abrir('/administracion');
  expect(await screen.findByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Nuevo producto' })).not.toBeInTheDocument();
});

it('valida el perfil con el servidor y envía al vendedor a No autorizado', async () => {
  abrir('/administracion', 'vendedor@duoc.cl', 'Administrador');
  expect(await screen.findByRole('heading', { name: 'No autorizado' })).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith('/auth/me');
  expect(screen.queryByRole('button', { name: 'Nuevo producto' })).not.toBeInTheDocument();
  expect(within(screen.getByRole('navigation', { name: 'Menú principal' })).getByText('Panel de vendedor')).toBeInTheDocument();
});

it('registra un cliente desde su pantalla y abre sus solicitudes', async () => {
  const user = userEvent.setup();
  abrir('/registro');
  await user.type(screen.getByLabelText('Correo'), 'clienteexamen@gmail.com');
  await user.type(screen.getByLabelText('Contraseña'), 'nutrivida');
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  expect(acceso.post).toHaveBeenCalledWith('/register', { username: 'clienteexamen@gmail.com', password: 'nutrivida' });
  expect(await screen.findByRole('heading', { name: 'Mis solicitudes' })).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith('/solicitudes/mias', expect.objectContaining({ signal: expect.any(AbortSignal) }));
});

it('el cliente vuelve a ver el estado de sus solicitudes tras verificar la sesión guardada', async () => {
  abrir('/cliente', 'cliente@gmail.com', 'Cliente');
  expect(await screen.findByText('Pendiente')).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith('/auth/me');
  expect(screen.queryByRole('button', { name: 'Eliminar 1' })).not.toBeInTheDocument();
});

it('una sesión rechazada por el servidor deja de abrir las rutas de gestión', async () => {
  api.get.mockRejectedValueOnce({ response: { status: 401 } });
  abrir('/administracion', 'admin@duoc.cl', 'Administrador');
  expect(await screen.findByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
  expect(leerSesion()).toBeNull();
});

it('solo administración muestra las acciones de gestión de solicitudes', async () => {
  const user = userEvent.setup();
  vi.spyOn(api, 'put').mockResolvedValue({ data: { id: 1, estado: 'Confirmada' } });
  abrir('/administracion', 'admin@duoc.cl', 'Administrador');
  await user.click(await screen.findByRole('button', { name: 'Solicitudes' }));
  await user.click(await screen.findByRole('button', { name: 'Confirmar 1' }));
  expect(api.put).toHaveBeenCalledWith('/solicitudes/1/estado', { estado: 'Confirmada' });
  expect(await screen.findByText('Estado actualizado: Confirmada.')).toBeInTheDocument();
});
