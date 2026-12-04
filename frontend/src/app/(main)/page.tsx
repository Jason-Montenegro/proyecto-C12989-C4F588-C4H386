import Link from "next/link";
import FeatureSection from "@/app/components/FeatureSection";
import group from "@/../public/group.png";
import ranking from "@/../public/ranking.png";
import speed from "@/../public/speed.png";
import styles from "./home.module.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Home() {
  return (
    <main className={styles.home}>
      <section className={styles.hero}>
        <h1 className={styles.title}>Hurry to the Top</h1>
        {/* muted and playsInline let it autoplay, also on phones */}
        <video
          className={styles.video}
          src={`${basePath}/videos/trailer.mp4`}
          poster={`${basePath}/videos/trailer.jpg`}
          aria-label="Fragmento de una carrera real entre dos jugadores"
          autoPlay
          muted
          loop
          playsInline
          controls
        >
          Tu navegador no puede reproducir el video.
        </video>
        <Link href="/lobby" className={`button ${styles.heroButton}`}>
          Jugar ahora
        </Link>
      </section>

      <FeatureSection
        title="Juega con tus amigos"
        image={group}
        imageAlt="Jugadores en una partida"
      >
        <p>
          Cada partida reúne de 2 a 10 jugadores que salen desde la misma línea
          y corren al mismo tiempo. Todos ven lo mismo en tiempo real, así que
          puedes chocar con tus amigos, rebotar con ellos y competir por la
          delantera en cada tramo del circuito.
        </p>
      </FeatureSection>

      <FeatureSection
        title="Clasifícate en el top"
        image={ranking}
        imageAlt="Tabla de clasificación"
        imageLeft={false}
      >
        <p>
          Tu tiempo de carrera cuenta. Termina rápido, evita los obstáculos que
          te hacen reaparecer y sube en la tabla de puntuaciones globales para
          demostrar quién es el más veloz.
        </p>
        <Link href="/lobby" className="button">
          Jugar ahora
        </Link>
      </FeatureSection>

      <FeatureSection
        title="Aprovecha el circuito"
        image={speed}
        imageAlt="Plataformas de impulso"
      >
        <p>
          Pisa una plataforma de impulso para ganar velocidad durante 2
          segundos, o esquiva las zonas de terreno lento. Elegir bien tu ruta
          entre muros, cajas móviles y agujeros puede decidir la carrera.
        </p>
      </FeatureSection>

      <p className={styles.finalCta}>
        <Link href="/lobby" className={`button ${styles.heroButton}`}>
          Jugar ahora
        </Link>
      </p>
    </main>
  );
}
