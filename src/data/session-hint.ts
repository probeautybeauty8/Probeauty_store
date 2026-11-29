/**
 * Dónde guarda cada motor la sesión del panel en el navegador, y una pista rápida de si hay una.
 * La pista sirve para no mostrar el formulario de inicio de sesión a quien ya entró (el panel la confirma).
 */
export const SESSION_STORAGE_KEY = 'pb-sesion';
export const DEMO_SESSION_KEY = 'pb-demo-sesion';

export function hasSessionHint(): boolean {
  try {
    return !!(localStorage.getItem(SESSION_STORAGE_KEY) || localStorage.getItem(DEMO_SESSION_KEY));
  } catch {
    return false;
  }
}
