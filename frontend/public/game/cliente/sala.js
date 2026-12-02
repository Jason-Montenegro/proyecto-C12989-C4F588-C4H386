import { EVENTOS_SALA } from "../constantes.js";
import { moverObstaculos } from "../reglas/movimiento.js";

/** @typedef {import("../tipos.js").Accion} Accion */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */
/** @typedef {import("./bucle.js").Partida} Partida */

/**
 * Escucha la carrera del servidor. La primera que llega convierte la partida
 * en multijugador: desde ahí el estado solo lo cambia el servidor.
 * @param {Partida} partida Partida recién montada (se modifica).
 * @returns {void}
 */
export function conectarSala(partida) {
  const opciones = { signal: partida.senal };
  window.addEventListener(
    EVENTOS_SALA.CARRERA,
    (evento) => {
      const { estado, jugadorLocalId } = leerDetalle(evento);
      partida.enSala = true;
      partida.estado = { ...estado, jugadorLocalId };
    },
    opciones,
  );
  window.addEventListener(
    EVENTOS_SALA.ESTADO,
    (evento) => {
      if (partida.enSala) {
        const { jugadorLocalId } = partida.estado;
        Object.assign(partida.estado, leerDetalle(evento), { jugadorLocalId });
      }
    },
    opciones,
  );
  window.addEventListener(
    EVENTOS_SALA.EVENTOS,
    (evento) => {
      partida.eventosSala.push(...leerDetalle(evento));
    },
    opciones,
  );
  // la carrera pudo empezar antes de que cargara esta página
  window.dispatchEvent(new CustomEvent(EVENTOS_SALA.PEDIR_CARRERA));
}

/**
 * Datos que trae un evento de la sala.
 * @param {Event} evento Evento recibido.
 * @returns {CustomEvent["detail"]} Su contenido.
 */
function leerDetalle(evento) {
  return /** @type {CustomEvent} */ (evento).detail;
}

/**
 * Paso de una partida multijugador: envía los movimientos y ubica los
 * obstáculos móviles, que el servidor no manda. El resto de las acciones
 * (iniciar y reiniciar) las decide la sala.
 * @param {Partida} partida Partida en curso (se modifica).
 * @returns {EventoJuego[]} Eventos que llegaron del servidor.
 */
export function avanzarEnSala(partida) {
  partida.cola.vaciar().forEach(enviarMovimiento);
  moverObstaculos(partida.estado.mapa.obstaculos, partida.estado.tiempoMs);
  return partida.eventosSala.splice(0);
}

/**
 * Envía el destino de una acción "mover" y descarta las demás.
 * @param {Accion} accion Acción del jugador local.
 * @returns {void}
 */
function enviarMovimiento(accion) {
  if ("destino" in accion) {
    window.dispatchEvent(
      new CustomEvent(EVENTOS_SALA.MOVER, { detail: accion.destino }),
    );
  }
}
