import Link from "next/link";
import { tunnels, isFree } from "@/data/tunnels";
import TunnelArt from "@/components/TunnelArt";
import { formatUsd } from "@/lib/pricing";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">Para Mac con Apple Silicon · M1 a M4</p>
          <h1>
            Cada juego, afinado a mano
            <br />
            para correr como nativo.
          </h1>
          <p className="lead">
            Nada de "a veces anda, a veces no". Cada túnel de SeventySeven se prueba juego por juego, con
            presets por chip, mods y shaders listos. Pagas solo por el juego que quieres jugar, una vez, en SOL, y un túnel nunca cuesta más que el juego.
          </p>
          <div className="hero-cta">
            <a href="#catalogo" className="btn btn-primary btn-lg">
              Ver catálogo
            </a>
            <a href="#como-funciona" className="btn btn-ghost btn-lg">
              Cómo funciona
            </a>
          </div>
        </div>
      </section>

      <section id="catalogo" className="wrap section">
        <h2>Catálogo</h2>
        <div className="grid">
          {tunnels.map((t) => (
            <Link key={t.slug} href={`/tunel/${t.slug}`} className="card">
              <TunnelArt title={t.title} hue={t.hue} />
              <div className="card-body">
                <div className="card-top">
                  <h3>{t.title}</h3>
                  <span className={isFree(t) ? "tag tag-free" : "tag"}>
                    {isFree(t) ? "Gratis" : formatUsd(t.priceUsd)}
                  </span>
                </div>
                <p className="muted">{t.tagline}</p>
                {t.status === "proximamente" && <span className="tag tag-soon">Próximamente</span>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="wrap section">
        <h2>Cómo funciona</h2>
        <ol className="how">
          <li>
            <strong>Elige tu juego</strong>
            <span>Cada túnel dice qué necesitas: por ejemplo, tu copia del juego en Steam.</span>
          </li>
          <li>
            <strong>Paga con tu wallet</strong>
            <span>Pago único en SOL con Phantom, Solflare o Backpack. Lo verificamos en la blockchain.</span>
          </li>
          <li>
            <strong>Descarga y juega</strong>
            <span>Instalas el túnel, apuntas a tu juego y listo. Queda ligado a tu wallet para siempre.</span>
          </li>
        </ol>
      </section>
    </>
  );
}
