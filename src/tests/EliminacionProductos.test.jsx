import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import api from '../services/api'
import { guardarSesion } from '../services/sesionStorage'
import Administracion from '../pages/Administracion'
import { prepararServidor } from './servidorPruebas'

prepararServidor()

function prepararEliminacion(codigo) {
  let productos = [{ codigo, nombre: 'Atencion de prueba', precio: 35000, stock: 1, grupo: 'consultas' }]
  api.get.mockImplementation(async () => ({ data: [...productos] }))
  const eliminar = vi.spyOn(api, 'delete').mockImplementation(async () => {
    productos = []
    return { status: 204 }
  })
  const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)
  guardarSesion({ username: 'admin@duoc.cl', rol: 'Administrador', accessToken: 'acceso', refreshToken: 'renovacion' })
  render(<MemoryRouter><Administracion /></MemoryRouter>)
  return { user: userEvent.setup(), eliminar, confirmar }
}

describe('Eliminacion segura de productos', () => {
  it('elimina un producto valido usando su ruta y actualiza el listado', async () => {
    const { user, eliminar, confirmar } = prepararEliminacion('CN001')
    await user.click(await screen.findByRole('button', { name: 'Eliminar CN001' }))
    expect(confirmar).toHaveBeenCalledTimes(1)
    expect(eliminar).toHaveBeenCalledExactlyOnceWith('/productos/CN001')
    expect(await screen.findByText('Producto eliminado.')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Eliminar CN001' })).not.toBeInTheDocument())
  })

  it('conserva el producto si el administrador cancela la confirmacion', async () => {
    const { user, eliminar, confirmar } = prepararEliminacion('CN001')
    confirmar.mockReturnValue(false)
    await user.click(await screen.findByRole('button', { name: 'Eliminar CN001' }))
    expect(eliminar).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Eliminar CN001' })).toBeInTheDocument()
  })

  it.each([
    '../usuarios/1',
    '..',
    'CN001?accion=eliminar',
    'CN001#usuarios',
    '%2e%2e%2fusuarios',
    '//otro.example/usuarios',
  ])('rechaza el codigo manipulado recibido del catalogo: %s', async (codigo) => {
    const { user, eliminar, confirmar } = prepararEliminacion(codigo)
    await user.click(await screen.findByRole('button', { name: 'Eliminar ' + codigo }))
    expect(eliminar).not.toHaveBeenCalled()
    expect(confirmar).not.toHaveBeenCalled()
    expect(await screen.findByText('No se pudo eliminar: código de producto inválido.')).toBeInTheDocument()
  })
})
