import {
  ANCHO_MUNDO,
  EJES,
  PREFIJOS_ID,
  TIPOS_OBSTACULO,
  TIPOS_ZONA,
} from "../constantes.js";

/** @typedef {import("../tipos.js").Mapa} Mapa */
/** @typedef {import("../tipos.js").Obstaculo} Obstaculo */
/** @typedef {import("../tipos.js").Zona} Zona */
/** @typedef {import("../tipos.js").MovimientoObstaculo} MovimientoObstaculo */

/**
 * Obstáculo escrito a mano; el id, el origen y el movimiento se completan
 * al construir el mapa.
 * @typedef {object} DefinicionObstaculo
 * @property {import("../tipos.js").TipoObstaculo} tipo
 * @property {number} x
 * @property {number} y
 * @property {number} ancho
 * @property {number} alto
 * @property {MovimientoObstaculo} [movimiento]
 */

/** @typedef {Omit<Zona, "id">} DefinicionZona */

/**
 * Obstáculos del circuito, de la salida (abajo) a la meta (arriba).
 * @type {DefinicionObstaculo[]}
 */
const OBSTACULOS = [
  // Tramo 1: un muro central obliga a elegir lado.
  { tipo: TIPOS_OBSTACULO.MURO, x: 170, y: 320, ancho: 200, alto: 40 },
  // Tramo 2: embudo hacia el centro con una sierra en la salida.
  { tipo: TIPOS_OBSTACULO.MURO, x: 0, y: 720, ancho: 180, alto: 40 },
  { tipo: TIPOS_OBSTACULO.MURO, x: 360, y: 720, ancho: 180, alto: 40 },
  { tipo: TIPOS_OBSTACULO.SIERRA, x: 250, y: 900, ancho: 40, alto: 40 },
  // Tramo 3: caja que se desliza de lado a lado y un agujero.
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 120,
    y: 1450,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: 150, periodoMs: 3000 },
  },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 380, y: 1650, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.REBOTADOR, x: 60, y: 1850, ancho: 50, alto: 50 },
  { tipo: TIPOS_OBSTACULO.REBOTADOR, x: 430, y: 1850, ancho: 50, alto: 50 },
  // Tramo 4: zigzag de muros.
  { tipo: TIPOS_OBSTACULO.MURO, x: 0, y: 2050, ancho: 320, alto: 40 },
  { tipo: TIPOS_OBSTACULO.MURO, x: 220, y: 2450, ancho: 320, alto: 40 },
  // Tramo 5: sierras que suben y bajan.
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 90,
    y: 2700,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.VERTICAL, amplitud: 60, periodoMs: 1800 },
  },
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 250,
    y: 2760,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.VERTICAL, amplitud: 60, periodoMs: 1800 },
  },
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 410,
    y: 2700,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.VERTICAL, amplitud: 60, periodoMs: 1800 },
  },
  // Tramo 6: dos cajas cruzadas y agujeros antes de la meta.
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 60,
    y: 3250,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: 180, periodoMs: 2500 },
  },
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 420,
    y: 3450,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: -180, periodoMs: 2500 },
  },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 40, y: 3700, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 420, y: 3700, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.MURO, x: 200, y: 3950, ancho: 140, alto: 40 },
  // Tramo 7: slalom entre cajas que barren la pista y un muro central.
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 60,
    y: 4350,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: 200, periodoMs: 2200 },
  },
  { tipo: TIPOS_OBSTACULO.MURO, x: 140, y: 4650, ancho: 260, alto: 40 },
  { tipo: TIPOS_OBSTACULO.REBOTADOR, x: 30, y: 4660, ancho: 50, alto: 50 },
  { tipo: TIPOS_OBSTACULO.REBOTADOR, x: 460, y: 4660, ancho: 50, alto: 50 },
  // Tramo 8: pasillo de sierras con una sierra que cruza de lado a lado.
  { tipo: TIPOS_OBSTACULO.SIERRA, x: 40, y: 5000, ancho: 40, alto: 40 },
  { tipo: TIPOS_OBSTACULO.SIERRA, x: 460, y: 5000, ancho: 40, alto: 40 },
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 250,
    y: 5200,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: 190, periodoMs: 3200 },
  },
  // Tramo 9: zigzag de muros con un agujero a la salida de cada hueco.
  { tipo: TIPOS_OBSTACULO.MURO, x: 0, y: 5800, ancho: 360, alto: 40 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 420, y: 5960, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.MURO, x: 180, y: 6150, ancho: 360, alto: 40 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 40, y: 6300, ancho: 80, alto: 80 },
  // Tramo 10: campo de agujeros.
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 100, y: 6550, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 360, y: 6550, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 230, y: 6750, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 40, y: 6950, ancho: 80, alto: 80 },
  { tipo: TIPOS_OBSTACULO.AGUJERO, x: 420, y: 6950, ancho: 80, alto: 80 },
  // Tramo 11: recta final con cajas cruzadas y sierras que suben y bajan.
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 60,
    y: 7300,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: 180, periodoMs: 2000 },
  },
  {
    tipo: TIPOS_OBSTACULO.CAJA,
    x: 420,
    y: 7480,
    ancho: 60,
    alto: 60,
    movimiento: { eje: EJES.HORIZONTAL, amplitud: -180, periodoMs: 2000 },
  },
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 150,
    y: 7700,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.VERTICAL, amplitud: 70, periodoMs: 1500 },
  },
  {
    tipo: TIPOS_OBSTACULO.SIERRA,
    x: 350,
    y: 7760,
    ancho: 40,
    alto: 40,
    movimiento: { eje: EJES.VERTICAL, amplitud: 70, periodoMs: 1500 },
  },
  { tipo: TIPOS_OBSTACULO.MURO, x: 200, y: 7900, ancho: 140, alto: 40 },
];

/**
 * Zonas de impulso y de terreno lento.
 * @type {DefinicionZona[]}
 */
const ZONAS = [
  { tipo: TIPOS_ZONA.IMPULSO, x: 220, y: 500, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 120, y: 1100, ancho: 420, alto: 200 },
  { tipo: TIPOS_ZONA.IMPULSO, x: 400, y: 2200, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 0, y: 2950, ancho: 300, alto: 180 },
  { tipo: TIPOS_ZONA.IMPULSO, x: 380, y: 3000, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 140, y: 3550, ancho: 260, alto: 120 },
  { tipo: TIPOS_ZONA.IMPULSO, x: 220, y: 4480, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 120, y: 5350, ancho: 420, alto: 220 },
  { tipo: TIPOS_ZONA.IMPULSO, x: 20, y: 5420, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 0, y: 6400, ancho: 540, alto: 100 },
  { tipo: TIPOS_ZONA.IMPULSO, x: 220, y: 7050, ancho: 100, alto: 80 },
  { tipo: TIPOS_ZONA.LENTO, x: 0, y: 7580, ancho: 200, alto: 160 },
];

/**
 * Completa un obstáculo con su id, su posición de origen y su movimiento.
 * @param {DefinicionObstaculo} definicion Datos escritos a mano.
 * @param {number} indice Posición en la lista, para el id.
 * @returns {Obstaculo} Obstáculo listo para el estado.
 */
function completarObstaculo(definicion, indice) {
  return {
    ...definicion,
    id: `${PREFIJOS_ID.OBSTACULO}${indice + 1}`,
    origen: { x: definicion.x, y: definicion.y },
    movimiento: definicion.movimiento ?? null,
  };
}

/**
 * Completa una zona con su id.
 * @param {DefinicionZona} definicion Datos escritos a mano.
 * @param {number} indice Posición en la lista, para el id.
 * @returns {Zona} Zona lista para el estado.
 */
function completarZona(definicion, indice) {
  return { ...definicion, id: `${PREFIJOS_ID.ZONA}${indice + 1}` };
}

/**
 * Primer circuito del juego.
 * @type {Mapa}
 */
export const CIRCUITO_1 = {
  ancho: ANCHO_MUNDO,
  metaY: 8100,
  obstaculos: OBSTACULOS.map(completarObstaculo),
  zonas: ZONAS.map(completarZona),
};
