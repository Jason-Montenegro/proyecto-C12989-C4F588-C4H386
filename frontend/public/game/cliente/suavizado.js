import { ESTADOS_JUGADOR, FASES } from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").Jugador} Jugador */
/** @typedef {import("../tipos.js").Vector2} Vector2 */

/** Ms en que se corrige cerca de dos tercios de la diferencia. */
const CONSTANTE_SUAVIZADO_MS = 100;

/** Diferencias mayores (por ejemplo, reaparecer) se corrigen de golpe. */
const DESVIO_MAXIMO = 120;

/** Igual que `DESVIO_MAXIMO`, para el reloj de la carrera. */
const DESVIO_MAXIMO_MS = 1000;

/**
 * Lo que este cliente mostraba justo antes de un cambio.
 * @typedef {object} Mostrado
 * @property {number} tiempoMs
 * @property {number} camaraY
 * @property {Jugador[]} jugadores
 */

/**
 * Diferencia entre lo que se mostraba y lo que dice el servidor. Se
 * corrige poco a poco para que la imagen no salte.
 * @typedef {object} Desvio
 * @property {number} tiempoMs
 * @property {number} camaraY
 * @property {Map<string, Vector2>} jugadores Por id de jugador.
 */

/**
 * Desvío vacío, para una carrera que empieza.
 * @returns {Desvio} Sin diferencias.
 */
export function crearDesvio() {
  return { tiempoMs: 0, camaraY: 0, jugadores: new Map() };
}

/**
 * Guarda lo que se está mostrando, antes de cambiar el estado.
 * @param {EstadoJuego} estado Estado actual.
 * @returns {Mostrado} Valores que se ven en pantalla.
 */
export function recordarMostrado(estado) {
  return {
    tiempoMs: estado.tiempoMs,
    camaraY: estado.camara.y,
    jugadores: estado.jugadores,
  };
}

/**
 * Se llama justo después de copiar el estado del servidor: deja en pantalla
 * lo que se mostraba y anota la diferencia, que `corregirDesvio` quita en
 * los siguientes cuadros. El servidor sigue decidiendo: solo cambia cuándo
 * se ve su corrección.
 * @param {EstadoJuego} estado Estado con los datos del servidor (se modifica).
 * @param {Mostrado} mostrado Lo que se veía antes de copiarlo.
 * @param {Desvio} desvio Desvío de la partida (se modifica).
 * @returns {void}
 */
export function anotarDesvio(estado, mostrado, desvio) {
  desvio.jugadores.clear();
  if (estado.fase !== FASES.EN_CARRERA) {
    desvio.tiempoMs = 0;
    desvio.camaraY = 0;
    return;
  }
  // el reloj y la cámara solo conservan diferencias hacia adelante
  desvio.tiempoMs = adelanto(
    mostrado.tiempoMs,
    estado.tiempoMs,
    DESVIO_MAXIMO_MS,
  );
  estado.tiempoMs += desvio.tiempoMs;
  desvio.camaraY = adelanto(mostrado.camaraY, estado.camara.y, DESVIO_MAXIMO);
  estado.camara.y += desvio.camaraY;
  estado.jugadores.forEach((jugador) =>
    anotarJugador(jugador, mostrado.jugadores, desvio.jugadores),
  );
}

/**
 * Cuánto iba adelantado lo mostrado respecto al servidor.
 * @param {number} mostrado Valor en pantalla.
 * @param {number} servidor Valor del servidor.
 * @param {number} maximo Si se pasa, se corrige de golpe.
 * @returns {number} El adelanto, o 0 si no hay que conservarlo.
 */
function adelanto(mostrado, servidor, maximo) {
  const diferencia = mostrado - servidor;
  return diferencia > 0 && diferencia <= maximo ? diferencia : 0;
}

/**
 * Deja al jugador donde se veía, si seguía corriendo y está cerca.
 * @param {Jugador} jugador Jugador según el servidor (se modifica).
 * @param {Jugador[]} anteriores Jugadores como se veían.
 * @param {Map<string, Vector2>} desvios Desvíos por jugador (se modifica).
 * @returns {void}
 */
function anotarJugador(jugador, anteriores, desvios) {
  const anterior = anteriores.find((otro) => otro.id === jugador.id);
  const corrian = [anterior?.estado, jugador.estado].every(
    (estado) => estado === ESTADOS_JUGADOR.CORRIENDO,
  );
  if (!anterior || !corrian) {
    return;
  }
  const diferencia = { x: anterior.x - jugador.x, y: anterior.y - jugador.y };
  if (Math.hypot(diferencia.x, diferencia.y) > DESVIO_MAXIMO) {
    return;
  }
  jugador.x = anterior.x;
  jugador.y = anterior.y;
  desvios.set(jugador.id, diferencia);
}

/**
 * Quita una parte del desvío en cada cuadro. El reloj y la cámara nunca
 * retroceden: como mucho se frenan hasta alcanzar al servidor.
 * @param {EstadoJuego} estado Estado ya predicho este cuadro (se modifica).
 * @param {Mostrado} antes Lo que se mostraba al empezar el cuadro.
 * @param {Desvio} desvio Desvío de la partida (se modifica).
 * @param {number} dtMs Tiempo del cuadro.
 * @returns {void}
 */
export function corregirDesvio(estado, antes, desvio, dtMs) {
  const fraccion = 1 - Math.exp(-dtMs / CONSTANTE_SUAVIZADO_MS);
  const avanceReloj = Math.max(estado.tiempoMs - antes.tiempoMs, 0);
  const reloj = Math.min(desvio.tiempoMs * fraccion, avanceReloj);
  estado.tiempoMs -= reloj;
  desvio.tiempoMs -= reloj;
  const avanceCamara = Math.max(estado.camara.y - antes.camaraY, 0);
  const camara = Math.min(desvio.camaraY * fraccion, avanceCamara);
  estado.camara.y -= camara;
  desvio.camaraY -= camara;
  estado.jugadores.forEach((jugador) =>
    corregirJugador(jugador, desvio.jugadores.get(jugador.id), fraccion),
  );
}

/**
 * Acerca un jugador a la posición del servidor.
 * @param {Jugador} jugador Jugador (se modifica).
 * @param {Vector2|undefined} resto Desvío que le queda (se modifica).
 * @param {number} fraccion Parte del desvío que se quita.
 * @returns {void}
 */
function corregirJugador(jugador, resto, fraccion) {
  if (!resto) {
    return;
  }
  const paso = { x: resto.x * fraccion, y: resto.y * fraccion };
  jugador.x -= paso.x;
  jugador.y -= paso.y;
  resto.x -= paso.x;
  resto.y -= paso.y;
}
