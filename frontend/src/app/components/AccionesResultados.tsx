"use client";

import EnlaceSalir from "@/app/(main)/ingame/EnlaceSalir";
import { useGameRoom, type Room } from "@/lib/room";
import { IDS_PAGINA } from "@/../public/game/constantes.js";
import styles from "./AccionesResultados.module.css";

type AccionesResultadosProps = {
  className: string;
};

// buttons of the results dialog: a solo race restarts right here, in a room
// the host decides when to play again
export default function AccionesResultados({
  className,
}: AccionesResultadosProps) {
  const { room, ready, playAgain } = useGameRoom();

  if (!room) {
    return (
      <ul className={className}>
        <li>
          {/* the game listens to this button to restart the race */}
          <button type="button" id={IDS_PAGINA.BOTON_REINICIAR}>
            Jugar de nuevo
          </button>
        </li>
        <li>
          <EnlaceSalir id="boton-abandonar">Salir al lobby</EnlaceSalir>
        </li>
      </ul>
    );
  }

  const local = room.players.find(({ id }) => id === room.localPlayerId);
  const isHost = local?.isHost ?? false;
  const guests = invitadosConectados(room);
  const readyGuests = guests.filter(({ isReady }) => isReady).length;
  const everyoneReady = readyGuests === guests.length;

  return (
    <>
      <p className={styles.status} role="status">
        {isHost
          ? `Invitados listos: ${readyGuests} de ${guests.length}.`
          : local?.isReady
            ? "Estás listo. Espera a que el anfitrión decida."
            : "Avísale al anfitrión si quieres jugar otra vez."}
      </p>
      <ul className={className}>
        <li>
          {isHost ? (
            <button
              type="button"
              onClick={playAgain}
              disabled={!everyoneReady}
              title={
                everyoneReady
                  ? undefined
                  : "Espera a que todos los invitados estén listos"
              }
            >
              Jugar otra vez
            </button>
          ) : (
            <button type="button" onClick={ready} disabled={local?.isReady}>
              {local?.isReady ? "Listo" : "Estoy listo"}
            </button>
          )}
        </li>
        <li>
          <EnlaceSalir id="boton-abandonar">
            {isHost ? "Salir y cerrar la sala" : "Salir al lobby"}
          </EnlaceSalir>
        </li>
      </ul>
    </>
  );
}

// offline guests don't keep the host waiting
function invitadosConectados(room: Room) {
  return room.players.filter(({ isHost, isOnline }) => !isHost && isOnline);
}
