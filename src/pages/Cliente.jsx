import { Link } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import PanelSolicitudes from '../components/PanelSolicitudes';
import { useSesion } from '../components/Sesion';
import { cerrarSesion } from '../services/api';

export default function Cliente() {
  const { sesion } = useSesion();
  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="NUTRIVIDA" titulo="Mi cuenta">
        <p>Cliente · {sesion.username}</p>
      </EncabezadoPagina>
      <div className="menu-gestion">
        <Link className="boton" to="/cliente/solicitar-hora">Solicitar una hora</Link>
        <Link className="boton boton-secundario" to="/productos">Ver catálogo</Link>
        <button className="boton boton-secundario" type="button" onClick={() => cerrarSesion().catch(() => {})}>Salir</button>
      </div>
      <PanelSolicitudes propias />
    </main>
  );
}
