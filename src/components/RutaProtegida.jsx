import { Navigate } from 'react-router-dom';
import { useSesion } from './Sesion';

export default function RutaProtegida({ perfiles, children }) {
  const { sesion, verificando, error } = useSesion();
  if (verificando) return <p className="contenedor" role="status">Comprobando sesión...</p>;
  if (error) return <p className="contenedor" role="alert">{error}</p>;
  if (!sesion) return <Navigate to="/ingresar" replace />;
  if (!perfiles.includes(sesion.rol)) return <Navigate to="/no-autorizado" replace />;
  return children;
}
