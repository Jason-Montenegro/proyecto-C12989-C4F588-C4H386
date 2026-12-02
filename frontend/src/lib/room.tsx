"use client";
import { useState, useContext, createContext, type ReactNode } from "react";
import { FASES } from "../../public/game/constantes.js";

// any of the values of FASES
export type Phase = (typeof FASES)[keyof typeof FASES];

export type RoomPlayer = {
  id: string;
  name: string;
  isHost: boolean;
  isOnline: boolean;
  isReady: boolean;
};

export type Room = {
  code: string;
  phase: Phase;
  players: RoomPlayer[];
  localPlayerId: string;
  // seconds to wait for the host, null if its online
  waitingHost: number | null;
};

export type Warning =
  | "invalidCode"
  | "roomIsFull"
  | "gameAlreadyRunning"
  | "alreadyInside"
  | "finishedGame"
  | "connectionError";

export type GameRoomState = {
  room: Room | null;
  reconnecting: boolean;
  warning: Warning | null;
  discardWarning: () => void;
  create: () => Promise<void>;
  join: (codigo: string) => Promise<void>;
  start: () => void;
  ready: () => void;
  playAgain: () => void;
  leave: () => void;
};

const HOST: RoomPlayer = {
  id: "player-1",
  name: "Jason",
  isHost: true,
  isOnline: true,
  isReady: false,
};

const GUEST: RoomPlayer = {
  id: "player-2",
  name: "Raúl",
  isHost: false,
  isOnline: true,
  isReady: false,
};

const createFakeRoom = (code: string, localPlayerId: string): Room => ({
  code,
  phase: FASES.ESPERANDO,
  players: [HOST, GUEST],
  localPlayerId,
  waitingHost: null,
});

function useFakeGameRoom(): GameRoomState {
  const [room, setRoom] = useState<Room | null>(null);
  const [warning, setWarning] = useState<Warning | null>(null);

  const setPhase = (phase: Phase): void => {
    setRoom((current) => (current ? { ...current, phase } : null));
  };

  return {
    room,
    reconnecting: false,
    warning,
    discardWarning: () => setWarning(null),
    create: async () => {
      setWarning(null);
      setRoom(createFakeRoom("ABCD", HOST.id));
    },
    join: async (code) => {
      if (code.trim().toUpperCase() !== "ABCD") {
        setWarning("invalidCode");
        return;
      }
      setWarning(null);
      setRoom(createFakeRoom("ABCD", GUEST.id));
    },
    start: () => setPhase(FASES.EN_CARRERA),
    ready: () => {
      setRoom((current) =>
        current
          ? {
              ...current,
              players: current.players.map((player) =>
                player.id === current.localPlayerId
                  ? { ...player, isReady: true }
                  : player,
              ),
            }
          : null,
      );
    },
    playAgain: () => {
      setRoom((current) =>
        current
          ? {
              ...current,
              phase: FASES.ESPERANDO,
              players: current.players.map((player) => ({
                ...player,
                isReady: false,
              })),
            }
          : null,
      );
    },
    leave: () => setRoom(null),
  };
}

const GameRoomContext = createContext<GameRoomState | null>(null);

export function GameRoomProvider({ children }: { children: ReactNode }) {
  // TODO: switch to the real game room hook that connects to backend
  const gameRoom = useFakeGameRoom();
  return <GameRoomContext value={gameRoom}>{children}</GameRoomContext>;
}

export function useGameRoom(): GameRoomState {
  const gameRoom = useContext(GameRoomContext);
  if (!gameRoom) {
    throw new Error("useGameRoom must be used inside <GameRoomProvider>");
  }
  return gameRoom;
}
