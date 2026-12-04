import { ACCIONES, EVENTOS_DOM, IDS_PAGINA } from "../constantes.js";

/** @typedef {import("../tipos.js").Despachador} Despachador */

/*
 * STUB PROVISIONAL (dueño: interfaz).
 * Conecta "Iniciar", "Jugar de nuevo" y el cierre del diálogo final.
 * Pendiente: confirmar al abandonar la partida.
 */

/**
 * Registra los listeners de los botones de la partida.
 * @param {Document} documento Documento de la página ingame.
 * @param {Despachador} despachar Encola acciones para el bucle.
 * @param {AbortSignal} senal Quita los listeners al desmontar la partida.
 * @returns {void}
 */
export function registrarControles(documento, despachar, senal) {
  const opciones = { signal: senal };
  documento
    .getElementById(IDS_PAGINA.BOTON_INICIAR)
    ?.addEventListener(
      EVENTOS_DOM.CLIC,
      () => despachar({ tipo: ACCIONES.INICIAR }),
      opciones,
    );
  documento
    .getElementById(IDS_PAGINA.BOTON_REINICIAR)
    ?.addEventListener(
      EVENTOS_DOM.CLIC,
      () => despachar({ tipo: ACCIONES.REINICIAR }),
      opciones,
    );
  // Cerrar el diálogo final con Esc también prepara una partida nueva;
  // si no, la partida quedaría en "terminada" sin forma de volver a jugar.
  documento
    .getElementById(IDS_PAGINA.DIALOGO_FINAL)
    ?.addEventListener(
      EVENTOS_DOM.CANCELAR,
      () => despachar({ tipo: ACCIONES.REINICIAR }),
      opciones,
    );
}
