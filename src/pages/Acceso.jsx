import { Link, Navigate, useNavigate } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FormularioAcceso from '../components/FormularioAcceso';
import { inicioPorPerfil, useSesion } from '../components/Sesion';

export default function Acceso() {
  const navegar = useNavigate();
  const { sesion, verificando } = useSesion();
  if (verificando) return <p className="contenedor" role="status">Comprobando sesión...</p>;
  if (sesion) return <Navigate to={inicioPorPerfil[sesion.rol]} replace />;

  return (
    <main className="contenedor">
      <EncabezadoPagina etiqueta="NUTRIVIDA" titulo="Acceso por perfil">
        <p>Ingresa con tu cuenta para ver las opciones de tu perfil.</p>
      </EncabezadoPagina>
      <section className="panel-formulario">
        <h2>Ingresar</h2>
        <FormularioAcceso onIngresar={(cuenta) => navegar(inicioPorPerfil[cuenta.rol], { replace: true })} />
        <p><Link to="/registro">Crear una cuenta de cliente</Link></p>
        <h3>Cuentas de prueba</h3>
        <ul className="cuentas-prueba">
          <li>Administrador: admin@duoc.cl</li>
          <li>Vendedor: vendedor@duoc.cl</li>
          <li>Cliente: cliente@gmail.com</li>
        </ul>
        <p className="nota">Contraseña de demostración: <strong>nutrivida</strong>.</p>
      </section>
    </main>
  );
}
