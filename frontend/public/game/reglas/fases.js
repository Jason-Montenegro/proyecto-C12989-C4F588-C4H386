import {
  ESTADOS_JUGADOR,
  EVENTOS,
  FASES,
  TIEMPO_LIMITE_MS,
} from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */

/*
 * STUB PROVISIONAL (dueño: flujo de carrera e interfaz).
 * Cubre lo mínimo para jugar una carrera completa:
 * - "iniciar" salta directo a "enCarrera", sin cuenta regresiva;
 * - el reloj de carrera avanza;
 * - la carrera termina cuando todos los humanos conectados cruzan la meta o
 *   se cumple TIEMPO_LIMITE_MS, y entonces fija ganadorId y emite "victoria".
 * Pendiente: cuenta regresiva con evento "cuenta" por segundo y evento
 * "inicio" al terminarla. Al quitar los bots, quitar también `esHumano` de
 * `carreraTerminada`.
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
  estado.fase = FASES.EN_CARRERA;
  return [{ tipo: EVENTOS.INICIO }];
}

/**
 * Avanza la fase de la partida y su reloj. La llama `actualizarEstado` en
 * cada paso, en cualquier fase, antes de simular la pista.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @param {number} dtMs Tiempo del paso.
 * @returns {EventoJuego[]} Eventos de fase ("cuenta", "inicio", "victoria").
 */
export function actualizarFases(estado, dtMs) {
  if (estado.fase !== FASES.EN_CARRERA) {
    return [];
  }
  estado.tiempoMs += dtMs;
  return carreraTerminada(estado) ? terminarCarrera(estado) : [];
}

/**
 * Indica si la carrera ya terminó: todos los humanos conectados cruzaron la
 * meta o se acabó el tiempo. Los bots no cuentan, porque nunca llegan.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {boolean} `true` si hay que cerrar la carrera.
 */
function carreraTerminada(estado) {
  const activos = estado.jugadores.filter(
    (jugador) => jugador.esHumano && !jugador.desconectado,
  );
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
