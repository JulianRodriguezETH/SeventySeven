"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import WalletButton from "./WalletButton";
import { useAccount } from "./Providers";

export default function Header() {
  const { publicKey } = useWallet();
  const { sessionWallet, login, logout } = useAccount();
  const connected = publicKey?.toBase58();
  const needsLogin = connected && connected !== sessionWallet;

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="SeventySeven home">
          <span className="logo">SeventySeven</span>
        </Link>
        <nav className="header-actions">
          {needsLogin && (
            <button className="btn btn-primary btn-sm" onClick={() => login().catch(() => undefined)}>
              Sign in
            </button>
          )}
          {sessionWallet && !needsLogin && (
            <button className="btn btn-ghost btn-sm" onClick={() => logout()}>
              Sign out
            </button>
          )}
          <WalletButton />
        </nav>
      </div>
    </header>
  );
}
