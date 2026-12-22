"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useAccount } from "./Providers";

type Props = { slug: string; title: string; steam: string };

type State =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; appUrl: string }
  | { kind: "error"; message: string };

/** Signs the tunnel's license for this Steam account and hands it back to the SeventySeven app. */
export default function ActivateLicense({ slug, title, steam }: Props) {
  const { publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const { sessionWallet, owned, loading, login } = useAccount();
  const [state, setState] = useState<State>({ kind: "idle" });
  const started = useRef(false);

  const validSteam = /^7656119\d{10}$/.test(steam);

  const activate = useCallback(async () => {
    setState({ kind: "working" });
    try {
      const r = await fetch(`/api/license/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steam }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || typeof data.key !== "string") throw new Error(data.error ?? "Could not activate.");
      const appUrl = `seventyseven://license?slug=${encodeURIComponent(slug)}&key=${encodeURIComponent(data.key)}`;
      setState({ kind: "done", appUrl });
      window.location.href = appUrl;
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }, [slug, steam]);

  // Already signed in with the wallet that bought it: activate right away, no clicks.
  useEffect(() => {
    if (!validSteam || loading || started.current) return;
    if (sessionWallet && owned.includes(slug)) {
      started.current = true;
      activate();
    }
  }, [validSteam, loading, sessionWallet, owned, slug, activate]);

  async function signInAndActivate() {
    if (!publicKey) {
      setVisible(true);
      return;
    }
    if (sessionWallet !== publicKey.toBase58() && !(await login())) {
      setState({ kind: "error", message: "Could not sign in." });
      return;
    }
    started.current = true;
    activate();
  }

  if (!validSteam) {
    return <p className="lead">Open this page from the SeventySeven app, with Steam signed in.</p>;
  }

  if (state.kind === "done") {
    return (
      <div className="actions">
        <p className="lead">Done. Going back to SeventySeven…</p>
        <a className="btn btn-primary btn-lg" href={state.appUrl}>
          Open SeventySeven
        </a>
      </div>
    );
  }

  const busy = state.kind === "working" || loading;
  const signedInOwner = !!sessionWallet && owned.includes(slug);

  return (
    <div className="actions">
      <p className="lead">Setting up your {title} tunnel on this Steam account.</p>
      {!signedInOwner && (
        <button className="btn btn-primary btn-lg" onClick={signInAndActivate} disabled={busy}>
          {publicKey ? "Sign in with the wallet you bought it with" : "Connect wallet"}
        </button>
      )}
      {busy && <p className="fine">Working…</p>}
      {state.kind === "error" && (
        <>
          <p className="fine">{state.message}</p>
          {signedInOwner && (
            <button className="btn btn-lg" onClick={activate}>
              Try again
            </button>
          )}
        </>
      )}
    </div>
  );
}
