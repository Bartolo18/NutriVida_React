import api, { mensajeError } from '../services/api';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form } from 'react-bootstrap';
import CampoFormulario from './CampoFormulario';
import useConsulta from '../hooks/useConsulta';
import { nombreValido, correoValido, fechaFutura } from '../utils/validaciones';

function FormularioHora({ solicitud, volver, alGuardar, correoCuenta = '' }) {
  const [revision, setRevision] = useState(0);
  const { datos: productos = [], error: errorCatalogo } = useConsulta('/productos', revision);
  const [resultado, setResultado] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    mode: 'onChange',
    defaultValues: {
      nombre: solicitud?.nombre || '', correo: solicitud?.correo || correoCuenta,
      servicio: solicitud?.codigoProducto || '', fecha: solicitud?.fecha || '', jornada: solicitud?.jornada || '',
    },
  });

  async function enviarSolicitud(datos) {
    try {
      const { servicio, ...preferencias } = datos;
      const cuerpo = { ...preferencias, correo: correoCuenta || preferencias.correo, codigoProducto: servicio };
      if (solicitud) await api.put('/solicitudes/' + solicitud.id, cuerpo);
      const data = solicitud || (await api.post('/solicitudes', cuerpo)).data;
      if (alGuardar) {
        alGuardar(solicitud ? 'Cambios guardados.' : 'Solicitud N° ' + data.id + ' registrada.');
        return;
      }
      reset();
      setRevision((n) => n + 1);
      setResultado(`Solicitud N° ${data.id} registrada. La hora está pendiente de confirmación.`);
    } catch (error) {
      setResultado(mensajeError(error));
    }
  }

  return (
    <Form noValidate onChange={() => setResultado('')} onSubmit={handleSubmit(enviarSolicitud, () => setResultado(''))}>
      <CampoFormulario id="nombreHora" etiqueta="Nombre completo" error={errors.nombre?.message}>
        <Form.Control type="text" maxLength={100} aria-describedby="nombreHora-error" {...register('nombre', {
          validate: (valor) => (nombreValido(valor) && valor.length <= 100) || 'Escribe un nombre usando solo letras, espacios o guiones (máximo 100 caracteres).',
        })} />
      </CampoFormulario>
      <CampoFormulario id="correoHora" etiqueta="Correo electrónico" ayuda="Usa un correo de duoc.cl, profesor.duoc.cl o gmail.com." error={errors.correo?.message}>
        <Form.Control type="email" maxLength={100} readOnly={Boolean(correoCuenta)}
          value={correoCuenta || undefined} aria-describedby="correoHora-ayuda correoHora-error" {...register('correo', {
            validate: (valor) => correoValido(correoCuenta || valor) || 'Usa @duoc.cl, @profesor.duoc.cl o @gmail.com (máx. 100).',
          })} />
      </CampoFormulario>
      {errorCatalogo && <p role="alert">{errorCatalogo}</p>}
      <CampoFormulario id="servicioHora" etiqueta="Atención que te interesa" error={errors.servicio?.message}>
        <Form.Select aria-describedby="servicioHora-error" {...register('servicio', { required: 'Selecciona un servicio nutricional.' })}>
          <option value="">Selecciona una atención</option>
          {productos.map((producto) => (
            <option key={producto.codigo} value={producto.codigo} disabled={producto.stock === 0 && producto.codigo !== solicitud?.codigoProducto}>
              {producto.nombre}{producto.stock === 0 ? ' (sin cupos)' : ''}
            </option>
          ))}
        </Form.Select>
      </CampoFormulario>
      <CampoFormulario id="fechaHora" etiqueta="Fecha preferida" error={errors.fecha?.message}>
        <Form.Control type="date" aria-describedby="fechaHora-error" {...register('fecha', {
          validate: (valor) => fechaFutura(valor) || 'Selecciona una fecha futura.',
        })} />
      </CampoFormulario>
      <CampoFormulario id="jornadaHora" etiqueta="Jornada preferida" error={errors.jornada?.message}>
        <Form.Select aria-describedby="jornadaHora-error" {...register('jornada', { required: 'Selecciona una jornada.' })}>
          <option value="">Selecciona una jornada</option><option>Mañana</option><option>Tarde</option>
        </Form.Select>
      </CampoFormulario>
      <button className="boton" type="submit" disabled={isSubmitting}>{solicitud ? 'Guardar cambios' : 'Enviar solicitud'}</button>{' '}
      {volver && <button className="boton boton-secundario" type="button" onClick={volver}>Volver al listado</button>}
      <p className="resultado" role="status">{resultado}</p>
    </Form>
  );
}

export default FormularioHora;
