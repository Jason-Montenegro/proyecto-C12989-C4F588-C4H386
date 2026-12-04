import {
  CUENTA_REGRESIVA_MS,
  ESTADOS_JUGADOR,
  EVENTOS,
  FASES,
  TIEMPO_LIMITE_MS,
} from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */

/*
 * Ciclo de una carrera:
 * - "iniciar" abre una cuenta regresiva de CUENTA_REGRESIVA_MS, con un
 *   evento "cuenta" por segundo y el evento "inicio" al terminarla;
 * - durante "enCarrera" el reloj avanza;
 * - la carrera termina cuando todos los jugadores conectados cruzan la meta
 *   o se cumple TIEMPO_LIMITE_MS, y entonces fija ganadorId y emite
 *   "victoria".
 */

/**
 * Arranca la partida desde la fase "esperando". La llama `aplicarAccion`
 * con la acción "iniciar".
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {EventoJuego[]} Eventos del arranque.
 */
export function iniciarCarrera(estado) {
  if (estado.fase !== FASES.ESPERANDO) {
    return [];
  }
  estado.fase = FASES.CUENTA_REGRESIVA;
  estado.cuentaMs = CUENTA_REGRESIVA_MS;
  return [contarSegundo(estado.cuentaMs)];
}

/**
 * Avanza la fase de la partida y su reloj. La llama `actualizarEstado` en
 * cada paso, en cualquier fase, antes de simular la pista.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @param {number} dtMs Tiempo del paso.
 * @returns {EventoJuego[]} Eventos de fase ("cuenta", "inicio", "victoria").
 */
export function actualizarFases(estado, dtMs) {
  if (estado.fase === FASES.CUENTA_REGRESIVA) {
    return avanzarCuenta(estado, dtMs);
  }
  if (estado.fase !== FASES.EN_CARRERA) {
    return [];
  }
  estado.tiempoMs += dtMs;
  return carreraTerminada(estado) ? terminarCarrera(estado) : [];
}

/**
 * Descuenta la cuenta regresiva. Mientras dura, nadie se mueve, ni el reloj
 * ni la cámara avanzan: así todos llegan a ver la pista antes de la salida,
 * también desde un celular que tarda en cargar la página.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @param {number} dtMs Tiempo del paso.
 * @returns {EventoJuego[]} "cuenta" al cambiar de segundo, "inicio" al final.
 */
function avanzarCuenta(estado, dtMs) {
  const antes = Math.ceil(estado.cuentaMs / 1000);
  estado.cuentaMs = Math.max(0, estado.cuentaMs - dtMs);
  if (estado.cuentaMs === 0) {
    estado.fase = FASES.EN_CARRERA;
    return [{ tipo: EVENTOS.INICIO }];
  }
  return Math.ceil(estado.cuentaMs / 1000) < antes
    ? [contarSegundo(estado.cuentaMs)]
    : [];
}

/**
 * Evento "cuenta" con los segundos que faltan.
 * @param {number} cuentaMs Ms que faltan de la cuenta regresiva.
 * @returns {EventoJuego} Evento "cuenta".
 */
function contarSegundo(cuentaMs) {
  return {
    tipo: EVENTOS.CUENTA,
    datos: { segundos: Math.ceil(cuentaMs / 1000) },
  };
}

/**
 * Indica si la carrera ya terminó: todos los jugadores conectados cruzaron
 * la meta o se acabó el tiempo.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {boolean} `true` si hay que cerrar la carrera.
 */
function carreraTerminada(estado) {
  const activos = estado.jugadores.filter((jugador) => !jugador.desconectado);
  // si todos perdieron la conexión a la vez, se espera a que alguien vuelva
  const llegaron =
    activos.length > 0 &&
    activos.every((jugador) => jugador.estado === ESTADOS_JUGADOR.TERMINADO);
  return llegaron || estado.tiempoMs >= TIEMPO_LIMITE_MS;
}

/**
 * Cierra la carrera: pasa a "terminada" y elige como ganador a quien llegó
 * a la meta con el menor tiempo final.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {EventoJuego[]} Evento "victoria", con el ganador si lo hay.
 */
function terminarCarrera(estado) {
  estado.fase = FASES.TERMINADA;
  const ganador = estado.jugadores
    .filter((jugador) => jugador.tiempoFinalMs !== null)
    .reduce(
      (mejor, jugador) =>
        !mejor || jugador.tiempoFinalMs < mejor.tiempoFinalMs ? jugador : mejor,
      /** @type {import("../tipos.js").Jugador|null} */ (null),
    );
  estado.ganadorId = ganador ? ganador.id : null;
  return ganador
    ? [{ tipo: EVENTOS.VICTORIA, jugadorId: ganador.id }]
    : [{ tipo: EVENTOS.VICTORIA }];
}
