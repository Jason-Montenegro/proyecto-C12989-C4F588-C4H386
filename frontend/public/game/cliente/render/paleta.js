import { COLORES_RESPALDO, VARIABLES_CSS } from "../../constantes.js";

/**
 * Colores del render. Se leen de las variables CSS de la pista para que el
 * canvas use la misma paleta que el resto del sitio.
 * @typedef {object} Paleta
 * @property {string} asfalto
 * @property {string} asfaltoOscuro
 * @property {string} linea
 * @property {string} bordilloA
 * @property {string} bordilloB
 * @property {string} primario
 * @property {string} acento
 * @property {string} peligro
 * @property {string} texto
 * @property {string} fondo
 * @property {string} borde
 */

/** @type {WeakMap<HTMLCanvasElement, Paleta>} */
const paletas = new WeakMap();

/**
 * Devuelve la paleta del canvas; la lee del CSS solo la primera vez.
 * @param {HTMLCanvasElement} canvas Canvas de la pista.
 * @returns {Paleta} Colores del render.
 */
export function obtenerPaleta(canvas) {
  const guardada = paletas.get(canvas);
  if (guardada) {
    return guardada;
  }
  const paleta = leerPaleta(getComputedStyle(canvas));
  paletas.set(canvas, paleta);
  return paleta;
}

/**
 * Lee cada color de su variable CSS, con un color de respaldo.
 * @param {CSSStyleDeclaration} estilos Estilos calculados del canvas.
 * @returns {Paleta} Colores del render.
 */
function leerPaleta(estilos) {
  /**
   * @param {string} variable Nombre de la variable CSS.
   * @param {string} respaldo Color si la variable no existe.
   * @returns {string} Color leído.
   */
  const leer = (variable, respaldo) =>
    estilos.getPropertyValue(variable).trim() || respaldo;
  return {
    asfalto: leer(VARIABLES_CSS.ASFALTO, COLORES_RESPALDO.ASFALTO),
    asfaltoOscuro: leer(
      VARIABLES_CSS.ASFALTO_OSCURO,
      COLORES_RESPALDO.ASFALTO_OSCURO,
    ),
    linea: leer(VARIABLES_CSS.LINEA, COLORES_RESPALDO.LINEA),
    bordilloA: leer(VARIABLES_CSS.BORDILLO_A, COLORES_RESPALDO.BORDILLO_A),
    bordilloB: leer(VARIABLES_CSS.BORDILLO_B, COLORES_RESPALDO.BORDILLO_B),
    primario: leer(VARIABLES_CSS.PRIMARIO, COLORES_RESPALDO.PRIMARIO),
    acento: leer(VARIABLES_CSS.ACENTO, COLORES_RESPALDO.ACENTO),
    peligro: leer(VARIABLES_CSS.PELIGRO, COLORES_RESPALDO.PELIGRO),
    texto: leer(VARIABLES_CSS.TEXTO, COLORES_RESPALDO.TEXTO),
    fondo: leer(VARIABLES_CSS.FONDO, COLORES_RESPALDO.FONDO),
    borde: leer(VARIABLES_CSS.BORDE, COLORES_RESPALDO.BORDE),
  };
}
