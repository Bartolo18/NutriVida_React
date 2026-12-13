import { useState } from 'react';
import { Table } from 'react-bootstrap';
import useConsulta from '../hooks/useConsulta';
import FormularioHora from './FormularioHora';
import api, { mensajeError } from '../services/api';

function PanelSolicitudes({ gestion = false, propias = false }) {
  const [seleccion, setSeleccion] = useState(null);
  const [edicion, setEdicion] = useState(null);
  const [revision, setRevision] = useState(0);
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const ruta = propias ? '/solicitudes/mias' : '/solicitudes';
  const lista = useConsulta(ruta, revision);
  const detalle = useConsulta(seleccion ? ruta + '/' + seleccion : null, revision);
  const solicitud = detalle.datos;

  function actualizar(mensaje) {
    setEdicion(null);
    setSeleccion(null);
    setRevision((n) => n + 1);
    setAviso(mensaje);
  }

  async function cambiarEstado(id, estado) {
    setEnviando(true);
    try {
      await api.put('/solicitudes/' + id + '/estado', { estado });
      actualizar('Estado actualizado: ' + estado + '.');
    } catch (e) {
      setAviso(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar la solicitud ' + id + '?')) return;
    setEnviando(true);
    try {
      await api.delete('/solicitudes/' + id);
      actualizar('Solicitud eliminada.');
    } catch (e) {
      setAviso(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  }

  if (edicion) return (
    <section className="panel-formulario">
      <h2>{edicion.id ? 'Editar solicitud ' + edicion.id : 'Nueva solicitud'}</h2>
      <FormularioHora solicitud={edicion.id ? edicion : null} alGuardar={actualizar} volver={() => setEdicion(null)} />
    </section>
  );

  return (
    <section>
      <h2>{propias ? 'Mis solicitudes' : 'Solicitudes'}</h2>
      <p className="nota">{propias ? 'Consulta el estado de las horas solicitadas desde tu cuenta.' : 'Solicitudes de atención recibidas desde Solicitar hora.'}</p>
      {aviso && <p role="status">{aviso}</p>}
      {(lista.error || detalle.error) && <p role="alert">{lista.error || detalle.error}</p>}
      <Table bordered responsive>
        <caption>Solicitudes de atención</caption>
        <thead><tr><th>Código</th><th>Servicio</th><th>Estado</th><th>Detalle</th>{gestion && <th>Acciones</th>}</tr></thead>
        <tbody>
          {lista.datos?.map((fila) => (
            <tr key={fila.id}>
              <td>{fila.id}</td><td>{fila.servicio}</td><td>{fila.estado}</td>
              <td><button className="boton boton-secundario" type="button" onClick={() => setSeleccion(fila.id)}>Ver detalle {fila.id}</button></td>
              {gestion && <td>
                {fila.estado === 'Pendiente' && <>
                  <button className="boton boton-secundario" type="button" onClick={() => setEdicion(fila)}>Editar {fila.id}</button>{' '}
                  <button className="boton boton-secundario" type="button" disabled={enviando} onClick={() => cambiarEstado(fila.id, 'Confirmada')}>Confirmar {fila.id}</button>{' '}
                  <button className="boton boton-secundario" type="button" disabled={enviando} onClick={() => cambiarEstado(fila.id, 'Rechazada')}>Rechazar {fila.id}</button>{' '}
                </>}
                {['Pendiente', 'Confirmada'].includes(fila.estado) &&
                  <button className="boton boton-secundario" type="button" disabled={enviando} onClick={() => cambiarEstado(fila.id, 'Cancelada')}>Cancelar {fila.id}</button>}{' '}
                <button className="boton boton-secundario" type="button" disabled={enviando} onClick={() => eliminar(fila.id)}>Eliminar {fila.id}</button>
              </td>}
            </tr>
          ))}
        </tbody>
      </Table>
      {lista.datos?.length === 0 && <p>Aún no hay solicitudes.</p>}
      {gestion && <button className="boton" type="button" onClick={() => setEdicion({})}>Nueva solicitud</button>}
      {solicitud && (
        <div className="detalle-solicitud destacado">
          <h3>{solicitud.id} · {solicitud.servicio}</h3>
          <p>Paciente: {solicitud.nombre}. Correo: {solicitud.correo}.</p>
          <p>Fecha preferida: {solicitud.fecha}. Jornada: {solicitud.jornada}. Estado: {solicitud.estado}.</p>
        </div>
      )}
    </section>
  );
}

export default PanelSolicitudes;
