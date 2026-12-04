import { ETIQUETAS_HTML, FORMATO_TIEMPO, TEXTOS } from "../constantes.js";

/**
 * Da formato `mm:ss.cc` a una duración.
 * @param {number} ms Duración en milisegundos.
 * @returns {string} Duración con minutos, segundos y centésimas.
 */
export function formatearTiempo(ms) {
  const centesimas = Math.floor(ms / 10);
  const minutos = Math.floor(centesimas / 6000);
  const segundos = Math.floor((centesimas % 6000) / 100);
  const resto = centesimas % 100;
  return `${dosDigitos(minutos)}${FORMATO_TIEMPO.SEPARADOR_SEGUNDOS}${dosDigitos(segundos)}${FORMATO_TIEMPO.SEPARADOR_CENTESIMAS}${dosDigitos(resto)}`;
}

/**
 * @param {number} numero Entero de 0 a 99.
 * @returns {string} Número con dos dígitos.
 */
function dosDigitos(numero) {
  return String(numero).padStart(2, FORMATO_TIEMPO.RELLENO);
}

/**
 * Tiempo final legible, o el aviso de que no llegó.
 * @param {number|null} ms Tiempo final en milisegundos.
 * @returns {string} Texto para mostrar.
 */
export function describirTiempo(ms) {
  return ms === null ? TEXTOS.SIN_TIEMPO : formatearTiempo(ms);
}

/**
 * Cambia el texto de un elemento solo si es distinto, para no tocar la
 * página en cada cuadro cuando nada cambió.
 * @param {HTMLElement} elemento Elemento a actualizar.
 * @param {string} texto Texto nuevo.
 * @returns {void}
 */
export function escribir(elemento, texto) {
  if (elemento.textContent !== texto) {
    elemento.textContent = texto;
  }
}

/**
 * Crea una fila de tabla con una celda por texto.
 * @param {string[]} textos Contenido de cada celda, en orden.
 * @returns {HTMLTableRowElement} Fila lista para insertar.
 */
export function crearFila(textos) {
  const fila = document.createElement(ETIQUETAS_HTML.FILA);
  textos.forEach((texto) => {
    const celda = document.createElement(ETIQUETAS_HTML.CELDA);
    celda.textContent = texto;
    fila.append(celda);
  });
  return fila;
}
