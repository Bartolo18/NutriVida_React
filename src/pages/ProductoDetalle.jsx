import { Link, Navigate, useParams } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import TarjetaProducto from '../components/TarjetaProducto';
import useConsulta from '../hooks/useConsulta';

function ProductoDetalle() {
  const { codigo } = useParams();
  const { datos: producto, cargando, error, estado } = useConsulta(
    '/productos/' + encodeURIComponent(codigo)
  );

  if (estado === 404) {
    return <Navigate to="/productos" replace />;
  }

  if (cargando || error) {
    return (
      <main className="contenedor">
        <p role="status">{error || 'Cargando atención…'}</p>
      </main>
    );
  }

  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="CONSULTAS Y PLANES" titulo="Detalle de la atención">
        <p>Los precios y las duraciones son referenciales.</p>
        <p><Link to="/productos">Volver al catálogo</Link></p>
      </EncabezadoPagina>
      <section className="detalle-producto">
        <TarjetaProducto producto={producto} />
      </section>
    </main>
  );
}

export default ProductoDetalle;