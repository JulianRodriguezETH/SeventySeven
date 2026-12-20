"use client";

import dynamic from "next/dynamic";

// The wallet button only exists in the browser.
const WalletMultiButton = dynamic(
  async () => (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false, loading: () => <button className="btn btn-ghost" disabled>Wallet</button> }
);

export default function WalletButton() {
  return <WalletMultiButton className="wallet-btn" />;
}
