"use client";

import { useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Transaction } from "@solana/web3.js";
import { useAccount } from "./Providers";
import { explorerTx } from "@/lib/config";

type Props = {
  slug: string;
  priceUsd: number;
  /** Precio aproximado en SOL al cambio actual (el exacto se fija al comprar). */
  approxSol: number | null;
  available: boolean;
  hasFile: boolean;
};

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function TunnelActions({ slug, priceUsd, approxSol, available, hasFile }: Props) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { setVisible } = useWalletModal();
  const { sessionWallet, owned, login, refresh } = useAccount();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paidSig, setPaidSig] = useState<string | null>(null);

  const free = priceUsd <= 0;
  const usd = `US$${priceUsd.toFixed(2)}`;
  const sol = approxSol ? `≈ ${approxSol} SOL` : "se paga en SOL";
  const isOwner = owned.includes(slug);
  const downloadHref = `/api/download/${slug}`;

  if (free) {
    return (
      <div className="actions">
        <div className="price price-free">Gratis</div>
        {hasFile ? (
          <a className="btn btn-primary btn-lg" href={downloadHref}>
            Descargar pack SeventySeven
          </a>
        ) : null}
      </div>
    );
  }

  if (!available) {
    return (
      <div className="actions">
        <div className="price">{usd}</div>
        <p className="fine">{sol}</p>
        <button className="btn btn-lg" disabled>
          Próximamente
        </button>
      </div>
    );
  }

  if (isOwner) {
    return (
      <div className="actions">
        <div className="price price-owned">Ya es tuyo</div>
        <a className="btn btn-primary btn-lg" href={downloadHref}>
          Descargar túnel
        </a>
        {paidSig && (
          <a className="tx-link" href={explorerTx(paidSig)} target="_blank" rel="noreferrer">
            Ver pago en Solscan
          </a>
        )}
      </div>
    );
  }

  async function buy() {
    setError(null);
    try {
      if (!publicKey) {
        setVisible(true);
        return;
      }
      if (sessionWallet !== publicKey.toBase58()) {
        setBusy("Firma el mensaje en tu wallet para iniciar sesión…");
        if (!(await login())) throw new Error("No se pudo iniciar sesión.");
      }

      setBusy("Preparando el pedido…");
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "No se pudo crear el pedido.");

      setBusy(`Confirma el pago de ${data.priceSol} SOL en tu wallet…`);
      const tx = Transaction.from(base64ToBytes(data.transaction));
      await sendTransaction(tx, connection);

      setBusy("Verificando el pago en la blockchain…");
      for (let i = 0; i < 45; i++) {
        const c = await fetch("/api/checkout/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: data.reference }),
        });
        if (c.status === 202) {
          await sleep(2000);
          continue;
        }
        const res = await c.json();
        if (!c.ok) throw new Error(res.error || "No se pudo verificar el pago.");
        setPaidSig(res.signature);
        await refresh();
        return;
      }
      throw new Error(
        "El pago tarda en confirmarse. Si ya salió de tu wallet, recarga la página en un minuto."
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/reject|cancel/i.test(msg) ? "Cancelaste la operación en tu wallet." : msg);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="actions">
      <div className="price">{usd}</div>
      <p className="fine">{sol}</p>
      <button className="btn btn-primary btn-lg" onClick={buy} disabled={!!busy}>
        {busy ? "Procesando…" : publicKey ? `Comprar por ${usd}` : "Conectar wallet para comprar"}
      </button>
      {busy && <p className="status">{busy}</p>}
      {error && <p className="status status-error">{error}</p>}
      <p className="fine">Pago único en SOL al cambio del momento. Es tuyo para siempre en esta wallet.</p>
    </div>
  );
}
