"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/app/components/AuthProvider";

type PistaJuegoProps = {
  className: string;
};

export default function PistaJuego({ className }: PistaJuegoProps) {
  const { user } = useAuth();
  const canvas = useRef<HTMLCanvasElement>(null);

  // on a phone the track does not fit under the title, so show all of it,
  // start line included, as soon as the race page opens
  useEffect(() => {
    const track = canvas.current;
    if (!track) return;
    const { top, bottom } = track.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) {
      track.scrollIntoView({ block: "end", behavior: "instant" });
    }
  }, []);

  return (
    <canvas
      ref={canvas}
      id="pista"
      width={540}
      height={960}
      className={className}
      data-jugador={user?.username ?? ""}
    >
      <p>
        Tu navegador no soporta el elemento canvas, necesario para mostrar el
        circuito, los obstáculos y los demás jugadores. Actualiza tu navegador o
        usa uno compatible para jugar Hurry to the Top.
      </p>
    </canvas>
  );
}
