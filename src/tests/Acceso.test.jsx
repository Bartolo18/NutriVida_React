import { prepararServidor } from './servidorPruebas'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { acceso } from '../services/api'
import { leerSesion } from '../services/sesionStorage'
import FormularioAcceso from '../components/FormularioAcceso'
import Administracion from '../pages/Administracion'

async function ingresar(user, correo) {
  await user.type(screen.getByLabelText('Correo'), correo)
  await user.type(screen.getByLabelText('Contraseña'), 'nutrivida')
  await user.click(screen.getByRole('button', { name: 'Ingresar' }))
}

prepararServidor()

describe('Acceso y permisos de cada perfil', () => {
  it('CP-09: rechaza una contraseña incorrecta sin ejecutar onIngresar', async () => {
    const user = userEvent.setup()
    const onIngresar = vi.fn()
    render(<FormularioAcceso onIngresar={onIngresar} />)

    await user.type(screen.getByLabelText('Correo'), 'admin@duoc.cl')
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta')
    await user.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('Correo o contraseña incorrectos. Revisa las cuentas de prueba.')).toBeInTheDocument()
    expect(onIngresar).not.toHaveBeenCalled()
  })

  it('CP-10: entrega el perfil de administrador al ingresar con la cuenta válida', async () => {
    const user = userEvent.setup()
    const onIngresar = vi.fn()
    render(<FormularioAcceso onIngresar={onIngresar} />)

    await ingresar(user, 'admin@duoc.cl')

    expect(onIngresar).toHaveBeenCalledTimes(1)
    expect(onIngresar).toHaveBeenCalledWith(expect.objectContaining({ username: 'admin@duoc.cl', rol: 'Administrador' }))
  })

  it('CP-11: muestra las herramientas de usuarios y nuevos productos al administrador', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'admin@duoc.cl')

    expect(await screen.findByRole('button', { name: 'Nuevo producto' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Usuarios' }))
    expect(screen.getByRole('button', { name: 'Nuevo usuario' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Salir' }))
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nuevo usuario' })).not.toBeInTheDocument()
  })

  it('CP-12: permite consultar al vendedor sin mostrar herramientas exclusivas del administrador', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'vendedor@duoc.cl')

    expect(await screen.findByRole('button', { name: 'Solicitudes' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Usuarios' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nuevo producto' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Solicitudes' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('CP-16: el cliente accede a la vista pública sin herramientas de gestión', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'cliente@gmail.com')

    expect(await screen.findByRole('button', { name: 'Salir' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/productos')
    expect(screen.queryByRole('button', { name: 'Ingresar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Productos' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Usuarios' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Solicitudes' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nuevo producto' })).not.toBeInTheDocument()
  })

  it('CP-17: carga un producto para editarlo y muestra el nuevo precio en el listado', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'admin@duoc.cl')
    await user.click(await screen.findByRole('button', { name: 'Editar CN001' }))
    expect(screen.getByLabelText('Nombre')).toHaveValue('Primera consulta nutricional')
    expect(screen.getByLabelText('Precio')).toHaveValue(35000)
    expect(screen.getByLabelText('Stock')).toHaveValue(10)

    // Primero se revisan los números precargados; después se prueba un cambio de un peso.
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Precio'))
    await user.type(screen.getByLabelText('Precio'), '35001')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Volver al listado' }))

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(await screen.findByText('$35.001')).toBeInTheDocument()
  })

  it('CP-18: carga un usuario para editarlo y muestra los cambios al volver', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'admin@duoc.cl')
    await user.click(screen.getByRole('button', { name: 'Usuarios' }))
    await user.click(await screen.findByRole('button', { name: 'Editar Diego' }))
    expect(screen.getByLabelText('Nombre')).toHaveValue('Diego')
    expect(screen.getByLabelText('Apellidos')).toHaveValue('Rojas')
    expect(screen.getByLabelText('Correo')).toHaveValue('vendedor@duoc.cl')
    expect(screen.getByLabelText('Perfil')).toHaveValue('Vendedor')

    await user.clear(screen.getByLabelText('Correo'))
    await user.type(screen.getByLabelText('Correo'), 'camila@gmail.com')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Volver al listado' }))

    expect(await screen.findByText('camila@gmail.com')).toBeInTheDocument()
  })

  it('CP-19: el vendedor abre el detalle de una solicitud registrada', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Administracion /></MemoryRouter>)

    await ingresar(user, 'vendedor@duoc.cl')
    await user.click(screen.getByRole('button', { name: 'Solicitudes' }))
    await user.click(await screen.findByRole('button', { name: 'Ver detalle 1' }))
    expect(await screen.findByRole('heading', { name: '1 · Primera consulta' })).toBeInTheDocument()
    expect(screen.getByText(/Paciente: Andrea Muñoz/)).toBeInTheDocument()
  })
})

it('cierra la sesión local aunque el servidor no responda', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><Administracion /></MemoryRouter>)
  await ingresar(user, 'admin@duoc.cl')
  const salir = await screen.findByRole('button', { name: 'Salir' })
  acceso.post.mockRejectedValueOnce(new Error('Sin conexión'))
  await user.click(salir)
  expect(leerSesion()).toBeNull()
  expect(await screen.findByRole('button', { name: 'Ingresar' })).toBeInTheDocument()
  expect(screen.getByText(/El servidor no pudo confirmar el cierre/)).toBeInTheDocument()
})
