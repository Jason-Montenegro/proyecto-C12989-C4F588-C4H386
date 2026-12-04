import { ESTADOS_JUGADOR, EVENTOS_SALA, FASES } from "../constantes.js";
import { aplicarAccion } from "../reglas/acciones.js";
import { avanzarCamara } from "../reglas/camara.js";
import { resolverColisiones } from "../reglas/colisiones.js";
import { moverJugador, moverObstaculos } from "../reglas/movimiento.js";
import { actualizarProgreso } from "../reglas/puntaje.js";
import {
  anotarDesvio,
  corregirDesvio,
  crearDesvio,
  recordarMostrado,
} from "./suavizado.js";

/** @typedef {import("../tipos.js").Accion} Accion */
/** @typedef {import("../tipos.js").EstadoJuego} EstadoJuego */
/** @typedef {import("../tipos.js").EventoJuego} EventoJuego */
/** @typedef {import("../tipos.js").Vector2} Vector2 */
/** @typedef {import("./bucle.js").Partida} Partida */
/** @typedef {import("./suavizado.js").Desvio} Desvio */

/**
 * Destino que el jugador local eligió y que el servidor todavía no confirma.
 * @typedef {object} DestinoPendiente
 * @property {Vector2} destino
 * @property {number} desde Marca de tiempo en que se eligió.
 */

/** Pasado este tiempo sin confirmarse, el destino se da por rechazado. */
const ESPERA_CONFIRMACION_MS = 1000;

/** Diferencia máxima para considerar que el servidor confirmó el destino. */
const TOLERANCIA_DESTINO = 0.5;

/** @type {WeakMap<Partida, DestinoPendiente>} */
const pendientes = new WeakMap();

/** @type {WeakMap<Partida, Desvio>} */
const desvios = new WeakMap();

/**
 * Escucha la carrera del servidor. La primera que llega convierte la partida
 * en multijugador: desde ahí el estado lo decide el servidor, y este cliente
 * solo lo predice entre un mensaje y el siguiente.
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
      pendientes.delete(partida);
      desvios.set(partida, crearDesvio());
    },
    opciones,
  );
  window.addEventListener(
    EVENTOS_SALA.ESTADO,
    (evento) => recibirEstado(partida, leerDetalle(evento)),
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
 * Reemplaza el estado por el del servidor, que corrige toda la predicción.
 * La corrección se ve poco a poco (ver `suavizado.js`): si un mensaje
 * llega tarde, la imagen no salta hacia atrás.
 * @param {Partida} partida Partida en curso (se modifica).
 * @param {Partial<EstadoJuego>} recibido Estado del servidor, sin el mapa.
 * @returns {void}
 */
function recibirEstado(partida, recibido) {
  const desvio = desvios.get(partida);
  if (!partida.enSala || !desvio) {
    return;
  }
  const { estado } = partida;
  const mostrado = recordarMostrado(estado);
  Object.assign(estado, recibido, { jugadorLocalId: estado.jugadorLocalId });
  conservarPendiente(partida);
  anotarDesvio(estado, mostrado, desvio);
}

/**
 * Si el destino del jugador local aún no llegó al servidor, lo conserva
 * para que el avatar no se frene mientras viaja el mensaje.
 * @param {Partida} partida Partida en curso (se modifica).
 * @returns {void}
 */
function conservarPendiente(partida) {
  const { jugadorLocalId } = partida.estado;
  const pendiente = pendientes.get(partida);
  const local = partida.estado.jugadores.find(
    (jugador) => jugador.id === jugadorLocalId,
  );
  if (!pendiente || !local) {
    return;
  }
  const vencido = performance.now() - pendiente.desde > ESPERA_CONFIRMACION_MS;
  if (vencido || mismoDestino(local.destino, pendiente.destino)) {
    pendientes.delete(partida);
  } else if (local.estado === ESTADOS_JUGADOR.CORRIENDO) {
    local.destino = pendiente.destino;
  }
}

/**
 * Indica si dos destinos son el mismo punto.
 * @param {Vector2|null} destino Destino según el servidor.
 * @param {Vector2} esperado Destino elegido en este cliente.
 * @returns {boolean} `true` si coinciden.
 */
function mismoDestino(destino, esperado) {
  return (
    destino !== null &&
    Math.abs(destino.x - esperado.x) < TOLERANCIA_DESTINO &&
    Math.abs(destino.y - esperado.y) < TOLERANCIA_DESTINO
  );
}

/**
 * Paso de una partida multijugador: envía los movimientos, predice la
 * carrera hasta el próximo mensaje, suaviza la última corrección del
 * servidor y ubica los obstáculos móviles.
 * @param {Partida} partida Partida en curso (se modifica).
 * @param {number} dtMs Tiempo desde el cuadro anterior, ya acotado.
 * @returns {EventoJuego[]} Eventos que llegaron del servidor.
 */
export function avanzarEnSala(partida, dtMs) {
  partida.cola.vaciar().forEach((accion) => enviarMovimiento(partida, accion));
  const antes = recordarMostrado(partida.estado);
  predecir(partida.estado, dtMs);
  const desvio = desvios.get(partida);
  if (desvio) {
    corregirDesvio(partida.estado, antes, desvio, dtMs);
  }
  moverObstaculos(partida.estado.mapa.obstaculos, partida.estado.tiempoMs);
  return partida.eventosSala.splice(0);
}

/**
 * Envía el destino de una acción "mover" y lo aplica ya, para que el
 * avatar responda al toque sin esperar al servidor. Las demás acciones
 * (iniciar y reiniciar) las decide la sala, así que se descartan.
 * @param {Partida} partida Partida en curso (se modifica).
 * @param {Accion} accion Acción del jugador local.
 * @returns {void}
 */
function enviarMovimiento(partida, accion) {
  if (!("destino" in accion)) {
    return;
  }
  // si el servidor lo rechaza, envía el motivo y su estado lo corrige
  aplicarAccion(partida.estado, accion);
  const local = partida.estado.jugadores.find(
    (jugador) => jugador.id === accion.jugadorId,
  );
  if (local?.destino) {
    pendientes.set(partida, {
      destino: local.destino,
      desde: performance.now(),
    });
  }
  window.dispatchEvent(
    new CustomEvent(EVENTOS_SALA.MOVER, { detail: accion.destino }),
  );
}

/**
 * Predicción entre dos mensajes del servidor, que llegan unas 20 veces por
 * segundo: avanza el reloj, la cámara y a cada jugador hacia su destino con
 * las mismas reglas, para que el movimiento se vea fluido. No predice
 * muertes, efectos ni fases: eso solo lo decide el servidor.
 * @param {EstadoJuego} estado Estado de la partida (se modifica).
 * @param {number} dtMs Tiempo del paso.
 * @returns {void}
 */
function predecir(estado, dtMs) {
  if (estado.fase !== FASES.EN_CARRERA) {
    return;
  }
  estado.tiempoMs += dtMs;
  moverObstaculos(estado.mapa.obstaculos, estado.tiempoMs);
  avanzarCamara(estado, dtMs);
  estado.jugadores
    .filter((jugador) => jugador.estado === ESTADOS_JUGADOR.CORRIENDO)
    .forEach((jugador) =>
      resolverColisiones(estado, jugador, moverJugador(jugador, dtMs)),
    );
  actualizarProgreso(estado);
}
