import { Link } from 'react-router-dom';
import { inicioPorPerfil, useSesion } from './Sesion';

function PiePagina() {
  const { sesion } = useSesion();
  return (
    <footer>
      <div className="contenedor">
        <p className="marca-pie">NutriVida</p>
        <p>Asesoría nutricional personalizada · Temuco</p>
        <p>
          <Link to="/productos">Consultas y planes</Link> · <Link to="/blog">Nuestro blog</Link> ·{' '}
          <Link to="/contacto">Contacto</Link> · <Link to={sesion ? inicioPorPerfil[sesion.rol] : '/ingresar'}>Acceso</Link>
        </p>
        <p className="creditos">Proyecto académico DSY1104 · Christopher Villa y Bárbara Tolorza</p>
      </div>
    </footer>
  );
}

export default PiePagina;
