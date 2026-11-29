import { TIEMPO_LIMITE_MS } from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */

/*
 * STUB PROVISIONAL (dueño: flujo de carrera e interfaz).
 * Cubre lo mínimo para jugar una carrera completa:
 * - "iniciar" salta directo a "enCarrera", sin cuenta regresiva;
 * - el reloj de carrera avanza;
 * - la carrera termina cuando el jugador local cruza la meta o se cumple
 *   TIEMPO_LIMITE_MS, y entonces fija ganadorId y emite "victoria".
 * Pendiente: cuenta regresiva con evento "cuenta" por segundo y evento
 * "inicio" al terminarla. Cuando se quiten los bots, la carrera debe
 * terminar cuando todos los participantes lleguen a la meta (o se acabe
 * el tiempo), no solo el jugador local.
 */

/**
 * Arranca la partida desde la fase "esperando". La llama `aplicarAccion`
 * con la acción "iniciar".
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {EventoJuego[]} Eventos del arranque.
 */
export function iniciarCarrera(estado) {
  if (estado.fase !== "esperando") {
    return [];
  }
  estado.fase = "enCarrera";
  return [{ tipo: "inicio" }];
}

/**
 * Avanza la fase de la partida y su reloj. La llama `actualizarEstado` en
 * cada paso, en cualquier fase, antes de simular la pista.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @param {number} dtMs Tiempo del paso.
 * @returns {EventoJuego[]} Eventos de fase ("cuenta", "inicio", "victoria").
 */
export function actualizarFases(estado, dtMs) {
  if (estado.fase !== "enCarrera") {
    return [];
  }
  estado.tiempoMs += dtMs;
  return carreraTerminada(estado) ? terminarCarrera(estado) : [];
}

/**
 * Indica si la carrera ya terminó: el jugador local cruzó la meta o se
 * acabó el tiempo.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {boolean} `true` si hay que cerrar la carrera.
 */
function carreraTerminada(estado) {
  const local = estado.jugadores.find(
    (jugador) => jugador.id === estado.jugadorLocalId,
  );
  return local?.estado === "terminado" || estado.tiempoMs >= TIEMPO_LIMITE_MS;
}

/**
 * Cierra la carrera: pasa a "terminada" y elige como ganador a quien llegó
 * a la meta con el menor tiempo final.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {EventoJuego[]} Evento "victoria", con el ganador si lo hay.
 */
function terminarCarrera(estado) {
  estado.fase = "terminada";
  const ganador = estado.jugadores
    .filter((jugador) => jugador.tiempoFinalMs !== null)
    .reduce(
      (mejor, jugador) =>
        !mejor || jugador.tiempoFinalMs < mejor.tiempoFinalMs ? jugador : mejor,
      /** @type {import("../tipos.js").Jugador|null} */ (null),
    );
  estado.ganadorId = ganador ? ganador.id : null;
  return ganador
    ? [{ tipo: "victoria", jugadorId: ganador.id }]
    : [{ tipo: "victoria" }];
}
