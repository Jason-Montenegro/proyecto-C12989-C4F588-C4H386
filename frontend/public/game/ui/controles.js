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
    .getElementById("boton-iniciar")
    ?.addEventListener("click", () => despachar({ tipo: "iniciar" }), opciones);
  documento
    .getElementById("boton-reiniciar")
    ?.addEventListener(
      "click",
      () => despachar({ tipo: "reiniciar" }),
      opciones,
    );
  // Cerrar el diálogo final con Esc también prepara una partida nueva;
  // si no, la partida quedaría en "terminada" sin forma de volver a jugar.
  documento
    .getElementById("dialogo-final")
    ?.addEventListener(
      "cancel",
      () => despachar({ tipo: "reiniciar" }),
      opciones,
    );
}
