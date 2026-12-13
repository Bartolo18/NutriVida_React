import { Link } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';

export default function NoAutorizado() {
  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="NUTRIVIDA" titulo="No autorizado">
        <p>Tu perfil no tiene permiso para entrar a esta página.</p>
      </EncabezadoPagina>
      <Link to="/">Volver al inicio</Link>
    </main>
  );
}
