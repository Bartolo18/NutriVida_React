const CLAVE = 'nutrivida.sesion';

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion));
  window.dispatchEvent(new Event('sesion-nutrivida'));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE);
  window.dispatchEvent(new Event('sesion-nutrivida'));
}
