import {
  CANTIDAD_BOTS,
  ID_JUGADOR_LOCAL,
  PREFIJOS_ID,
  SPRITES,
  TEXTOS,
} from "../constantes.js";

/** @typedef {import("../tipos.js").Participante} Participante */

/**
 * Participantes de una partida local: el jugador de este dispositivo y
 * `CANTIDAD_BOTS` rivales controlados por la computadora.
 * @param {string} [nombreJugador] Nombre del usuario con sesión iniciada.
 * @returns {Participante[]} Lista de participantes, el humano primero.
 */
export function crearParticipantesLocales(nombreJugador) {
  return [
    {
      id: ID_JUGADOR_LOCAL,
      nombre: nombreJugador || TEXTOS.NOMBRE_POR_DEFECTO,
      esHumano: true,
      sprite: SPRITES.JUGADOR_AZUL,
    },
    ...Array.from({ length: CANTIDAD_BOTS }, (_, indice) => crearBot(indice)),
  ];
}

/**
 * Crea un bot numerado desde 1.
 * @param {number} indice Posición del bot, empezando en 0.
 * @returns {Participante} Bot rival.
 */
function crearBot(indice) {
  const numero = indice + 1;
  return {
    id: `${PREFIJOS_ID.BOT}${numero}`,
    nombre: `${TEXTOS.PREFIJO_BOT}${numero}`,
    esHumano: false,
    sprite: SPRITES.JUGADOR_ROJO,
  };
}
