import { Link } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FormularioHora from '../components/FormularioHora';
import { useSesion } from '../components/Sesion';

function SolicitarHora({ vinculada = false }) {
  const sesion = useSesion()?.sesion;
  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="TU PRÓXIMO PASO" titulo="Solicitar hora">
        <p>Elige una atención y cuéntanos qué fecha y jornada prefieres.</p>
      </EncabezadoPagina>
      <section className="panel-formulario">
        <h2>Prepara tu solicitud</h2>
        <p className="nota">Indica tu preferencia de atención. La clínica revisará tu solicitud antes de confirmar la hora.</p>
        <p className="ayuda-formulario">Todos los campos son obligatorios. Puedes revisar las opciones en nuestro <Link to="/productos">catálogo</Link>.</p>
        <FormularioHora correoCuenta={sesion?.rol === 'Cliente' ? sesion.username : ''} />
        {vinculada && <p><Link to="/cliente">Volver a mis solicitudes</Link></p>}
      </section>
    </main>
  );
}

export default SolicitarHora;
