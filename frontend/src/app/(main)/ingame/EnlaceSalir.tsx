"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useGameRoom } from "@/lib/room";

type EnlaceSalirProps = {
  id?: string;
  children: ReactNode;
};

// goes to the lobby and, in multiplayer, leaves the room
export default function EnlaceSalir({ id, children }: EnlaceSalirProps) {
  const { leave } = useGameRoom();

  return (
    <Link
      href="/lobby"
      id={id}
      className="button buttonSecondary"
      onClick={leave}
    >
      {children}
    </Link>
  );
}
