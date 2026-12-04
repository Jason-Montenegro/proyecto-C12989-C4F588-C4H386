import { ID_JUGADOR_LOCAL, SPRITES, TEXTOS } from "../constantes.js";

/** @typedef {import("../tipos.js").Participante} Participante */

/**
 * Participantes de una carrera en solitario: solo el jugador de este
 * dispositivo, que corre contra el tiempo.
 * @param {string} [nombreJugador] Nombre del usuario con sesión iniciada.
 * @returns {Participante[]} Lista con el jugador local.
 */
export function crearParticipantesLocales(nombreJugador) {
  return [
    {
      id: ID_JUGADOR_LOCAL,
      nombre: nombreJugador || TEXTOS.NOMBRE_POR_DEFECTO,
      esHumano: true,
      sprite: SPRITES.JUGADOR_AZUL,
    },
  ];
}
