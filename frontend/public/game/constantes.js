/**
 * Constantes del juego: primero las de ajuste y después todas sus cadenas.
 * Las distancias van en unidades del mundo,
 * las velocidades en unidades por segundo y las duraciones en milisegundos.
 */

/** Ancho del mundo; coincide con el ancho lógico del canvas. */
export const ANCHO_MUNDO = 540;

/** Alto de la porción del mundo que muestra la cámara. */
export const ALTO_VISTA = 960;

export const RADIO_JUGADOR = 20;
export const VELOCIDAD_BASE = 220;
export const MULTIPLICADOR_IMPULSO = 1.8;
export const MULTIPLICADOR_LENTO = 0.5;
export const IMPULSO_MS = 2000;
export const REAPARICION_MS = 1000;
export const CUENTA_REGRESIVA_MS = 3000;
export const VELOCIDAD_CAMARA = 60;

/** Si el líder supera esta fracción de la vista, la cámara lo sigue. */
export const ZONA_LIDER = 0.6;

export const DISTANCIA_REBOTE = 24;

/** El rebotador empuja más lejos que un muro o una caja. */
export const MULTIPLICADOR_REBOTADOR = 2;
/** Penalización de la primera muerte por el borde inferior de la cámara. */
export const PENALIZACION_BORDE_MS = 5000;

/** Penalización de la primera muerte en una sierra o un agujero. */
export const PENALIZACION_OBSTACULO_MS = 2000;

/**
 * Cada muerte anterior agrega esta fracción a la penalización base:
 * con 0.5, el borde cuesta 5 s, luego 7.5 s, luego 10 s…
 */
export const INCREMENTO_PENALIZACION = 0.5;

/** Tras reaparecer, el jugador queda aturdido y lento durante este tiempo. */
export const ATURDIMIENTO_MS = 1500;
export const MULTIPLICADOR_ATURDIDO = 0.4;
export const TIEMPO_LIMITE_MS = 180000;

/** Paso de tiempo máximo por cuadro, para evitar saltos tras una pausa. */
export const MAX_DT_MS = 50;

/**
 * Fases de una partida. Las usan el juego, la interfaz y el servidor, así
 * que sus valores viajan en los mensajes de la sala.
 */
export const FASES = Object.freeze({
  ESPERANDO: "esperando",
  CUENTA_REGRESIVA: "cuentaRegresiva",
  EN_CARRERA: "enCarrera",
  TERMINADA: "terminada",
});

/** Estados de un jugador durante la carrera. */
export const ESTADOS_JUGADOR = Object.freeze({
  CORRIENDO: "corriendo",
  MUERTO: "muerto",
  TERMINADO: "terminado",
});

/** Tipos de obstáculo. `sierra` y `agujero` matan; el resto hace rebotar. */
export const TIPOS_OBSTACULO = Object.freeze({
  MURO: "muro",
  CAJA: "caja",
  REBOTADOR: "rebotador",
  SIERRA: "sierra",
  AGUJERO: "agujero",
});

export const TIPOS_ZONA = Object.freeze({
  IMPULSO: "impulso",
  LENTO: "lento",
});

/** Ejes sobre los que se mueve un obstáculo. */
export const EJES = Object.freeze({
  HORIZONTAL: "x",
  VERTICAL: "y",
});

export const ACCIONES = Object.freeze({
  MOVER: "mover",
  INICIAR: "iniciar",
  REINICIAR: "reiniciar",
});

/** Eventos del juego; los del navegador están en `EVENTOS_DOM`. */
export const EVENTOS = Object.freeze({
  COLISION: "colision",
  MUERTE: "muerte",
  REAPARICION: "reaparicion",
  IMPULSO: "impulso",
  TERRENO_LENTO: "terrenoLento",
  META: "meta",
  CUENTA: "cuenta",
  INICIO: "inicio",
  VICTORIA: "victoria",
  ACCION_INVALIDA: "accionInvalida",
});

/** Por qué se rechazó una acción "mover". */
export const MOTIVOS_RECHAZO = Object.freeze({
  JUGADOR_INEXISTENTE: "jugadorInexistente",
  FUERA_DE_FASE: "fueraDeFase",
  JUGADOR_MUERTO: "jugadorMuerto",
  YA_TERMINO: "yaTermino",
  FUERA_DE_PISTA: "fueraDePista",
});

export const CAUSAS_MUERTE = Object.freeze({
  OBSTACULO: "obstaculo",
  BORDE: "borde",
});

/**
 * Efecto que el HUD muestra para el jugador local. Se escribe en
 * `data-efecto` para que el CSS lo resalte.
 */
export const EFECTOS_HUD = Object.freeze({
  NINGUNO: "ninguno",
  IMPULSO: "impulso",
  LENTO: "lento",
  ATURDIDO: "aturdido",
  REAPARECIENDO: "reapareciendo",
  EN_META: "enMeta",
});

/** Estado de una fila de la tabla de posiciones, en `data-estado`. */
export const ESTADOS_FILA = Object.freeze({
  ...ESTADOS_JUGADOR,
  DESCONECTADO: "desconectado",
});

/** Cupo de una sala y largo de su código; el servidor usa los mismos. */
export const LIMITES_SALA = Object.freeze({
  MINIMO_JUGADORES: 2,
  MAXIMO_JUGADORES: 10,
  LARGO_CODIGO: 4,
});

/** Nombres de las imágenes de `public/assets/` (sin la extensión). */
export const SPRITES = Object.freeze({
  AGUJERO: "agujero",
  CAJA: "caja",
  IMPULSO: "impulso",
  JUGADOR_AZUL: "jugador_azul",
  JUGADOR_ROJO: "jugador_rojo",
  META: "meta",
  MURO: "muro",
  REBOTADOR: "rebotador",
  SIERRA: "sierra",
  TERRENO_LENTO: "terreno_lento",
});

/** Carpeta de las imágenes, relativa a `cliente/render/sprites.js`. */
export const RUTA_SPRITES = "../../../assets/";
export const EXTENSION_SPRITES = ".png";

export const ID_JUGADOR_LOCAL = "jugador-1";

/** Comienzo de los ids numerados. */
export const PREFIJOS_ID = Object.freeze({
  OBSTACULO: "obstaculo-",
  ZONA: "zona-",
});

/** Parámetro de la URL que muestra el estado de ejemplo. */
export const PARAMETRO_DEMO = "demo";

/** Ids de los elementos de la página ingame. */
export const IDS_PAGINA = Object.freeze({
  PISTA: "pista",
  BOTON_INICIAR: "boton-iniciar",
  BOTON_REINICIAR: "boton-reiniciar",
  HUD_JUGADOR: "hud-jugador",
  HUD_TIEMPO: "hud-tiempo",
  HUD_MUERTES: "hud-muertes",
  HUD_PENALIZACION: "hud-penalizacion",
  HUD_EFECTO: "hud-efecto",
  HUD_POSICION: "hud-posicion",
  HUD_PROGRESO: "hud-progreso",
  TABLA_POSICIONES: "tabla-posiciones",
  OVERLAY_INICIO: "overlay-inicio",
  OVERLAY_CUENTA: "overlay-cuenta",
  MENSAJE: "mensaje-juego",
  DIALOGO_FINAL: "dialogo-final",
  FINAL_GANADOR: "final-ganador",
  FINAL_TIEMPO: "final-tiempo",
  FINAL_MEJOR: "final-mejor",
  TABLA_FINAL: "tabla-final",
});

/** Atributos que la interfaz escribe en la página. */
export const ATRIBUTOS_HTML = Object.freeze({
  /** Marca la fila del jugador local. */
  ACTUAL: "aria-current",
  VERDADERO: "true",
});

/**
 * Prefijo de la clave de `localStorage` con la mejor marca de cada usuario;
 * la clave termina con su nombre.
 */
export const CLAVE_MEJOR_TIEMPO = "mejorTiempo-";

export const EVENTOS_DOM = Object.freeze({
  CANCELAR: "cancel",
  CLIC: "click",
  PUNTERO: "pointerdown",
  REDIMENSION: "resize",
  VISIBILIDAD: "visibilitychange",
});

/** Valor de `document.visibilityState` con la pestaña a la vista. */
export const PESTANA_VISIBLE = "visible";

export const ETIQUETAS_HTML = Object.freeze({
  FILA: "tr",
  CELDA: "td",
});

/** Opciones de la API del canvas. */
export const CANVAS = Object.freeze({
  CONTEXTO: "2d",
  REPETIR: "repeat",
  CENTRADO: "center",
  FUENTE_NOMBRE: "bold 13px system-ui, sans-serif",
});

/** Variables CSS de donde el render lee su paleta. */
export const VARIABLES_CSS = Object.freeze({
  ASFALTO: "--track-asphalt",
  ASFALTO_OSCURO: "--track-asphalt-dark",
  LINEA: "--track-line",
  BORDILLO_A: "--track-curb-a",
  BORDILLO_B: "--track-curb-b",
  PRIMARIO: "--color-primary",
  ACENTO: "--color-accent",
  PELIGRO: "--color-danger",
  TEXTO: "--color-text",
  FONDO: "--color-bg",
  BORDE: "--color-border-strong",
});

/** Colores de respaldo de `VARIABLES_CSS`, con las mismas claves. */
export const COLORES_RESPALDO = Object.freeze({
  ASFALTO: "#2b2b40",
  ASFALTO_OSCURO: "#1f1f30",
  LINEA: "rgb(244 244 248 / 35%)",
  BORDILLO_A: "#ff7088",
  BORDILLO_B: "#f4f4f8",
  PRIMARIO: "#ffc233",
  ACENTO: "#3ddc84",
  PELIGRO: "#ff7088",
  TEXTO: "#f4f4f8",
  FONDO: "#12122b",
  BORDE: "#7575b3",
});

/** Colores propios del canvas, que no vienen del CSS. */
export const COLORES = Object.freeze({
  AVATAR: "#4f8cff",
  CAJA: "#b07a3c",
  AGUJERO: "#05050d",
  LENTO: "#6b4a2b",
  TINTE_LENTO: "rgb(107 74 43 / 55%)",
});

/** Textos que ve el jugador. */
export const TEXTOS = Object.freeze({
  /** Nombre del jugador local cuando la página no indica uno. */
  NOMBRE_POR_DEFECTO: "Tú",
  /** Para quien no llegó a la meta. */
  SIN_TIEMPO: "No llegó a la meta",
  SIN_GANADOR: "Nadie llegó a la meta",
  SIN_MARCA: "Todavía no tienes una",
  SIN_POSICION: "—",
  PREFIJO_PENALIZACION: "+",
  POSICION: (/** @type {number} */ posicion, /** @type {number} */ total) =>
    `${posicion}.º de ${total}`,
  EFECTOS: Object.freeze({
    [EFECTOS_HUD.NINGUNO]: "Ninguno",
    [EFECTOS_HUD.IMPULSO]: "Impulso",
    [EFECTOS_HUD.LENTO]: "Terreno lento",
    [EFECTOS_HUD.ATURDIDO]: "Aturdido",
    [EFECTOS_HUD.REAPARECIENDO]: "Reapareciendo",
    [EFECTOS_HUD.EN_META]: "En la meta",
  }),
  ESTADOS: Object.freeze({
    [ESTADOS_FILA.CORRIENDO]: "En carrera",
    [ESTADOS_FILA.MUERTO]: "Reapareciendo",
    [ESTADOS_FILA.TERMINADO]: "En la meta",
    [ESTADOS_FILA.DESCONECTADO]: "Desconectado",
  }),
  /** Por qué no se aceptó un movimiento, en `#mensaje-juego`. */
  RECHAZOS: Object.freeze({
    [MOTIVOS_RECHAZO.JUGADOR_INEXISTENTE]: "No participas en esta carrera.",
    [MOTIVOS_RECHAZO.FUERA_DE_FASE]: "Todavía no puedes moverte.",
    [MOTIVOS_RECHAZO.JUGADOR_MUERTO]:
      "Movimiento inválido: estás reapareciendo.",
    [MOTIVOS_RECHAZO.YA_TERMINO]: "Ya llegaste a la meta.",
    [MOTIVOS_RECHAZO.FUERA_DE_PISTA]:
      "Movimiento inválido: ese punto está fuera de la pista.",
  }),
  MUERTE: (/** @type {string} */ penalizacion) =>
    `¡Caíste! Penalización de +${penalizacion}`,
  META: "¡Llegaste a la meta!",
});

/** Cuánto se ve un mensaje de `#mensaje-juego`. */
export const MENSAJE_MS = 2500;

/** Mensajes de los errores que lanza el juego. */
export const ERRORES = Object.freeze({
  SIN_CANVAS: "El navegador no permite dibujar en el canvas.",
  SIN_HUMANOS: "La partida necesita al menos un jugador humano.",
  FALTA_ELEMENTO: (/** @type {string} */ id) =>
    `Falta el elemento #${id} en la página de juego.`,
});

/** Separadores y relleno del formato `mm:ss.cc`. */
export const FORMATO_TIEMPO = Object.freeze({
  RELLENO: "0",
  SEPARADOR_SEGUNDOS: ":",
  SEPARADOR_CENTESIMAS: ".",
});

/** Mensajes que el cliente envía a la sala. */
export const MENSAJES_CLIENTE = Object.freeze({
  EMPEZAR: "start",
  MOVER: "move",
  LISTO: "ready",
  JUGAR_OTRA_VEZ: "playAgain",
});

/** Mensajes que la sala envía a los clientes. */
export const MENSAJES_SERVIDOR = Object.freeze({
  SALA: "room",
  INICIO_CARRERA: "raceStart",
  ESTADO_CARRERA: "raceState",
  EVENTOS: "events",
  PARTIDA_TERMINADA: "finishedGame",
});

/** Errores con los que la sala rechaza a quien quiere entrar. */
export const ERRORES_SALA = Object.freeze({
  SIN_SESION: "notLogged",
  EN_CURSO: "gameAlreadyRunning",
  YA_DENTRO: "alreadyInside",
});

/** Nombre con el que el servidor registra las salas. */
export const NOMBRE_SALA = "game";

/**
 * Eventos del navegador que comunican a React, dueño de la conexión, con el
 * juego, que es un script aparte.
 */
export const EVENTOS_SALA = Object.freeze({
  /** Del juego: pide la carrera actual, si la hay. */
  PEDIR_CARRERA: "sala:pedirCarrera",
  /** Del juego: el jugador local eligió un destino. */
  MOVER: "sala:mover",
  /** De la sala: carrera completa y quién es el jugador local. */
  CARRERA: "sala:carrera",
  /** De la sala: estado nuevo, sin el mapa. */
  ESTADO: "sala:estado",
  /** De la sala: lista de eventos del juego. */
  EVENTOS: "sala:eventos",
});
