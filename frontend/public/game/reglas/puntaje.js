import { ESTADOS_JUGADOR, EVENTOS } from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */
/** @typedef {import("../tipos.js").FilaClasificacion} FilaClasificacion */

/*
 * STUB PROVISIONAL (dueño: flujo de carrera e interfaz).
 * `revisarMeta` y `actualizarProgreso` ya funcionan para poder terminar la
 * carrera; se pueden conservar o reescribir.
 */

/**
 * Marca como "terminado" a quien cruza la meta y fija su tiempo final
 * (tiempo de carrera + penalización).
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {EventoJuego[]} Un evento "meta" por cada jugador que llega.
 */
export function revisarMeta(estado) {
  return estado.jugadores
    .filter(
      (jugador) =>
        jugador.estado === ESTADOS_JUGADOR.CORRIENDO &&
        jugador.y >= estado.mapa.metaY,
    )
    .map((jugador) => {
      jugador.estado = ESTADOS_JUGADOR.TERMINADO;
      jugador.destino = null;
      jugador.tiempoFinalMs = estado.tiempoMs + jugador.penalizacionMs;
      return { tipo: EVENTOS.META, jugadorId: jugador.id };
    });
}

/**
 * Calcula el progreso de cada jugador hacia la meta (de 0 a 1).
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @returns {void}
 */
export function actualizarProgreso(estado) {
  estado.jugadores.forEach((jugador) => {
    jugador.progreso = Math.min(Math.max(jugador.y / estado.mapa.metaY, 0), 1);
  });
}

/**
 * Calcula la tabla de posiciones a partir del estado; no se guarda.
 * Primero van los que llegaron a la meta, por menor tiempo final, y luego
 * el resto, por mayor progreso.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {FilaClasificacion[]} Filas ordenadas de la primera posición a la última.
 */
export function obtenerClasificacion(estado) {
  return [...estado.jugadores]
    .sort(compararPosiciones)
    .map((jugador, indice) => ({
      posicion: indice + 1,
      jugadorId: jugador.id,
      nombre: jugador.nombre,
      estado: jugador.estado,
      progreso: jugador.progreso,
      tiempoFinalMs: jugador.tiempoFinalMs,
    }));
}

/**
 * Criterio de orden de la clasificación.
 * @param {import("../tipos.js").Jugador} primero Un jugador.
 * @param {import("../tipos.js").Jugador} segundo Otro jugador.
 * @returns {number} Negativo si `primero` va antes que `segundo`.
 */
function compararPosiciones(primero, segundo) {
  if (primero.tiempoFinalMs !== null && segundo.tiempoFinalMs !== null) {
    return primero.tiempoFinalMs - segundo.tiempoFinalMs;
  }
  if (primero.tiempoFinalMs !== null) {
    return -1;
  }
  if (segundo.tiempoFinalMs !== null) {
    return 1;
  }
  return segundo.progreso - primero.progreso;
}
