import {
  ETIQUETAS_HTML,
  FASES,
  FORMATO_TIEMPO,
  TEXTOS,
} from "../constantes.js";
import { obtenerClasificacion } from "../reglas/puntaje.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("./hud.js").ElementosHud} ElementosHud */

/*
 * STUB PROVISIONAL (dueño: interfaz).
 * Oculta el overlay de inicio cuando la partida sale de "esperando" y abre
 * el diálogo final cuando la carrera termina.
 * Pendiente: overlay de la cuenta regresiva.
 */

/**
 * Muestra u oculta los overlays según la fase. Solo lee el estado.
 * @param {ElementosHud} elementos Elementos de la interfaz.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
export function renderizarOverlays(elementos, estado) {
  elementos.overlayInicio.hidden = estado.fase !== FASES.ESPERANDO;
  actualizarDialogoFinal(elementos, estado);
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
 * Escribe el ganador, el tiempo del jugador local y las posiciones finales.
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
  elementos.finalGanador.textContent = ganador
    ? ganador.nombre
    : TEXTOS.SIN_GANADOR;
  elementos.finalTiempo.textContent = describirTiempo(
    local?.tiempoFinalMs ?? null,
  );

  const filas = obtenerClasificacion(estado).map((fila) => {
    const tr = document.createElement(ETIQUETAS_HTML.FILA);
    [String(fila.posicion), fila.nombre, describirTiempo(fila.tiempoFinalMs)]
      .map((texto) => {
        const td = document.createElement(ETIQUETAS_HTML.CELDA);
        td.textContent = texto;
        return td;
      })
      .forEach((td) => tr.append(td));
    return tr;
  });
  elementos.tablaFinal.replaceChildren(...filas);
}

/**
 * Tiempo final legible, o el aviso de que no llegó.
 * @param {number|null} ms Tiempo final en milisegundos.
 * @returns {string} Texto para mostrar.
 */
function describirTiempo(ms) {
  return ms === null ? TEXTOS.SIN_TIEMPO : formatearTiempo(ms);
}

/**
 * Da formato `mm:ss.cc` a una duración.
 * @param {number} ms Duración en milisegundos.
 * @returns {string} Duración con minutos, segundos y centésimas.
 */
export function formatearTiempo(ms) {
  const centesimas = Math.floor(ms / 10);
  const minutos = Math.floor(centesimas / 6000);
  const segundos = Math.floor((centesimas % 6000) / 100);
  const resto = centesimas % 100;
  return `${dosDigitos(minutos)}${FORMATO_TIEMPO.SEPARADOR_SEGUNDOS}${dosDigitos(segundos)}${FORMATO_TIEMPO.SEPARADOR_CENTESIMAS}${dosDigitos(resto)}`;
}

/**
 * @param {number} numero Entero de 0 a 99.
 * @returns {string} Número con dos dígitos.
 */
function dosDigitos(numero) {
  return String(numero).padStart(2, FORMATO_TIEMPO.RELLENO);
}
