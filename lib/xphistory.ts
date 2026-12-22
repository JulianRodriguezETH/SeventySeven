import "server-only";
import { createPrivateKey, sign, type KeyObject } from "crypto";

// XPhistory license, signed here when someone who bought the Terraria tunnel installs it.
//
// The player never types it: the SeventySeven app opens /activate/<slug>, this signs the license for
// that Steam account, and the app saves it where XPhistory reads it. XPhistory checks it offline
// with its public key (~/XPhistory/Ruta/Licencia.cs).
//
// Format (same as ~/XPhistory/herramientas/licencias/generar.py):
//   XPH1.<base64url of "XPH1|<permissions>|<SteamID64>|<YYYY-MM-DD>|<note>">.<base64url of the DER signature>
// ECDSA P-256 / SHA-256. The private key lives in the XPHISTORY_PRIVATE_KEY environment variable, never in the code.

/** Permissions XPhistory understands: the full Terraria route and the mod guides. */
const PERMISSIONS = "mods,ruta";

let key: KeyObject | null = null;

function privateKey(): KeyObject {
  if (key) return key;
  const pem = process.env.XPHISTORY_PRIVATE_KEY;
  if (!pem) throw new Error("XPHISTORY_PRIVATE_KEY is missing.");
  // Hosting dashboards often store the PEM on one line with literal \n.
  key = createPrivateKey(pem.includes("\\n") ? pem.replace(/\\n/g, "\n") : pem);
  if (key.asymmetricKeyType !== "ec") throw new Error("XPHISTORY_PRIVATE_KEY must be an EC (P-256) key.");
  return key;
}

/** A SteamID64 of an individual account: 17 digits, starting with 7656119. */
export function isSteamId64(v: unknown): v is string {
  return typeof v === "string" && /^7656119\d{10}$/.test(v);
}

/** Signs a license for this Steam account. `note` identifies the purchase (no "|"). */
export function signLicense(steamId64: string, note: string): string {
  if (!isSteamId64(steamId64)) throw new Error("Invalid SteamID64.");
  const cleanNote = note.replace(/\|/g, "");
  const date = new Date().toISOString().slice(0, 10);
  const data = Buffer.from(`XPH1|${PERMISSIONS}|${steamId64}|${date}|${cleanNote}`, "utf8");
  // For EC keys Node signs in DER by default, which is what XPhistory expects (Rfc3279DerSequence).
  const signature = sign("sha256", data, { key: privateKey(), dsaEncoding: "der" });
  return `XPH1.${data.toString("base64url")}.${signature.toString("base64url")}`;
}
