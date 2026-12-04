"use client";

import { useEffect, useRef } from "react";
import { useGameRoom, type Room } from "@/lib/room";
import { FASES, LIMITES_SALA } from "@/../public/game/constantes.js";
import styles from "./DialogoEspera.module.css";

// waiting room: it opens while the room is in the waiting phase and shows the
// code and the players as they arrive
export default function DialogoEspera() {
  const { room, start, leave } = useGameRoom();
  const dialog = useRef<HTMLDialogElement>(null);
  const isWaiting = room?.phase === FASES.ESPERANDO;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isWaiting && !element.open) element.showModal();
    if (!isWaiting && element.open) element.close();
  }, [isWaiting]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="espera-titulo"
      className={styles.dialog}
      // Esc does not leave the room, there is a button for that
      onCancel={(event) => event.preventDefault()}
      // the browser may close it anyway after a second Esc
      onClose={() => {
        if (isWaiting) dialog.current?.showModal();
      }}
    >
      {room && isWaiting && (
        <ContenidoEspera room={room} onStart={start} onLeave={leave} />
      )}
    </dialog>
  );
}

type ContenidoEsperaProps = {
  room: Room;
  onStart: () => void;
  onLeave: () => void;
};

function ContenidoEspera({ room, onStart, onLeave }: ContenidoEsperaProps) {
  const isHost = room.players.some(
    (player) => player.isHost && player.id === room.localPlayerId,
  );
  const online = room.players.filter(({ isOnline }) => isOnline).length;
  const canStart = online >= LIMITES_SALA.MINIMO_JUGADORES;

  return (
    <>
      <h2 id="espera-titulo">Sala de espera</h2>

      <p className={styles.codeLabel}>Código de la partida</p>
      <p className={styles.code}>{room.code}</p>
      <p className={styles.hint}>
        Compártelo para que los demás se unan desde el lobby.
      </p>

      <h3 className={styles.subtitle}>
        Jugadores ({room.players.length} de {LIMITES_SALA.MAXIMO_JUGADORES})
      </h3>
      <ul className={styles.players} aria-live="polite">
        {room.players.map((player) => (
          <li key={player.id} data-online={player.isOnline}>
            <span className={styles.name}>{player.name}</span>
            {player.id === room.localPlayerId && (
              <span className={styles.tag}>Tú</span>
            )}
            {player.isHost && <span className={styles.tag}>Anfitrión</span>}
            {!player.isOnline && (
              <span className={styles.offline}>Desconectado</span>
            )}
          </li>
        ))}
      </ul>

      <p className={styles.hint} role="status">
        {!isHost
          ? "Esperando a que el anfitrión empiece la carrera…"
          : canStart
            ? "Ya pueden empezar cuando quieras."
            : `Se necesitan al menos ${LIMITES_SALA.MINIMO_JUGADORES} jugadores conectados para empezar.`}
      </p>

      <ul className={styles.actions}>
        {isHost && (
          <li>
            <button type="button" onClick={onStart} disabled={!canStart}>
              Empezar carrera
            </button>
          </li>
        )}
        <li>
          <button type="button" className="buttonSecondary" onClick={onLeave}>
            {isHost ? "Cerrar la sala" : "Salir de la sala"}
          </button>
        </li>
      </ul>
    </>
  );
}
