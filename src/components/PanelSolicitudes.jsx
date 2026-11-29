import { useState } from 'react';
import { Table } from 'react-bootstrap';
import useConsulta from '../hooks/useConsulta';

function PanelSolicitudes() {
  const [seleccion, setSeleccion] = useState(null);
  const lista = useConsulta('/solicitudes');
  const detalle = useConsulta(seleccion ? '/solicitudes/' + seleccion : null);
  const solicitud = detalle.datos;

  return (
    <section>
      <h2>Solicitudes</h2>
      <p className="nota">Órdenes de atención recibidas desde Solicitar hora.</p>
      {(lista.error || detalle.error) && <p role="alert">{lista.error || detalle.error}</p>}
      <Table bordered responsive>
        <caption>Solicitudes de atención</caption>
        <thead><tr><th>Código</th><th>Servicio</th><th>Estado</th><th>Detalle</th></tr></thead>
        <tbody>
          {lista.datos?.map((fila) => (
            <tr key={fila.id}>
              <td>{fila.id}</td><td>{fila.servicio}</td><td>{fila.estado}</td>
              <td><button className="boton boton-secundario" type="button" onClick={() => setSeleccion(fila.id)}>Ver detalle {fila.id}</button></td>
            </tr>
          ))}
        </tbody>
      </Table>
      {lista.datos?.length === 0 && <p>Aún no hay solicitudes.</p>}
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
