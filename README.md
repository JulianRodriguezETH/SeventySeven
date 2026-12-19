# SeventySeven

Tienda de **túneles**: juegos afinados uno por uno para correr como nativos en Mac con Apple Silicon.
Cada túnel tiene su propio precio en SOL, con pago único. Algunos son gratis.

> SeventySeven **no vende ni distribuye juegos**. Un túnel es el trabajo de SeventySeven (runtime afinado,
> perfiles, presets, extras originales). El jugador pone su propia copia legal del juego.
> Los túneles de juegos sin versión de PC a la venta (Nintendo, etc.) son siempre gratis.

## Desarrollo

```bash
cp .env.example .env.local   # y completa los valores
npm install
npm run dev                  # http://localhost:3000
```

En desarrollo, sin Upstash, los pedidos se guardan en `.data/db.json`.

## Qué va en cada lugar

| Dónde | Qué |
|---|---|
| Este repo (público) | La web y la ficha de cada túnel (texto, precio). Los túneles gratis |
| Repo privado de túneles | Código, perfiles y fixes de los túneles de pago |
| Bucket privado Cloudflare R2 | Los zips de los túneles. Se entregan con enlaces temporales de 5 minutos |
| Variables de entorno | Claves y secretos. Nunca en el código |

## Precio de cada túnel

Reglas (`lib/pricing.ts`):

1. El precio se fija en **dólares** y **sube con cada hora de trabajo**: US$0.20 por hora (mínimo US$2).
2. **Un túnel nunca cuesta más que el juego** (precio de lista en Steam, `gamePriceUsd`). Al llegar ahí, el precio se queda fijo aunque sigamos trabajando.
3. Se cobra en **SOL al cambio del momento** de la compra (`lib/sol-price.ts`, CoinGecko).

Ejemplos: 25 h → US$5 · 40 h → US$8 · 100 h → US$20 · 400 h → tope en el precio del juego.

Mientras un túnel está en desarrollo, `hours` es una estimación. Al terminarlo, se ponen las horas reales y `hoursFinal: true`.
Un túnel de pago sin `gamePriceUsd` hace fallar el build a propósito.

## Agregar un túnel

1. Agrega una entrada en `data/tunnels.ts` (horas, estado, qué incluye, requisitos).
2. Sube su zip al bucket R2 con el nombre de `file`. En local puedes ponerlo en `private-files/`.
3. Cuando esté probado, cambia `status` a `"disponible"`.

## Cómo funciona el pago

1. **Sesión**: el usuario firma un mensaje con su wallet (sin costo). El servidor verifica la firma y crea una cookie de sesión.
2. **Pedido** (`/api/checkout`): el servidor arma la transacción con el precio del catálogo y una referencia única.
3. **Pago**: el usuario la firma y la envía desde su wallet.
4. **Verificación** (`/api/checkout/confirm`): el servidor busca la transacción en la blockchain por la referencia y comprueba que el comprador la firmó, que el vendedor recibió al menos el precio, que no falló y que esa firma no pagó otro pedido. Solo entonces registra la compra.
5. **Descarga** (`/api/download/<slug>`): solo con sesión y compra registrada.

## Producción (Vercel)

Variables necesarias:

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SOLANA_CLUSTER` | `mainnet-beta` |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | RPC propio (Helius, QuickNode…); el público tiene límites |
| `SELLER_WALLET` | Wallet que recibe los pagos |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `SOL_USD_OVERRIDE` | Solo pruebas: fija el cambio SOL/USD |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Base de datos de pedidos |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET` | Bucket privado con los zips |
