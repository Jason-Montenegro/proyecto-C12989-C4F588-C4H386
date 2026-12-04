import { crearParticipantesLocales } from "../cliente/participantes.js";
import {
  CAUSAS_MUERTE,
  ESTADOS_JUGADOR,
  FASES,
  SPRITES,
} from "../constantes.js";
import { crearEstadoInicial } from "../estado.js";
import { CIRCUITO_1 } from "../mapas/circuito1.js";
import { calcularPenalizacion } from "../reglas/muerte.js";
import { actualizarProgreso } from "../reglas/puntaje.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").Jugador} Jugador */
/** @typedef {import("../tipos.js").Participante} Participante */

/**
 * Rivales ficticios del ejemplo: la carrera en solitario no tiene rivales,
 * pero la interfaz debe poder mostrar una sala con varios jugadores.
 * @type {Participante[]}
 */
const RIVALES_DE_EJEMPLO = ["Ana", "Beto", "Caro"].map((nombre) => ({
  id: `rival-${nombre.toLowerCase()}`,
  nombre,
  esHumano: true,
  sprite: SPRITES.JUGADOR_ROJO,
}));

/**
 * Estado de ejemplo para desarrollar y probar el render y la interfaz sin
 * depender de las reglas. Se ve abriendo `/ingame/?demo`.
 * @returns {EstadoJuego} Estado a mitad de carrera.
 */
export function crearEstadoEjemplo() {
  const estado = crearEstadoInicial(CIRCUITO_1, [
    ...crearParticipantesLocales(),
    ...RIVALES_DE_EJEMPLO,
  ]);
  estado.fase = FASES.EN_CARRERA;
  estado.tiempoMs = 42350;
  estado.camara.y = 1124;
  ubicarJugadoresDeEjemplo(estado.jugadores);
  actualizarProgreso(estado);
  return estado;
}

/**
 * Pone a cada jugador en uno de los casos que la interfaz debe mostrar:
 * - el jugador local con impulso y un destino;
 * - un rival dentro de terreno lento;
 * - un rival muerto esperando reaparecer, con penalización;
 * - un rival adelantado con dos muertes, aturdido tras reaparecer.
 * @param {Jugador[]} jugadores Jugadores de la partida (se modifican).
 * @returns {void}
 */
function ubicarJugadoresDeEjemplo([local, lento, muerto, adelantado]) {
  Object.assign(local, {
    x: 440,
    y: 1400,
    destino: { x: 470, y: 1600 },
    impulsoMs: 1200,
  });
  Object.assign(lento, { x: 300, y: 1200, enTerrenoLento: true });
  Object.assign(muerto, {
    estado: ESTADOS_JUGADOR.MUERTO,
    reaparicionMs: 600,
    muertes: 1,
    penalizacionMs: calcularPenalizacion(0, CAUSAS_MUERTE.BORDE),
  });
  Object.assign(adelantado, {
    x: 120,
    y: 1700,
    muertes: 2,
    aturdidoMs: 1200,
    penalizacionMs:
      calcularPenalizacion(0, CAUSAS_MUERTE.OBSTACULO) +
      calcularPenalizacion(1, CAUSAS_MUERTE.BORDE),
  });
}
