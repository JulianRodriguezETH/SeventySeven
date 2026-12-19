import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { S3Client, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Los archivos de los túneles viven en un bucket PRIVADO de Cloudflare R2.
// Nunca en el repo ni dentro del deploy de la web.
// En desarrollo, sin R2 configurado, se leen de ./private-files.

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

export async function getDownload(fileName: string): Promise<Download> {
  const key = path.basename(fileName);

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
    throw new Error("Configura R2 (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET).");
  }
  const file = path.join(process.cwd(), "private-files", key);
  const stat = await fs.stat(file).catch(() => null);
  return stat?.isFile() ? { kind: "local", file, size: stat.size } : { kind: "missing" };
}
