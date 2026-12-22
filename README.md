<p align="center"><img src="docs/banner.png" alt="SeventySeven" width="100%"></p>

# SeventySeven

A store for **tunnels**: games tuned one by one to run like native apps on Apple Silicon Macs.
Each tunnel has its own price in SOL, paid once. Some are free.

Live store: **https://seventyseven.aeisone.com**

Tunnels are delivered as `.s77` files, which are opened by the SeventySeven app.

> SeventySeven **does not sell or distribute games**. A tunnel is SeventySeven's own work (tuned runtime,
> profiles, presets, original extras). The player brings their own legal copy of the game.
> Tunnels for games with no PC version for sale (Nintendo, etc.) are always free.

## Development

```bash
cp .env.example .env.local   # and fill in the values
npm install
npm run dev                  # http://localhost:3000
```

In development, without Upstash, orders are stored in `.data/db.json`, and tunnel files are read from `private-files/`.

## What goes where

| Where | What |
|---|---|
| This repo (public) | The website and each tunnel's listing (text, price). Free tunnels |
| Private tunnels repo | Code, profiles and fixes for paid tunnels |
| Private Cloudflare R2 bucket | The tunnel files. Delivered through signed links that expire after 5 minutes |
| Environment variables | Keys and secrets. Never in the code |

## Tunnel pricing

Rules (`lib/pricing.ts`):

1. The price is set in **dollars** and **goes up with each hour of work**: US$0.20 per hour (minimum US$2).
2. **A tunnel never costs more than the game** (Steam list price, `gamePriceUsd`). Once it reaches that, the price stays fixed even if work continues.
3. **Exception: tunnels that include an original SeventySeven product.** They set their own cap (`capUsd` in `data/tunnels.ts`). Today only Terraria does: XPhistory comes free with it and only with it.
4. It is charged in **SOL at the exchange rate at the time** of purchase (`lib/sol-price.ts`, CoinGecko).

Examples: 25 h → US$5 · 40 h → US$8 · 100 h → US$20 · 400 h → capped at the game price.
Terraria (`capUsd: 19.99`): 100 h → **US$19.99**.

While a tunnel is in development, `hours` is an estimate. When it is finished, the real hours are set along with `hoursFinal: true`.
A paid tunnel without `gamePriceUsd` fails the build on purpose.

## Adding a tunnel

1. Add an entry to `data/tunnels.ts` (hours, status, what it includes, requirements).
2. Upload its file to the R2 bucket under the name given in `file`. Locally you can put it in `private-files/`.
3. Once it has been tested, change `status` to `"disponible"`.

## How payment works

1. **Session**: the user signs a message with their wallet (free). The server verifies the signature and creates a session cookie.
2. **Order** (`/api/checkout`): the server builds the transaction with the catalog price and a unique reference.
3. **Payment**: the user signs it and sends it from their wallet.
4. **Verification** (`/api/checkout/confirm`): the server finds the transaction on the blockchain by its reference and checks that the buyer signed it, that the seller received at least the price, that it did not fail, and that the same signature did not pay for another order. Only then is the purchase recorded.
5. **Download** (`/api/download/<slug>`): only with a session and a recorded purchase.

## How downloads work

Tunnel files live in a private Cloudflare R2 bucket and are never part of the repo or the website deployment.

The preferred setup is the Cloudflare Worker in `workers/downloads`, bound to the bucket. When a buyer downloads,
the site signs a short-lived link (HMAC-SHA256 of `<file>:<expires>` with `DOWNLOAD_SECRET`) under `DOWNLOAD_BASE_URL`,
and the Worker serves the file only if the signature is valid and has not expired. The same `DOWNLOAD_SECRET` must be
set on the Worker.

If the Worker is not configured, the site falls back to presigned R2 links using the `R2_*` credentials.

Deploy the Worker with Wrangler:

```bash
cd workers/downloads
npx wrangler secret put DOWNLOAD_SECRET
npx wrangler deploy
```

## Database

Orders, purchases and sessions are stored in Upstash Redis. Either the direct Upstash variables
(`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) or the ones created by Vercel's integration
(`KV_REST_API_URL` / `KV_REST_API_TOKEN`) work.

## Production (Vercel)

Required variables:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SOLANA_CLUSTER` | `mainnet-beta` |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Your own RPC (Helius, QuickNode…); the public one is rate-limited |
| `SELLER_WALLET` | Wallet that receives payments |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `SOL_USD_OVERRIDE` | Testing only: fixes the SOL/USD rate |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Orders database (or `KV_REST_API_URL` / `KV_REST_API_TOKEN` from Vercel's integration) |
| `DOWNLOAD_BASE_URL` / `DOWNLOAD_SECRET` | Base URL of the downloads Worker and the secret shared with it |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` | Private bucket with the tunnel files (fallback when the Worker is not set) |

Deploy by pushing to the branch connected to the Vercel project, or with `vercel --prod`.
