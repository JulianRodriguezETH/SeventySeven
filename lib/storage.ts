import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { createHmac } from "crypto";
import { S3Client, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Tunnel files live in a PRIVATE Cloudflare R2 bucket.
// Never in the repo or inside the website deployment.
// In development, without R2 configured, they are read from ./private-files.

const r2 = (() => {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) return null;
  return {
    bucket: R2_BUCKET,
    client: new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    }),
  };
})();

export type Download =
  | { kind: "redirect"; url: string }
  | { kind: "local"; file: string; size: number }
  | { kind: "missing" };

const LINK_TTL_SECONDS = 300;

// Preferred option: a Cloudflare Worker next to the bucket (workers/downloads). The site signs
// "<file>:<expires>" with DOWNLOAD_SECRET and the Worker only serves it if the signature is valid.
function signedWorkerUrl(key: string): string | null {
  const base = process.env.DOWNLOAD_BASE_URL;
  const secret = process.env.DOWNLOAD_SECRET;
  if (!base || !secret) return null;
  const exp = Math.floor(Date.now() / 1000) + LINK_TTL_SECONDS;
  const sig = createHmac("sha256", secret).update(`${key}:${exp}`).digest("hex");
  return `${base.replace(/\/$/, "")}/${encodeURIComponent(key)}?exp=${exp}&sig=${sig}`;
}

export async function getDownload(fileName: string): Promise<Download> {
  const key = path.basename(fileName);

  const signed = signedWorkerUrl(key);
  if (signed) {
    const head = await fetch(signed, { method: "HEAD", cache: "no-store" }).catch(() => null);
    if (!head || head.status === 404) return { kind: "missing" };
    if (!head.ok) throw new Error(`Download service error (${head.status}).`);
    return { kind: "redirect", url: signed };
  }

  if (r2) {
    try {
      await r2.client.send(new HeadObjectCommand({ Bucket: r2.bucket, Key: key }));
    } catch {
      return { kind: "missing" };
    }
    const url = await getSignedUrl(
      r2.client,
      new GetObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        ResponseContentDisposition: `attachment; filename="${key}"`,
      }),
      { expiresIn: LINK_TTL_SECONDS }
    );
    return { kind: "redirect", url };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Configure R2 (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET).");
  }
  const file = path.join(process.cwd(), "private-files", key);
  const stat = await fs.stat(file).catch(() => null);
  return stat?.isFile() ? { kind: "local", file, size: stat.size } : { kind: "missing" };
}
