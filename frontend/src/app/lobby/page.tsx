"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import icon from "@/../public/icon.svg";
import group from "@/../public/group.png";
import HeaderNav from "@/app/components/HeaderNav";
import DialogoEspera from "@/app/components/DialogoEspera";
import { useAuth } from "@/app/components/AuthProvider";
import { useGameRoom, type Warning } from "@/lib/room";
import { LIMITES_SALA } from "@/../public/game/constantes.js";
import styles from "./lobby.module.css";

const STATIC_ONLY = process.env.NEXT_PUBLIC_STATIC_ONLY === "true";

type Origin = "top" | "create" | "join";

// the lobby shows why someone could not enter a room. A game finished by the
// host is shown on every page by AvisosConexion
const WARNINGS: Partial<Record<Warning, string>> = {
  invalidCode:
    "No existe una partida con ese código. Revísalo y vuelve a intentarlo.",
  roomIsFull: `Esa partida está llena: ya tiene ${LIMITES_SALA.MAXIMO_JUGADORES} jugadores.`,
  gameAlreadyRunning:
    "Esa partida ya empezó. Espera a que termine o crea una nueva.",
  alreadyInside: "Ya estás dentro de esa partida en otra pestaña.",
  connectionError:
    "No se pudo conectar con el servidor. Revisa tu conexión y vuelve a intentarlo.",
};

export default function LobbyPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { create, join, warning, discardWarning } = useGameRoom();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  // where the last attempt was made, so its warning is seen next to it on a
  // phone. Without an attempt (a lost connection) it goes at the top
  const [origin, setOrigin] = useState<Origin>("top");
  const message = warning ? WARNINGS[warning] : undefined;

  const run = async (from: Origin, connect: () => Promise<void>) => {
    setOrigin(from);
    setBusy(true);
    try {
      await connect();
    } finally {
      setBusy(false);
    }
  };

  // without the server, GitHub Pages only has the solo race
  const onCreate = () => {
    if (STATIC_ONLY) router.push("/ingame");
    else void run("create", create);
  };

  const onJoin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void run("join", () => join(code));
  };

  const notice = (place: Origin) =>
    message &&
    origin === place && (
      <p className={`notice ${styles.warning}`} role="alert">
        {message}
        <button
          type="button"
          className="buttonSecondary"
          onClick={() => {
            discardWarning();
            setOrigin("top");
          }}
        >
          Cerrar
        </button>
      </p>
    );

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <img src={icon.src} alt="Hurry to the Top" width={64} height={64} />
        </Link>
        <HeaderNav />
        <p className={styles.player}>{user?.username}</p>
      </header>

      <main className={styles.lobby}>
        <h1 className={styles.title}>Lobby de partidas</h1>

        {notice("top")}

        <section className={`card ${styles.panel}`}>
          <h2>{STATIC_ONLY ? "Carrera en solitario" : "Crear partida"}</h2>
          <img
            src={icon.src}
            alt="Logo de Hurry to the Top"
            width={180}
            height={180}
            className={`imageFx ${styles.picture}`}
          />
          <p className={styles.description}>
            {STATIC_ONLY
              ? "Corre contra el tiempo. Las salas multijugador necesitan el servidor del juego."
              : `Serás el anfitrión: comparte el código y empieza cuando haya de ${LIMITES_SALA.MINIMO_JUGADORES} a ${LIMITES_SALA.MAXIMO_JUGADORES} jugadores.`}
          </p>
          <button type="button" onClick={onCreate} disabled={busy}>
            {STATIC_ONLY ? "Jugar" : "Crear"}
          </button>
          {notice("create")}
        </section>

        <section className={`card ${styles.panel}`}>
          <h2>Unirse a partida</h2>
          <img
            src={group.src}
            alt="Grupo de jugadores"
            width={300}
            height={300}
            className={`imageFx ${styles.picture}`}
          />
          <form className={styles.joinForm} onSubmit={onJoin}>
            <label htmlFor="codigo-partida">Código de partida</label>
            <input
              type="text"
              id="codigo-partida"
              name="codigo-partida"
              className={styles.codeInput}
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                if (warning) discardWarning();
              }}
              minLength={LIMITES_SALA.LARGO_CODIGO}
              maxLength={LIMITES_SALA.LARGO_CODIGO}
              pattern="[A-Za-z]+"
              title={`${LIMITES_SALA.LARGO_CODIGO} letras, por ejemplo ABCD`}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              disabled={STATIC_ONLY}
            />
            <button type="submit" disabled={STATIC_ONLY || busy}>
              Unirse
            </button>
          </form>
          {notice("join")}
          {STATIC_ONLY && (
            <p className={styles.description}>
              Para unirse a una partida se necesita el servidor del juego.
            </p>
          )}
        </section>
      </main>

      <DialogoEspera />

      <footer className={styles.tabBar}>
        <nav aria-label="Navegación del lobby">
          <ul className={styles.tabs}>
            <li>
              <Link
                href="/lobby"
                className={`${styles.tab} ${styles.iconMatch}`}
              >
                Partida
              </Link>
            </li>
            <li>
              <Link href="/" className={`${styles.tab} ${styles.iconHome}`}>
                Inicio
              </Link>
            </li>
            <li className={`${styles.tab} ${styles.iconInbox}`}>Buzón</li>
          </ul>
        </nav>
      </footer>
    </>
  );
}
