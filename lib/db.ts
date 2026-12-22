import "server-only";
import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";

// Minimal key/value storage with expiration.
// Production: Upstash Redis. Development: local file .data/db.json.

type Entry = { v: unknown; exp?: number };

interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  /** Stores only if the key does not exist. Returns true if it was stored. */
  setIfAbsent(key: string, value: unknown): Promise<boolean>;
  del(key: string): Promise<void>;
}

class RedisStore implements Store {
  constructor(private r: Redis) {}
  async get<T>(key: string) {
    return (await this.r.get<T>(key)) ?? null;
  }
  async set(key: string, value: unknown, ttl?: number) {
    if (ttl) await this.r.set(key, value, { ex: ttl });
    else await this.r.set(key, value);
  }
  async setIfAbsent(key: string, value: unknown) {
    return (await this.r.set(key, value, { nx: true })) === "OK";
  }
  async del(key: string) {
    await this.r.del(key);
  }
}

class FileStore implements Store {
  private file = path.join(process.cwd(), ".data", "db.json");
  private queue: Promise<unknown> = Promise.resolve();

  private async load(): Promise<Record<string, Entry>> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8"));
    } catch {
      return {};
    }
  }
  private async save(data: Record<string, Entry>) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(data, null, 2));
  }
  // Serializes operations so they don't overwrite each other.
  private run<T>(fn: (d: Record<string, Entry>) => Promise<T> | T, write: boolean): Promise<T> {
    const p = this.queue.then(async () => {
      const d = await this.load();
      const now = Date.now();
      for (const k of Object.keys(d)) if (d[k].exp && d[k].exp! < now) delete d[k];
      const out = await fn(d);
      if (write) await this.save(d);
      return out;
    });
    this.queue = p.catch(() => undefined);
    return p;
  }
  get<T>(key: string) {
    return this.run((d) => (d[key]?.v as T) ?? null, false);
  }
  set(key: string, value: unknown, ttl?: number) {
    return this.run((d) => {
      d[key] = { v: value, exp: ttl ? Date.now() + ttl * 1000 : undefined };
    }, true);
  }
  setIfAbsent(key: string, value: unknown) {
    return this.run((d) => {
      if (key in d) return false;
      d[key] = { v: value };
      return true;
    }, true);
  }
  del(key: string) {
    return this.run((d) => {
      delete d[key];
    }, true);
  }
}

function makeStore(): Store {
  // Names from Upstash directly or from the Vercel integration (KV_REST_API_*)
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return new RedisStore(new Redis({ url, token }));
  if (process.env.NODE_ENV === "production") {
    throw new Error("Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in production.");
  }
  return new FileStore();
}

let store: Store | null = null;
export function db(): Store {
  return (store ??= makeStore());
}

// ---- Modelos ----

export type PendingOrder = {
  reference: string;
  wallet: string;
  slug: string;
  lamports: number;
  createdAt: number;
};

export type Purchase = {
  wallet: string;
  slug: string;
  signature: string;
  lamports: number;
  at: number;
};

export const keys = {
  nonce: (wallet: string) => `nonce:${wallet}`,
  order: (reference: string) => `order:${reference}`,
  sig: (signature: string) => `sig:${signature}`,
  purchase: (wallet: string, slug: string) => `purchase:${wallet}:${slug}`,
  /** Steam accounts that activated the tunnel's license (see bindSteamAccount). */
  licenseSteam: (wallet: string, slug: string) => `license-steam:${wallet}:${slug}`,
};

/** How many Steam accounts one purchase can activate (your Mac + one more, e.g. a family account). */
export const MAX_STEAM_ACCOUNTS = 2;

/**
 * Ties a Steam account to a purchase. Returns false if the purchase already has MAX_STEAM_ACCOUNTS
 * other accounts. An account that is already tied always passes (reinstalling never fails).
 */
export async function bindSteamAccount(wallet: string, slug: string, steamId64: string): Promise<boolean> {
  const k = keys.licenseSteam(wallet, slug);
  const list = (await db().get<string[]>(k)) ?? [];
  if (list.includes(steamId64)) return true;
  if (list.length >= MAX_STEAM_ACCOUNTS) return false;
  await db().set(k, [...list, steamId64]);
  return true;
}

export async function hasPurchased(wallet: string, slug: string): Promise<boolean> {
  return (await db().get<Purchase>(keys.purchase(wallet, slug))) !== null;
}
