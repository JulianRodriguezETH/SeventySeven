"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ConnectionProvider, WalletProvider, useWallet } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import bs58 from "bs58";
import { RPC_URL } from "@/lib/config";
import "@solana/wallet-adapter-react-ui/styles.css";

type Account = {
  /** Wallet con sesión iniciada en el servidor (no solo conectada). */
  sessionWallet: string | null;
  owned: string[];
  loading: boolean;
  refresh: () => Promise<void>;
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
};

const AccountContext = createContext<Account | null>(null);

export function useAccount(): Account {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount fuera de <Providers>");
  return ctx;
}

function AccountProvider({ children }: { children: React.ReactNode }) {
  const { publicKey, signMessage, disconnect } = useWallet();
  const [sessionWallet, setSessionWallet] = useState<string | null>(null);
  const [owned, setOwned] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const r = await fetch("/api/me", { cache: "no-store" });
    const data = await r.json();
    setSessionWallet(data.wallet);
    setOwned(data.owned ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async () => {
    if (!publicKey || !signMessage) return false;
    const wallet = publicKey.toBase58();
    const { message } = await (
      await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet }),
      })
    ).json();
    const sig = await signMessage(new TextEncoder().encode(message));
    const r = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wallet, signature: bs58.encode(sig) }),
    });
    await refresh();
    return r.ok;
  }, [publicKey, signMessage, refresh]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await disconnect().catch(() => undefined);
    await refresh();
  }, [disconnect, refresh]);

  const value = useMemo(
    () => ({ sessionWallet, owned, loading, refresh, login, logout }),
    [sessionWallet, owned, loading, refresh, login, logout]
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  // Lista vacía: las wallets modernas (Phantom, Solflare, Backpack...) se
  // detectan solas con el estándar Wallet Standard.
  const wallets = useMemo(() => [], []);
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <AccountProvider>{children}</AccountProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
