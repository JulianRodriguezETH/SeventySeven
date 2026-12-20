import "server-only";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { RPC_URL } from "./config";
import { SELLER } from "./server-config";

export const connection = new Connection(RPC_URL, "confirmed");

export function solToLamports(sol: number): number {
  return Math.round(sol * LAMPORTS_PER_SOL);
}

/** Builds the (unsigned) payment transaction with a unique reference. */
export async function buildPaymentTx(buyer: PublicKey, lamports: number) {
  const reference = Keypair.generate().publicKey;
  const { blockhash } = await connection.getLatestBlockhash("confirmed");

  const ix = SystemProgram.transfer({ fromPubkey: buyer, toPubkey: SELLER, lamports });
  // The reference is added as an extra (read-only) account so we can find
  // and validate this transaction later (same method as Solana Pay).
  ix.keys.push({ pubkey: reference, isSigner: false, isWritable: false });

  const tx = new Transaction({ recentBlockhash: blockhash, feePayer: buyer }).add(ix);
  const transaction = tx.serialize({ requireAllSignatures: false }).toString("base64");
  return { transaction, reference: reference.toBase58() };
}

export type VerifyResult =
  | { ok: true; signature: string }
  | { ok: false; pending: true }
  | { ok: false; pending: false; reason: string };

/**
 * Verifies on the blockchain that a confirmed transaction exists that:
 *  - includes the order reference,
 *  - was signed and paid for by the buyer's wallet,
 *  - increased the seller's balance by at least `lamports`,
 *  - did not fail.
 */
export async function verifyPayment(opts: {
  reference: string;
  buyer: string;
  lamports: number;
}): Promise<VerifyResult> {
  const reference = new PublicKey(opts.reference);
  const sigs = await connection.getSignaturesForAddress(reference, { limit: 5 }, "confirmed");
  if (sigs.length === 0) return { ok: false, pending: true };

  for (const s of sigs) {
    if (s.err) continue;
    const tx = await connection.getParsedTransaction(s.signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
    if (!tx || !tx.meta || tx.meta.err) continue;

    const accounts = tx.transaction.message.accountKeys.map((a) => ({
      key: a.pubkey.toBase58(),
      signer: a.signer,
    }));
    const hasRef = accounts.some((a) => a.key === opts.reference);
    const buyerSigned = accounts.some((a) => a.key === opts.buyer && a.signer);
    const i = accounts.findIndex((a) => a.key === SELLER.toBase58());
    if (!hasRef || !buyerSigned || i < 0) continue;

    const received = tx.meta.postBalances[i] - tx.meta.preBalances[i];
    if (received >= opts.lamports) return { ok: true, signature: s.signature };
  }
  return { ok: false, pending: false, reason: "No valid payment was found for this order." };
}
