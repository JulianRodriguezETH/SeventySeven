import Link from "next/link";
import { tunnels, isFree } from "@/data/tunnels";
import TunnelArt from "@/components/TunnelArt";
import { formatUsd } from "@/lib/pricing";

export default function Home() {
  const ready = tunnels.filter((t) => t.status === "disponible");

  return (
    <>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <img className="hero-bg-a" src="/art/lamia.jpg" alt="" />
          <img className="hero-bg-b" src="/art/lamia2.jpg" alt="" />
        </div>
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">For Apple Silicon Macs · M1 to M4</p>
            <span className="logo logo-lg">SeventySeven</span>
            <h1>
              Every game, tuned by hand
              <br />
              to run like native.
            </h1>
            <p className="lead">
              No more &ldquo;sometimes it works, sometimes it doesn&rsquo;t&rdquo;. Every SeventySeven tunnel is tested game
              by game, with per-chip presets and mods ready to go. Pay once, in SOL, only for the game you want to play —
              and a tunnel never costs more than the game itself.
            </p>
            <div className="hero-cta">
              <a href="#catalog" className="btn btn-primary btn-lg">
                Browse tunnels
              </a>
              <Link href="/get-the-app" className="btn btn-ghost btn-lg">
                Get the app
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="wrap section">
        <p className="eyebrow">Catalog</p>
        <h2>Tunnels</h2>
        <div className="grid">
          {ready.map((t) => (
            <Link key={t.slug} href={`/tunnel/${t.slug}`} className="card card-feature inked">
              <TunnelArt title={t.title} image={t.heroImage} logo={t.logoImage} />
              <div className="card-body">
                <div className="card-top">
                  <h3>{t.title}</h3>
                  <span className={isFree(t) ? "tag tag-free" : "tag"}>
                    {isFree(t) ? "Free" : formatUsd(t.priceUsd)}
                  </span>
                </div>
                <p className="muted">{t.tagline}</p>
                <span className="card-cta">Get the tunnel →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="wrap section">
        <p className="eyebrow">How it works</p>
        <h2>Three steps</h2>
        <ol className="how">
          <li className="inked">
            <strong>Pick your game</strong>
            <span>Each tunnel tells you what you need — for example, your own copy of the game on Steam.</span>
          </li>
          <li className="inked">
            <strong>Pay with your wallet</strong>
            <span>One-time payment in SOL with Phantom, Solflare or Backpack. We verify it on-chain.</span>
          </li>
          <li className="inked">
            <strong>Press Play</strong>
            <span>
              Open the tunnel file with the free <Link href="/get-the-app" style={{ textDecoration: "underline" }}>SeventySeven app</Link>.
              It sets everything up and launches the game.
            </span>
          </li>
        </ol>
      </section>
    </>
  );
}
