/* eslint-disable @typescript-eslint/no-unused-vars -- stub: los parámetros
   de renderizarHud son parte del contrato; quitar al implementarlo. */

import { ERRORES, IDS_PAGINA } from "../constantes.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */

/*
 * STUB PROVISIONAL (dueño: interfaz).
 * `crearHud` ya busca todos los ids del contrato; `renderizarHud` todavía
 * no pinta nada. Interfaz puede cambiar `ElementosHud` libremente: solo lo
 * usan sus propios módulos.
 */

/**
 * Referencias a los elementos del HUD, los overlays y el diálogo final.
 * @typedef {object} ElementosHud
 * @property {HTMLElement} jugador
 * @property {HTMLElement} tiempo
 * @property {HTMLElement} muertes
 * @property {HTMLElement} penalizacion
 * @property {HTMLElement} efecto
 * @property {HTMLElement} posicion
 * @property {HTMLProgressElement} progreso
 * @property {HTMLTableSectionElement} tablaPosiciones
 * @property {HTMLElement} overlayInicio
 * @property {HTMLElement} overlayCuenta
 * @property {HTMLElement} mensaje
 * @property {HTMLDialogElement} dialogoFinal
 * @property {HTMLElement} finalGanador
 * @property {HTMLElement} finalTiempo
 * @property {HTMLTableSectionElement} tablaFinal
 */

/**
 * Busca en la página todos los elementos que la interfaz actualiza.
 * @param {Document} documento Documento de la página ingame.
 * @returns {ElementosHud} Referencias a los elementos.
 */
export function crearHud(documento) {
  const ids = IDS_PAGINA;
  return {
    jugador: buscar(documento, ids.HUD_JUGADOR, HTMLElement),
    tiempo: buscar(documento, ids.HUD_TIEMPO, HTMLElement),
    muertes: buscar(documento, ids.HUD_MUERTES, HTMLElement),
    penalizacion: buscar(documento, ids.HUD_PENALIZACION, HTMLElement),
    efecto: buscar(documento, ids.HUD_EFECTO, HTMLElement),
    posicion: buscar(documento, ids.HUD_POSICION, HTMLElement),
    progreso: buscar(documento, ids.HUD_PROGRESO, HTMLProgressElement),
    tablaPosiciones: buscar(
      documento,
      ids.TABLA_POSICIONES,
      HTMLTableSectionElement,
    ),
    overlayInicio: buscar(documento, ids.OVERLAY_INICIO, HTMLElement),
    overlayCuenta: buscar(documento, ids.OVERLAY_CUENTA, HTMLElement),
    mensaje: buscar(documento, ids.MENSAJE, HTMLElement),
    dialogoFinal: buscar(documento, ids.DIALOGO_FINAL, HTMLDialogElement),
    finalGanador: buscar(documento, ids.FINAL_GANADOR, HTMLElement),
    finalTiempo: buscar(documento, ids.FINAL_TIEMPO, HTMLElement),
    tablaFinal: buscar(documento, ids.TABLA_FINAL, HTMLTableSectionElement),
  };
}

/**
 * Busca un elemento por id y comprueba que sea del tipo esperado.
 * @template {Element} T
 * @param {Document} documento Documento donde buscar.
 * @param {string} id Id del elemento.
 * @param {{new (): T, prototype: T}} tipo Clase esperada, p. ej. `HTMLDialogElement`.
 * @returns {T} El elemento encontrado.
 */
function buscar(documento, id, tipo) {
  const elemento = documento.getElementById(id);
  if (!(elemento instanceof tipo)) {
    throw new Error(ERRORES.FALTA_ELEMENTO(id));
  }
  return elemento;
}

/**
 * Pinta el HUD a partir del estado. Solo lee el estado.
 * @param {ElementosHud} elementos Elementos del HUD.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
export function renderizarHud(elementos, estado) {
  // Pendiente de interfaz: tiempo, muertes, penalización, efecto, posición,
  // progreso y tabla de posiciones.
}
