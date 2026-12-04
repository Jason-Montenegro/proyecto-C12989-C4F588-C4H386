import {
  ALTO_VISTA,
  ANCHO_MUNDO,
  CANVAS,
  ERRORES,
  EVENTOS_DOM,
} from "../../constantes.js";

/**
 * Densidad máxima de píxeles del canvas. Muchos celulares tienen 3: dibujar
 * a 2 casi no se nota y redibuja menos de la mitad de píxeles por cuadro.
 */
const DENSIDAD_MAXIMA = 2;

/**
 * Obtiene el contexto 2D del canvas y mantiene su resolución nítida
 * (incluido `devicePixelRatio`) cada vez que cambia el tamaño de la ventana.
 * Después de esto, el resto del render dibuja siempre en coordenadas
 * lógicas de `ANCHO_MUNDO` × `ALTO_VISTA`.
 * @param {HTMLCanvasElement} canvas Canvas de la pista.
 * @param {AbortSignal} senal Quita el listener al terminar la partida.
 * @returns {CanvasRenderingContext2D} Contexto listo para dibujar.
 */
export function prepararCanvas(canvas, senal) {
  const contexto = canvas.getContext(CANVAS.CONTEXTO);
  if (!contexto) {
    throw new Error(ERRORES.SIN_CANVAS);
  }
  ajustarResolucion(canvas, contexto);
  window.addEventListener(
    EVENTOS_DOM.REDIMENSION,
    () => ajustarResolucion(canvas, contexto),
    {
      signal: senal,
    },
  );
  return contexto;
}

/**
 * Iguala los píxeles internos del canvas a los píxeles reales de pantalla
 * y escala el contexto para seguir usando coordenadas lógicas.
 * @param {HTMLCanvasElement} canvas Canvas de la pista.
 * @param {CanvasRenderingContext2D} contexto Contexto del canvas.
 * @returns {void}
 */
function ajustarResolucion(canvas, contexto) {
  const densidad = Math.min(window.devicePixelRatio || 1, DENSIDAD_MAXIMA);
  canvas.width = Math.round(canvas.clientWidth * densidad) || ANCHO_MUNDO;
  canvas.height = Math.round(canvas.clientHeight * densidad) || ALTO_VISTA;
  contexto.setTransform(
    canvas.width / ANCHO_MUNDO,
    0,
    0,
    canvas.height / ALTO_VISTA,
    0,
    0,
  );
  contexto.imageSmoothingEnabled = false;
}
