import { EVENTOS, IDS_PAGINA, MENSAJE_MS, TEXTOS } from "../constantes.js";
import { formatearTiempo } from "./formato.js";

/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */

/*
 * Muestra en `#mensaje-juego` lo que le pasa al jugador local: movimientos
 * rechazados (con su motivo), muertes con su penalización y la llegada a la
 * meta. En una sala, los rechazos los envía el servidor solo a quien movió.
 * Pendiente: sonidos.
 */

/** Temporizador que borra el mensaje actual. */
let borrarMensaje = 0;

/**
 * Da realimentación al jugador por los eventos de un cuadro.
 * Se llama en cada cuadro, aunque la lista venga vacía.
 * @param {EventoJuego[]} eventos Eventos del cuadro.
 * @param {EstadoJuego} estado Estado de la partida (solo lectura).
 * @returns {void}
 */
export function procesarEventos(eventos, estado) {
  const textos = eventos
    .filter((evento) => evento.jugadorId === estado.jugadorLocalId)
    .map(describirEvento)
    .filter((texto) => texto !== null);
  if (textos.length > 0) {
    mostrarMensaje(textos[textos.length - 1]);
  }
}

/**
 * Texto de un evento, o `null` si no merece un mensaje.
 * @param {EventoJuego} evento Evento del jugador local.
 * @returns {string|null} Mensaje para el jugador.
 */
function describirEvento(evento) {
  switch (evento.tipo) {
    case EVENTOS.ACCION_INVALIDA:
      return evento.datos?.motivo ? TEXTOS.RECHAZOS[evento.datos.motivo] : null;
    case EVENTOS.MUERTE:
      return TEXTOS.MUERTE(formatearTiempo(evento.datos?.penalizacionMs ?? 0));
    case EVENTOS.META:
      return TEXTOS.META;
    default:
      return null;
  }
}

/**
 * Escribe un mensaje y lo borra después de `MENSAJE_MS`.
 * @param {string} texto Mensaje para el jugador.
 * @returns {void}
 */
function mostrarMensaje(texto) {
  const elemento = document.getElementById(IDS_PAGINA.MENSAJE);
  if (!elemento) {
    return;
  }
  elemento.textContent = texto;
  clearTimeout(borrarMensaje);
  borrarMensaje = setTimeout(() => {
    elemento.textContent = "";
  }, MENSAJE_MS);
}
