import { useEffect, useState } from 'react';
import api, { mensajeError } from '../services/api';

export default function useConsulta(ruta, revision = 0) {
  const [consulta, setConsulta] = useState({});
  useEffect(() => {
    if (!ruta) return;
    const controlador = new AbortController();
    api.get(ruta, { signal: controlador.signal })
      .then(({ data }) => setConsulta({ ruta, revision, datos: data }))
      .catch((error) => {
        if (!controlador.signal.aborted) {
          setConsulta({ ruta, revision, error: mensajeError(error), estado: error.response?.status });
        }
      });
    return () => controlador.abort();
  }, [ruta, revision]);
  if (!ruta || consulta.ruta !== ruta || consulta.revision !== revision) return { cargando: Boolean(ruta) };
  return consulta;
}
