import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { tunnels, getTunnel, isFree } from "@/data/tunnels";
import TunnelArt from "@/components/TunnelArt";
import TunnelActions from "@/components/TunnelActions";
import { formatUsd } from "@/lib/pricing";
import { getSolUsd, usdToSol } from "@/lib/sol-price";

// The SOL price is recalculated every 5 minutes.
export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tunnels.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTunnel((await params).slug);
  return t ? { title: `${t.title} on Mac — SeventySeven`, description: t.tagline } : {};
}

export default async function TunnelPage({ params }: Props) {
  const t = getTunnel((await params).slug);
  if (!t) notFound();
  const hasFile = t.status === "disponible" && !!t.file;
  const solUsd = isFree(t) ? null : await getSolUsd().catch(() => null);
  const approxSol = solUsd ? usdToSol(t.priceUsd, solUsd) : null;

  return (
    <div className="wrap tunnel">
      <Link href="/#catalog" className="back">
        ← Catalog
      </Link>

      <div className="tunnel-head">
        <TunnelArt title={t.title} large image={t.heroImage} logo={t.logoImage} />
        <div className="tunnel-intro">
          <div className="tags">
            <span className={isFree(t) ? "tag tag-free" : "tag"}>{isFree(t) ? "Free" : "One-time payment"}</span>
            {t.status === "proximamente" && <span className="tag tag-soon">Coming soon</span>}
          </div>
          <h1>{t.title}</h1>
          <p className="lead">{t.tagline}</p>
          <dl className="specs">
            <div>
              <dt>How it runs</dt>
              <dd>{t.engine}</dd>
            </div>
            <div>
              <dt>You need</dt>
              <dd>{t.requires}</dd>
            </div>
            {!isFree(t) && t.gamePriceUsd !== undefined && (
              <div>
                <dt>The game costs on Steam</dt>
                <dd>{formatUsd(t.gamePriceUsd)} · a tunnel never costs more than the game</dd>
              </div>
            )}
            {!isFree(t) && t.hours !== undefined && (
              <div>
                <dt>Work on this tunnel</dt>
                <dd>
                  {t.hoursFinal ? `${t.hours} h` : `~${t.hours} h (estimate, price may change)`}
                </dd>
              </div>
            )}
          </dl>
          <TunnelActions
            slug={t.slug}
            priceUsd={t.priceUsd}
            approxSol={approxSol}
            available={t.status === "disponible"}
            hasFile={hasFile}
          />
        </div>
      </div>

      <div className="tunnel-cols">
        <section>
          <h2>What you get</h2>
          <ul className="list">
            {t.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {t.originals && (
            <>
              <h2>SeventySeven exclusives</h2>
              <ul className="list list-star">
                {t.originals.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section>
          {t.steps && (
            <>
              <h2>Setup</h2>
              <ol className="steps">
                {t.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </>
          )}
          {t.links && (
            <div className="links">
              {t.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
          {t.notes && (
            <div className="notes inked">
              {t.notes.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
