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
  /** Approximate SOL price at the current rate (the exact price is set at purchase). */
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
  const sol = approxSol ? `≈ ${approxSol} SOL` : "paid in SOL";
  const isOwner = owned.includes(slug);
  const downloadHref = `/api/download/${slug}`;

  if (free) {
    return (
      <div className="actions">
        <div className="price price-free">Free</div>
        {hasFile ? (
          <a className="btn btn-primary btn-lg" href={downloadHref}>
            Download SeventySeven pack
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
          Coming soon
        </button>
      </div>
    );
  }

  if (isOwner) {
    return (
      <div className="actions">
        <div className="price price-owned">You own this</div>
        <a className="btn btn-primary btn-lg" href={downloadHref}>
          Download tunnel
        </a>
        {paidSig && (
          <a className="tx-link" href={explorerTx(paidSig)} target="_blank" rel="noreferrer">
            View payment on Solscan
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
        setBusy("Sign the message in your wallet to sign in…");
        if (!(await login())) throw new Error("Could not sign in.");
      }

      setBusy("Preparing your order…");
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not create the order.");

      setBusy(`Confirm the ${data.priceSol} SOL payment in your wallet…`);
      const tx = Transaction.from(base64ToBytes(data.transaction));
      await sendTransaction(tx, connection);

      setBusy("Verifying the payment on-chain…");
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
        if (!c.ok) throw new Error(res.error || "Could not verify the payment.");
        setPaidSig(res.signature);
        await refresh();
        return;
      }
      throw new Error(
        "The payment is taking a while to confirm. If it already left your wallet, reload the page in a minute."
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/reject|cancel/i.test(msg) ? "You cancelled in your wallet." : msg);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="actions">
      <div className="price">{usd}</div>
      <p className="fine">{sol}</p>
      <button className="btn btn-primary btn-lg" onClick={buy} disabled={!!busy}>
        {busy ? "Processing…" : publicKey ? `Buy for ${usd}` : "Connect wallet to buy"}
      </button>
      {busy && <p className="status">{busy}</p>}
      {error && <p className="status status-error">{error}</p>}
      <p className="fine">One-time payment in SOL at the current rate. Yours forever on this wallet.</p>
    </div>
  );
}
