// SeventySeven — descargas de túneles desde el bucket PRIVADO de R2.
// La web firma cada enlace (HMAC-SHA256 de "<archivo>:<vence>") con DOWNLOAD_SECRET;
// este Worker solo entrega el archivo si la firma es válida y no ha vencido.
const enc = new TextEncoder();

function hexToBytes(hex) {
  if (!/^[0-9a-f]{64}$/.test(hex)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export default {
  async fetch(req, env) {
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const url = new URL(req.url);
    const key = decodeURIComponent(url.pathname.slice(1));
    const exp = Number(url.searchParams.get("exp"));
    const sig = hexToBytes(url.searchParams.get("sig") || "");
    if (!key || key.includes("/") || key.startsWith(".") || !Number.isFinite(exp) || !sig) {
      return new Response("Not found", { status: 404 });
    }
    if (exp < Date.now() / 1000) return new Response("This download link has expired. Go back to the store and press Download again.", { status: 403 });
    const hmacKey = await crypto.subtle.importKey("raw", enc.encode(env.DOWNLOAD_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("HMAC", hmacKey, sig, enc.encode(`${key}:${exp}`));
    if (!ok) return new Response("Forbidden", { status: 403 });

    const headers = { "Cache-Control": "private, no-store" };
    if (req.method === "HEAD") {
      const head = await env.BUCKET.head(key);
      return new Response(null, { status: head ? 200 : 404, headers });
    }
    const obj = await env.BUCKET.get(key);
    if (!obj) return new Response("Not found", { status: 404, headers });
    return new Response(obj.body, {
      headers: {
        ...headers,
        "Content-Type": "application/octet-stream",
        "Content-Length": String(obj.size),
        "Content-Disposition": `attachment; filename="${key}"`,
      },
    });
  },
};
