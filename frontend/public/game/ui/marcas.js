import { CLAVE_MEJOR_TIEMPO } from "../constantes.js";

/** @typedef {import("../tipos.js").Jugador} Jugador */

/**
 * Guarda en `localStorage` la mejor marca del jugador si la superó en esta
 * carrera, y la devuelve. Cada usuario tiene la suya, aunque compartan el
 * navegador. Si el navegador no permite guardar (modo privado, almacenamiento
 * bloqueado), devuelve la marca de esta carrera sin guardarla.
 * @param {Jugador} jugador Jugador local al terminar la carrera.
 * @returns {number|null} Mejor tiempo final en ms, o `null` si nunca llegó.
 */
export function registrarMejorTiempo(jugador) {
  const clave = `${CLAVE_MEJOR_TIEMPO}${jugador.nombre}`;
  const anterior = leerMarca(clave);
  const actual = jugador.tiempoFinalMs;
  if (actual === null || (anterior !== null && anterior <= actual)) {
    return anterior;
  }
  try {
    localStorage.setItem(clave, String(actual));
  } catch {
    // sin almacenamiento la marca solo dura esta carrera
  }
  return actual;
}

/**
 * Lee una marca guardada.
 * @param {string} clave Clave de `localStorage`.
 * @returns {number|null} La marca, o `null` si no hay una válida.
 */
function leerMarca(clave) {
  try {
    const guardada = Number(localStorage.getItem(clave));
    return guardada > 0 ? guardada : null;
  } catch {
    return null;
  }
}
