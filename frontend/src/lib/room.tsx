"use client";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  Client,
  MatchMakeError,
  ServerError,
  type Room as Connection,
} from "@colyseus/sdk";
import { useAuth } from "@/app/components/AuthProvider";
import { API_URL } from "@/lib/api";
import {
  ERRORES_SALA,
  EVENTOS_SALA,
  FASES,
  MENSAJES_CLIENTE,
  MENSAJES_SERVIDOR,
  NOMBRE_SALA,
} from "../../public/game/constantes.js";
import type { EstadoJuego, EventoJuego } from "../../public/game/tipos.js";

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

type Race = Pick<EstadoJuego, "mapa"> & Partial<EstadoJuego>;

// the reconnection ticket is saved by user and code, so it is only used by its
// owner. The last room is saved by tab, so another tab does not take its place
const ticketKey = (username: string, code: string) =>
  `room-${username}-${code}`;
const LAST_ROOM_KEY = "lastRoom";

function toWarning(error: unknown): Warning {
  const message = error instanceof Error ? error.message : "";
  if (message.includes(ERRORES_SALA.EN_CURSO)) return ERRORES_SALA.EN_CURSO;
  if (message.includes(ERRORES_SALA.YA_DENTRO)) return ERRORES_SALA.YA_DENTRO;
  if (message.includes("not found")) return "invalidCode";
  if (message.includes("locked")) return "roomIsFull";
  return "connectionError";
}

// the server rejected the ticket, unlike when there is no connection
const isRejected = (error: unknown): boolean =>
  error instanceof MatchMakeError || error instanceof ServerError;

// the server without /api/v1, works in dev and production
const createClient = () =>
  new Client(new URL(API_URL, window.location.href).origin);

// the game is a separate script, so it talks to React with browser events
const sendToGame = (type: string, detail: unknown): void => {
  window.dispatchEvent(new CustomEvent(type, { detail }));
};

function useColyseusGameRoom(): GameRoomState {
  const { user, loading } = useAuth();
  const username = user?.username ?? null;
  const router = useRouter();
  const connection = useRef<Connection | null>(null);
  const connecting = useRef(false);
  const leaving = useRef(false);
  const race = useRef<Race | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [warning, setWarning] = useState<Warning | null>(null);

  const attach = (joined: Connection, owner: string): void => {
    const key = ticketKey(owner, joined.roomId);
    const saveTicket = () => {
      localStorage.setItem(key, joined.reconnectionToken);
      sessionStorage.setItem(LAST_ROOM_KEY, joined.roomId);
    };
    let finished = false;
    connection.current = joined;
    leaving.current = false;
    race.current = null;
    joined.reconnection.minUptime = 0;

    joined.onMessage(
      MENSAJES_SERVIDOR.SALA,
      (data: Omit<Room, "localPlayerId">) => {
        if (data.phase === FASES.ESPERANDO) race.current = null;
        setRoom({ ...data, localPlayerId: joined.sessionId });
      },
    );
    joined.onMessage(MENSAJES_SERVIDOR.INICIO_CARRERA, (estado: Race) => {
      race.current = estado;
      sendRace();
    });
    joined.onMessage(
      MENSAJES_SERVIDOR.ESTADO_CARRERA,
      (estado: Partial<EstadoJuego>) => {
        if (race.current) race.current = { ...race.current, ...estado };
        sendToGame(EVENTOS_SALA.ESTADO, estado);
      },
    );
    joined.onMessage(MENSAJES_SERVIDOR.EVENTOS, (eventos: EventoJuego[]) =>
      sendToGame(EVENTOS_SALA.EVENTOS, eventos),
    );
    joined.onMessage(MENSAJES_SERVIDOR.PARTIDA_TERMINADA, () => {
      finished = true;
    });
    joined.onDrop(() => setReconnecting(true));
    joined.onReconnect(() => {
      // it changes with every reconnection, but after this event
      queueMicrotask(saveTicket);
      setReconnecting(false);
    });
    joined.onLeave(() => {
      if (connection.current !== joined) return;
      connection.current = null;
      race.current = null;
      sessionStorage.removeItem(LAST_ROOM_KEY);
      if (leaving.current || finished) localStorage.removeItem(key);
      if (!leaving.current) {
        setWarning(finished ? "finishedGame" : "connectionError");
      }
      setReconnecting(false);
      setRoom(null);
    });
    saveTicket();
  };

  const sendRace = (): void => {
    if (!race.current || !connection.current) return;
    sendToGame(EVENTOS_SALA.CARRERA, {
      estado: race.current,
      jugadorLocalId: connection.current.sessionId,
    });
  };

  // one connection at a time, so pressing a button twice does nothing
  const connect = async (
    open: (owner: string) => Promise<Connection>,
    onError: (error: unknown) => void,
  ): Promise<void> => {
    if (!username || connecting.current || connection.current) return;
    connecting.current = true;
    setWarning(null);
    try {
      attach(await open(username), username);
    } catch (error) {
      onError(error);
    } finally {
      connecting.current = false;
    }
  };

  const reconnectOrJoin = async (
    owner: string,
    code: string,
  ): Promise<Connection> => {
    const key = ticketKey(owner, code);
    const ticket = localStorage.getItem(key);
    if (ticket) {
      try {
        return await createClient().reconnect(ticket);
      } catch (error) {
        if (!isRejected(error)) throw error;
        localStorage.removeItem(key);
      }
    }
    return createClient().joinById(code);
  };

  const leave = (): void => {
    if (!connection.current) return;
    leaving.current = true;
    void connection.current.leave();
  };

  // after reloading the page, go back to the room of this tab
  const restore = useEffectEvent((owner: string): void => {
    if (connecting.current || connection.current) return;
    const code = sessionStorage.getItem(LAST_ROOM_KEY);
    if (!code) return;
    const ticket = localStorage.getItem(ticketKey(owner, code));
    if (!ticket) return;
    setReconnecting(true);
    void connect(
      () => createClient().reconnect(ticket),
      (error) => {
        if (isRejected(error)) {
          localStorage.removeItem(ticketKey(owner, code));
          sessionStorage.removeItem(LAST_ROOM_KEY);
        }
        setWarning(isRejected(error) ? "finishedGame" : "connectionError");
        router.replace("/lobby");
      },
    ).finally(() => setReconnecting(false));
  });

  const onUserChange = useEffectEvent((owner: string | null): void => {
    if (owner) restore(owner);
    else leave(); // logged out
  });

  useEffect(() => {
    if (!loading) queueMicrotask(() => onUserChange(username));
  }, [loading, username]);

  // the game asks for the race when its page loads, and sends the clicks
  const onGameRequest = useEffectEvent(sendRace);
  useEffect(() => {
    const onMove = (event: Event) => {
      connection.current?.send(
        MENSAJES_CLIENTE.MOVER,
        (event as CustomEvent).detail,
      );
    };
    const onRequest = () => onGameRequest();
    window.addEventListener(EVENTOS_SALA.MOVER, onMove);
    window.addEventListener(EVENTOS_SALA.PEDIR_CARRERA, onRequest);
    return () => {
      window.removeEventListener(EVENTOS_SALA.MOVER, onMove);
      window.removeEventListener(EVENTOS_SALA.PEDIR_CARRERA, onRequest);
    };
  }, []);

  // each phase has its page, and without a room it goes back to the lobby
  const phase = room?.phase ?? null;
  const lastPhase = useRef<Phase | null>(null);
  useEffect(() => {
    if (phase === lastPhase.current) return;
    lastPhase.current = phase;
    const isRace = phase !== null && phase !== FASES.ESPERANDO;
    router.push(isRace ? "/ingame" : "/lobby");
  }, [phase, router]);

  return {
    room,
    reconnecting,
    warning,
    discardWarning: () => setWarning(null),
    create: () =>
      connect(
        () => createClient().create(NOMBRE_SALA),
        (error) => setWarning(toWarning(error)),
      ),
    join: (code) =>
      connect(
        (owner) => reconnectOrJoin(owner, code.trim().toUpperCase()),
        (error) => setWarning(toWarning(error)),
      ),
    start: () => connection.current?.send(MENSAJES_CLIENTE.EMPEZAR),
    ready: () => connection.current?.send(MENSAJES_CLIENTE.LISTO),
    playAgain: () => connection.current?.send(MENSAJES_CLIENTE.JUGAR_OTRA_VEZ),
    leave,
  };
}

const GameRoomContext = createContext<GameRoomState | null>(null);

export function GameRoomProvider({ children }: { children: ReactNode }) {
  const gameRoom = useColyseusGameRoom();
  return <GameRoomContext value={gameRoom}>{children}</GameRoomContext>;
}

export function useGameRoom(): GameRoomState {
  const gameRoom = useContext(GameRoomContext);
  if (!gameRoom) {
    throw new Error("useGameRoom must be used inside <GameRoomProvider>");
  }
  return gameRoom;
}
