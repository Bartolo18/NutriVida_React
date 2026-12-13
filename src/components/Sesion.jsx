import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { borrarSesion, leerSesion } from '../services/sesionStorage';

const SesionContexto = createContext(null);

export const inicioPorPerfil = {
  Administrador: '/administracion',
  Vendedor: '/vendedor',
  Cliente: '/cliente',
};

export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [verificando, setVerificando] = useState(() => Boolean(leerSesion()?.accessToken));
  const [error, setError] = useState('');

  useEffect(() => {
    let revision = 0;

    async function consultar() {
      const turno = ++revision;
      const guardada = leerSesion();
      setError('');
      if (!guardada?.accessToken) {
        setSesion(null);
        setVerificando(false);
        return;
      }
      setVerificando(true);
      try {
        const { data } = await api.get('/auth/me');
        if (turno !== revision) return;
        setSesion({ ...leerSesion(), username: data.correo, rol: data.perfil });
      } catch (e) {
        if (turno !== revision) return;
        setSesion(null);
        if ([401, 403].includes(e.response?.status)) borrarSesion();
        else setError('No pudimos verificar la sesión. Vuelve a cargar la página.');
      } finally {
        if (turno === revision) setVerificando(false);
      }
    }

    consultar();
    window.addEventListener('sesion-nutrivida', consultar);
    window.addEventListener('storage', consultar);
    return () => {
      revision++;
      window.removeEventListener('sesion-nutrivida', consultar);
      window.removeEventListener('storage', consultar);
    };
  }, []);

  return <SesionContexto.Provider value={{ sesion, verificando, error }}>{children}</SesionContexto.Provider>;
}

export function useSesion() {
  return useContext(SesionContexto);
}
