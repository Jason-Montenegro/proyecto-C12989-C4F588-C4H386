import {
  ATRIBUTOS_HTML,
  EFECTOS_HUD,
  ERRORES,
  ESTADOS_FILA,
  ESTADOS_JUGADOR,
  IDS_PAGINA,
  TEXTOS,
} from "../constantes.js";
import { obtenerClasificacion } from "../reglas/puntaje.js";
import { crearFila, escribir, formatearTiempo } from "./formato.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").FilaClasificacion} FilaClasificacion */
/** @typedef {import("../tipos.js").Jugador} Jugador */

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
 * @property {HTMLElement} finalMejor
 * @property {HTMLTableSectionElement} tablaFinal
 */

/**
 * Lo que muestra una fila de la tabla de posiciones.
 * @typedef {object} FilaTabla
 * @property {string[]} textos Posición, nombre y estado.
 * @property {string} estado Valor de `ESTADOS_FILA`, para el CSS.
 * @property {boolean} esLocal `true` en la fila del jugador local.
 */

/**
 * Última tabla dibujada en cada `tbody`, para no rehacerla en cada cuadro.
 * @type {WeakMap<HTMLTableSectionElement, string>}
 */
const tablasDibujadas = new WeakMap();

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
    finalMejor: buscar(documento, ids.FINAL_MEJOR, HTMLElement),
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
 * Pinta el HUD a partir del estado, igual en solitario que en una sala.
 * Solo lee el estado.
 * @param {ElementosHud} elementos Elementos del HUD.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
export function renderizarHud(elementos, estado) {
  const clasificacion = obtenerClasificacion(estado);
  const local = estado.jugadores.find(
    (jugador) => jugador.id === estado.jugadorLocalId,
  );
  renderizarTabla(elementos.tablaPosiciones, clasificacion, estado);
  if (local) {
    renderizarJugador(elementos, local, clasificacion);
    escribir(elementos.tiempo, formatearTiempo(tiempoDe(local, estado)));
  }
}

/**
 * Llena la sección "Tu carrera" con los datos del jugador local.
 * @param {ElementosHud} elementos Elementos del HUD.
 * @param {Jugador} local Jugador de este dispositivo.
 * @param {FilaClasificacion[]} clasificacion Posiciones actuales.
 * @returns {void}
 */
function renderizarJugador(elementos, local, clasificacion) {
  const fila = clasificacion.find((actual) => actual.jugadorId === local.id);
  const efecto = describirEfecto(local);
  escribir(elementos.jugador, local.nombre);
  escribir(elementos.muertes, String(local.muertes));
  escribir(
    elementos.penalizacion,
    `${TEXTOS.PREFIJO_PENALIZACION}${formatearTiempo(local.penalizacionMs)}`,
  );
  escribir(elementos.efecto, TEXTOS.EFECTOS[efecto]);
  if (elementos.efecto.dataset.efecto !== efecto) {
    elementos.efecto.dataset.efecto = efecto;
  }
  escribir(
    elementos.posicion,
    fila
      ? TEXTOS.POSICION(fila.posicion, clasificacion.length)
      : TEXTOS.SIN_POSICION,
  );
  elementos.progreso.value = local.progreso;
}

/**
 * Tiempo de carrera del jugador: corre hasta que cruza la meta y ahí se
 * detiene, sin contar la penalización, que se muestra aparte.
 * @param {Jugador} jugador Jugador local.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {number} Milisegundos de carrera.
 */
function tiempoDe(jugador, estado) {
  return jugador.tiempoFinalMs === null
    ? estado.tiempoMs
    : jugador.tiempoFinalMs - jugador.penalizacionMs;
}

/**
 * Elige el efecto más importante que tiene el jugador en este momento.
 * @param {Jugador} jugador Jugador local.
 * @returns {string} Valor de `EFECTOS_HUD`.
 */
function describirEfecto(jugador) {
  if (jugador.estado === ESTADOS_JUGADOR.TERMINADO) {
    return EFECTOS_HUD.EN_META;
  }
  if (jugador.estado === ESTADOS_JUGADOR.MUERTO) {
    return EFECTOS_HUD.REAPARECIENDO;
  }
  if (jugador.impulsoMs > 0) {
    return EFECTOS_HUD.IMPULSO;
  }
  if (jugador.aturdidoMs > 0) {
    return EFECTOS_HUD.ATURDIDO;
  }
  return jugador.enTerrenoLento ? EFECTOS_HUD.LENTO : EFECTOS_HUD.NINGUNO;
}

/**
 * Dibuja la tabla de posiciones, solo si cambió algo desde el último cuadro.
 * @param {HTMLTableSectionElement} cuerpo `tbody` de la tabla.
 * @param {FilaClasificacion[]} clasificacion Posiciones actuales.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {void}
 */
function renderizarTabla(cuerpo, clasificacion, estado) {
  const filas = clasificacion.map((fila) => describirFila(fila, estado));
  const firma = JSON.stringify(filas);
  if (tablasDibujadas.get(cuerpo) === firma) {
    return;
  }
  tablasDibujadas.set(cuerpo, firma);
  cuerpo.replaceChildren(...filas.map(crearFilaTabla));
}

/**
 * Traduce una fila de la clasificación a lo que muestra la tabla.
 * @param {FilaClasificacion} fila Fila de la clasificación.
 * @param {EstadoJuego} estado Estado de la partida.
 * @returns {FilaTabla} Textos y marcas de la fila.
 */
function describirFila(fila, estado) {
  const jugador = estado.jugadores.find(({ id }) => id === fila.jugadorId);
  const estadoFila = jugador?.desconectado
    ? ESTADOS_FILA.DESCONECTADO
    : fila.estado;
  return {
    textos: [String(fila.posicion), fila.nombre, TEXTOS.ESTADOS[estadoFila]],
    estado: estadoFila,
    esLocal: fila.jugadorId === estado.jugadorLocalId,
  };
}

/**
 * Crea el `tr` de una fila, con su estado y la marca del jugador local.
 * @param {FilaTabla} fila Fila a crear.
 * @returns {HTMLTableRowElement} Fila lista para insertar.
 */
export function crearFilaTabla(fila) {
  const tr = crearFila(fila.textos);
  tr.dataset.estado = fila.estado;
  if (fila.esLocal) {
    tr.setAttribute(ATRIBUTOS_HTML.ACTUAL, ATRIBUTOS_HTML.VERDADERO);
  }
  return tr;
}
