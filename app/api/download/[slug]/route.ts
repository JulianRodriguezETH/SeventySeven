import { createReadStream } from "fs";
import path from "path";
import { Readable } from "stream";
import { NextResponse } from "next/server";
import { err } from "@/lib/http";
import { getSessionWallet } from "@/lib/session";
import { hasPurchased } from "@/lib/db";
import { getDownload } from "@/lib/storage";
import { getTunnel, isFree } from "@/data/tunnels";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tunnel = getTunnel(slug);
  if (!tunnel || !tunnel.file || tunnel.status !== "disponible") {
    return err(404, "No hay descarga para este túnel.");
  }

  if (!isFree(tunnel)) {
    const wallet = await getSessionWallet();
    if (!wallet) return err(401, "Inicia sesión con tu wallet.");
    if (!(await hasPurchased(wallet, slug))) return err(403, "Todavía no compraste este túnel.");
  }

  const dl = await getDownload(tunnel.file);
  if (dl.kind === "missing") return err(404, "La descarga todavía no está lista. Vuelve pronto.");
  if (dl.kind === "redirect") {
    const res = NextResponse.redirect(dl.url, 302);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  const name = path.basename(dl.file);
  return new Response(Readable.toWeb(createReadStream(dl.file)) as ReadableStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(dl.size),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
