"use client";

import { useEffect, useRef } from "react";
import { useGameRoom } from "@/lib/room";
import styles from "./AvisosConexion.module.css";

type Notice = "reconnecting" | "waitingHost" | "finishedGame";

// connection notices, on every page. The other warnings are shown in the lobby
export default function AvisosConexion() {
  const { room, reconnecting, warning, discardWarning } = useGameRoom();
  const popover = useRef<HTMLDivElement>(null);
  const waitingHost = room?.waitingHost ?? null;
  const notice: Notice | null = reconnecting
    ? "reconnecting"
    : waitingHost !== null
      ? "waitingHost"
      : warning === "finishedGame"
        ? "finishedGame"
        : null;

  // a popover goes in the top layer, so it is seen over the open dialogs. It
  // is opened again with each notice, to stay over a dialog opened later
  useEffect(() => {
    const element = popover.current;
    if (typeof element?.showPopover !== "function") return;
    if (element.matches(":popover-open")) element.hidePopover();
    if (notice) element.showPopover();
  }, [notice]);

  return (
    <div
      ref={popover}
      popover="manual"
      hidden={!notice}
      className={`notice ${styles.notice}`}
      role={notice === "finishedGame" ? "alert" : "status"}
    >
      {notice === "reconnecting" && (
        <p>Se perdió la conexión. Reconectando con la partida…</p>
      )}
      {notice === "waitingHost" && (
        <p>
          El anfitrión perdió la conexión. Si no vuelve en{" "}
          <strong>{waitingHost} s</strong>, la partida termina.
        </p>
      )}
      {notice === "finishedGame" && (
        <>
          <p>La partida terminó porque el anfitrión salió de la sala.</p>
          <button
            type="button"
            className="buttonSecondary"
            onClick={discardWarning}
          >
            Entendido
          </button>
        </>
      )}
    </div>
  );
}
