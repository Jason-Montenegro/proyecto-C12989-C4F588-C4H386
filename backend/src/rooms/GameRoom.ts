import {
  Room,
  ServerError,
  matchMaker,
  type AuthContext,
  type Client,
} from "colyseus";
import {
  ACCIONES,
  ERRORES_SALA,
  FASES,
  MENSAJES_CLIENTE,
  MENSAJES_SERVIDOR,
  SPRITES,
} from "../../../frontend/public/game/constantes.js";
import { crearEstadoInicial } from "../../../frontend/public/game/estado.js";
import { CIRCUITO_1 } from "../../../frontend/public/game/mapas/circuito1.js";
import { aplicarAccion } from "../../../frontend/public/game/reglas/acciones.js";
import { actualizarEstado } from "../../../frontend/public/game/reglas/actualizar.js";
import type {
  EstadoJuego,
  EventoJuego,
} from "../../../frontend/public/game/tipos.js";
import type { SessionUser } from "../models/SessionToken.ts";
import AuthService from "../services/AuthService.ts";
import { getSessionUser } from "../session.ts";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 10;
const CODE_LENGTH = 4;
const TICK_MS = 50; // 20 times per second
const HOST_RECONNECT_SECONDS = 30;

// any of the values of FASES
type Phase = (typeof FASES)[keyof typeof FASES];

// same shape as RoomPlayer in frontend/src/lib/room.tsx
type Player = {
  id: string;
  name: string;
  isHost: boolean;
  isOnline: boolean;
  isReady: boolean;
};

type GameClient = Client<{ auth: SessionUser }>;

const randomCode = () =>
  Array.from({ length: CODE_LENGTH }, () =>
    String.fromCharCode(65 + Math.floor(Math.random() * 26)),
  ).join("");

// Colyseus would put the host in the other match if the code was repeated
const createCode = () => {
  let code = randomCode();
  while (matchMaker.getLocalRoomById(code)) code = randomCode();
  return code;
};

export class GameRoom extends Room<{ client: GameClient }> {
  override maxClients = MAX_PLAYERS;

  private phase: Phase = FASES.ESPERANDO;
  private players: Player[] = [];
  private waitingHost: number | null = null;
  private estado: EstadoJuego | null = null;

  override onCreate() {
    this.roomId = createCode();

    this.onMessage(MENSAJES_CLIENTE.EMPEZAR, (client) => this.start(client));
    this.onMessage(MENSAJES_CLIENTE.MOVER, (client, data: unknown) =>
      this.move(client, data),
    );
    this.onMessage(MENSAJES_CLIENTE.LISTO, (client) => this.ready(client));
    this.onMessage(MENSAJES_CLIENTE.JUGAR_OTRA_VEZ, (client) =>
      this.playAgain(client),
    );

    this.clock.setInterval(() => this.tick(TICK_MS), TICK_MS);
    this.clock.setInterval(() => this.countHostDown(), 1000);
  }

  override async onAuth(
    _client: GameClient,
    _options: unknown,
    context: AuthContext,
  ) {
    const user = await this.findUser(context.headers.get("cookie") ?? "");
    this.checkCanJoin(user.username);
    return user;
  }

  override onJoin(client: GameClient) {
    const { username } = client.auth!;
    // the room may have changed since onAuth
    this.checkCanJoin(username);
    this.players.push({
      id: client.sessionId,
      name: username,
      isHost: this.players.length === 0, // the first one
      isOnline: true,
      isReady: false,
    });
    this.sendRoom();
  }

  override onDrop(client: GameClient) {
    const player = this.find(client);
    if (!player) return;
    this.setOnline(player, false);
    if (player.isHost) this.waitingHost = HOST_RECONNECT_SECONDS;
    // when they don't come back it rejects and Colyseus calls onLeave. The
    // catch keeps that rejection from stopping the server
    this.allowReconnection(
      client,
      player.isHost ? HOST_RECONNECT_SECONDS : "manual",
    ).catch(() => undefined);
    this.sendRoom();
  }

  override onReconnect(client: GameClient) {
    const player = this.find(client);
    if (!player) return;
    this.setOnline(player, true);
    if (player.isHost) this.waitingHost = null;
    this.sendRoom();
    if (this.estado) client.send(MENSAJES_SERVIDOR.INICIO_CARRERA, this.estado);
  }

  override onLeave(client: GameClient) {
    const player = this.find(client);
    if (!player) return;
    this.players = this.players.filter((other) => other !== player);
    if (player.isHost) {
      this.broadcast(MENSAJES_SERVIDOR.PARTIDA_TERMINADA);
      void this.disconnect();
      return;
    }
    if (this.estado) {
      this.estado.jugadores = this.estado.jugadores.filter(
        (jugador) => jugador.id !== player.id,
      );
    }
    this.sendRoom();
  }

  // messages: the ones which are not accepted are ignored

  private start(client: GameClient) {
    if (!this.find(client)?.isHost || this.phase !== FASES.ESPERANDO) return;
    const online = this.players.filter((player) => player.isOnline);
    if (online.length < MIN_PLAYERS) return;

    const estado = crearEstadoInicial(
      CIRCUITO_1,
      this.players.map((player, index) => ({
        id: player.id,
        nombre: player.name,
        esHumano: true,
        sprite: index === 0 ? SPRITES.JUGADOR_AZUL : SPRITES.JUGADOR_ROJO,
      })),
    );
    this.estado = estado;
    // someone may be offline since before the race
    this.players.forEach((player) => this.syncRacer(player));
    const eventos = aplicarAccion(estado, { tipo: ACCIONES.INICIAR });
    this.phase = FASES.EN_CARRERA;
    this.sendRoom();
    this.broadcast(MENSAJES_SERVIDOR.INICIO_CARRERA, estado);
    this.sendEvents(eventos);
  }

  private move(client: GameClient, data: unknown) {
    if (!this.estado || this.phase !== FASES.EN_CARRERA) return;
    const { x, y } = (data ?? {}) as { x?: unknown; y?: unknown };
    if (typeof x !== "number" || !Number.isFinite(x)) return;
    if (typeof y !== "number" || !Number.isFinite(y)) return;
    // the rules reject invalid moves, and only the sender is told why
    const rechazos = aplicarAccion(this.estado, {
      tipo: ACCIONES.MOVER,
      jugadorId: client.sessionId,
      destino: { x, y },
    });
    if (rechazos.length > 0) client.send(MENSAJES_SERVIDOR.EVENTOS, rechazos);
  }

  private ready(client: GameClient) {
    const player = this.find(client);
    if (!player || player.isHost || this.phase !== FASES.TERMINADA) return;
    player.isReady = true;
    this.sendRoom();
  }

  private playAgain(client: GameClient) {
    if (!this.find(client)?.isHost || this.phase !== FASES.TERMINADA) return;
    const everyoneReady = this.players.every(
      (player) => player.isHost || !player.isOnline || player.isReady,
    );
    if (!everyoneReady) return;
    this.phase = FASES.ESPERANDO;
    this.estado = null;
    this.players.forEach((player) => (player.isReady = false));
    this.sendRoom();
  }

  // timers

  private tick(dtMs: number) {
    if (!this.estado || this.phase !== FASES.EN_CARRERA) return;
    const eventos = actualizarEstado(this.estado, dtMs);
    const sinMapa: Partial<EstadoJuego> = { ...this.estado };
    delete sinMapa.mapa; // the map is sent once
    this.broadcast(MENSAJES_SERVIDOR.ESTADO_CARRERA, sinMapa);
    this.sendEvents(eventos);
    if (this.estado.fase === FASES.TERMINADA) {
      this.phase = FASES.TERMINADA;
      this.sendRoom();
    }
  }

  private countHostDown() {
    if (this.waitingHost === null || this.waitingHost === 0) return;
    this.waitingHost -= 1;
    this.sendRoom();
  }

  // helpers

  private async findUser(cookie: string): Promise<SessionUser> {
    const user = await getSessionUser(cookie);
    try {
      return await AuthService.getSession(user);
    } catch {
      throw new ServerError(401, ERRORES_SALA.SIN_SESION);
    }
  }

  private checkCanJoin(username: string) {
    if (this.phase !== FASES.ESPERANDO) {
      throw new ServerError(409, ERRORES_SALA.EN_CURSO);
    }
    if (this.players.some((player) => player.name === username)) {
      throw new ServerError(409, ERRORES_SALA.YA_DENTRO);
    }
  }

  private find(client: GameClient) {
    return this.players.find((player) => player.id === client.sessionId);
  }

  private setOnline(player: Player, isOnline: boolean) {
    player.isOnline = isOnline;
    this.syncRacer(player);
  }

  // an offline player does not count to end the race
  private syncRacer(player: Player) {
    const racer = this.estado?.jugadores.find(({ id }) => id === player.id);
    if (racer) racer.desconectado = !player.isOnline;
  }

  private sendRoom() {
    this.broadcast(MENSAJES_SERVIDOR.SALA, {
      code: this.roomId,
      phase: this.phase,
      players: this.players,
      waitingHost: this.waitingHost,
    });
  }

  private sendEvents(eventos: EventoJuego[]) {
    if (eventos.length > 0) this.broadcast(MENSAJES_SERVIDOR.EVENTOS, eventos);
  }
}
