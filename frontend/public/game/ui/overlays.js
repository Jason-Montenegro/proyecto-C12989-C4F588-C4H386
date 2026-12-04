import { FASES, TEXTOS } from "../constantes.js";
import { obtenerClasificacion } from "../reglas/puntaje.js";
import { describirTiempo, escribir, formatearTiempo } from "./formato.js";
import { crearFilaTabla } from "./hud.js";
import { registrarMejorTiempo } from "./marcas.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("./hud.js").ElementosHud} ElementosHud */

/*
 * Oculta el overlay de inicio cuando la partida sale de "esperando" y abre
 * el diálogo final cuando la carrera termina. Los botones del diálogo los
 * pone React (`AccionesResultados`), porque dependen de la sala. Durante la
 * cuenta regresiva muestra los segundos que faltan.
 */

/**
 * Muestra u oculta los overlays según la fase. Solo lee el estado.
 * @param {ElementosHud} elementos Elementos de la interfaz.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
export function renderizarOverlays(elementos, estado) {
  elementos.overlayInicio.hidden = estado.fase !== FASES.ESPERANDO;
  actualizarCuenta(elementos.overlayCuenta, estado);
  actualizarDialogoFinal(elementos, estado);
}

/**
 * Muestra sobre la pista los segundos que faltan para la salida.
 * @param {HTMLElement} overlay Overlay de la cuenta regresiva.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
function actualizarCuenta(overlay, estado) {
  const enCuenta = estado.fase === FASES.CUENTA_REGRESIVA;
  if (overlay.hidden === enCuenta) {
    overlay.hidden = !enCuenta;
  }
  if (enCuenta) {
    escribir(overlay, String(Math.ceil(estado.cuentaMs / 1000)));
  }
}

/**
 * Abre el diálogo final al terminar la carrera y lo cierra cuando la
 * partida sale de "terminada" (por ejemplo, al jugar de nuevo).
 * @param {ElementosHud} elementos Elementos de la interfaz.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
function actualizarDialogoFinal(elementos, estado) {
  const dialogo = elementos.dialogoFinal;
  if (estado.fase === FASES.TERMINADA && !dialogo.open) {
    llenarDialogoFinal(elementos, estado);
    dialogo.showModal();
  } else if (estado.fase !== FASES.TERMINADA && dialogo.open) {
    dialogo.close();
  }
}

/**
 * Escribe el ganador, el tiempo y la mejor marca del jugador local, y las
 * posiciones finales.
 * @param {ElementosHud} elementos Elementos de la interfaz.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
function llenarDialogoFinal(elementos, estado) {
  const ganador = estado.jugadores.find(
    (jugador) => jugador.id === estado.ganadorId,
  );
  const local = estado.jugadores.find(
    (jugador) => jugador.id === estado.jugadorLocalId,
  );
  const mejor = local ? registrarMejorTiempo(local) : null;
  elementos.finalGanador.textContent = ganador
    ? ganador.nombre
    : TEXTOS.SIN_GANADOR;
  elementos.finalTiempo.textContent = describirTiempo(
    local?.tiempoFinalMs ?? null,
  );
  elementos.finalMejor.textContent =
    mejor === null ? TEXTOS.SIN_MARCA : formatearTiempo(mejor);
  llenarTablaFinal(elementos.tablaFinal, estado);
}

/**
 * Escribe las posiciones finales, con el tiempo de cada uno y la fila del
 * jugador local resaltada.
 * @param {HTMLTableSectionElement} cuerpo `tbody` de la tabla final.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
function llenarTablaFinal(cuerpo, estado) {
  const filas = obtenerClasificacion(estado).map((fila) =>
    crearFilaTabla({
      textos: [
        String(fila.posicion),
        fila.nombre,
        describirTiempo(fila.tiempoFinalMs),
      ],
      estado: fila.estado,
      esLocal: fila.jugadorId === estado.jugadorLocalId,
    }),
  );
  cuerpo.replaceChildren(...filas);
}
