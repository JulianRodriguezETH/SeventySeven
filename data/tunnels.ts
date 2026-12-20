import { tunnelPriceUsd } from "@/lib/pricing";

// SeventySeven tunnel catalog.
//
// Golden rule: a tunnel NEVER includes game files. What is sold is
// SeventySeven's work (tuned runtime, profiles, presets, original
// extras). The player brings their own copy of the game.
//
// Tunnels for Nintendo games (or any game without a PC version available
// to buy) are always free: `free: true`.
//
// This file is PUBLIC. It only holds what is shown on the website. The code
// and files for paid tunnels live in a private repo and in R2.

export type TunnelStatus = "disponible" | "proximamente";

type TunnelInput = {
  slug: string;
  title: string;
  tagline: string;
  /** Free tunnel (always for games without a PC version for sale). */
  free?: boolean;
  /** Hours of work on the tunnel. Determines the price (see lib/pricing.ts). */
  hours?: number;
  /** false = the hours are still an estimate. */
  hoursFinal?: boolean;
  /** The game's Steam list price (USD). The tunnel never costs more than this. */
  gamePriceUsd?: number;
  status: TunnelStatus;
  /** How it runs on Mac. */
  engine: string;
  /** What the player needs to have. */
  requires: string;
  /** What the tunnel includes. */
  features: string[];
  /** Original extras made by SeventySeven. */
  originals?: string[];
  /** Honest warnings (anti-cheat, performance, etc.). */
  notes?: string[];
  /** Installation steps shown on the page. */
  steps?: string[];
  /** Links to third-party projects (downloaded from their official source). */
  links?: { label: string; url: string }[];
  /** File inside /private-files served by /api/download/<slug>. */
  file?: string;
  /** Hue of the card's generated art (0–360). */
  hue: number;
  /** Game art from Steam's public CDN (wide banner and transparent logo). */
  heroImage?: string;
  logoImage?: string;
};

export type Tunnel = TunnelInput & {
  /** Price in USD (hourly, capped at the game price). 0 = free. Charged in SOL. */
  priceUsd: number;
};

const catalog: TunnelInput[] = [
  {
    slug: "ocarina-of-time",
    title: "Ocarina of Time",
    tagline: "Native Apple Silicon port with randomizer and SeventySeven originals.",
    free: true,
    status: "proximamente",
    engine: "Ship of Harkinian (native port, no emulation)",
    requires: "Your own ROM, dumped from a cartridge you own",
    features: [
      "Runs natively on M1, M2, M3 and M4",
      "60+ FPS, widescreen and high resolution",
      "Randomizer configured and ready",
      "HD texture pack support",
    ],
    originals: [
      "SeventySeven image preset, tuned for Retina displays",
      "Per-chip performance settings (M1 to M4)",
      "Randomizer seeds curated by SeventySeven",
    ],
    notes: [
      "SeventySeven does not include or distribute the ROM or Ship of Harkinian: it is downloaded from its official source.",
      "This tunnel is and will always be free.",
    ],
    steps: [
      "Download Ship of Harkinian for macOS from its official site.",
      "Open it and select your ROM when asked; it will generate its files.",
      "Download this tunnel's SeventySeven pack and copy it into the Ship of Harkinian folder.",
      "Pick your chip's preset from the menu and play.",
    ],
    links: [
      { label: "Ship of Harkinian (official)", url: "https://www.shipofharkinian.com/" },
      { label: "Releases on GitHub", url: "https://github.com/HarbourMasters/Shipwright/releases" },
    ],
    file: "ocarina-of-time-seventyseven-pack.zip",
    hue: 140,
  },
  {
    slug: "final-fantasy-viii",
    title: "Final Fantasy VIII",
    tagline: "The 1999 classic, modernized and running smooth on your Mac.",
    hours: 19,
    hoursFinal: true,
    gamePriceUsd: 11.99, // Steam list price (US)
    status: "disponible",
    engine: "SeventySeven Engine (CrossOver-based Wine) + FFNx, Vulkan → Metal",
    requires: "FINAL FANTASY VIII (2013) on Steam",
    features: [
      "Stable 30 FPS on the world map and in battles (battles doubled from the original 15)",
      "Retina resolution, widescreen and HD world map",
      "Speed boost from x2 to x8, toggled with ⌘ shortcuts",
      "No random battles and movie skip shortcuts",
      "One-click launch from the SeventySeven app",
    ],
    originals: [
      "SeventySeven Engine fix for 32-bit games on macOS (no more drops to 1-2 FPS)",
      "Speed boost frame skipping: higher multipliers stay smooth",
      "Image presets tuned per Apple chip",
    ],
    steps: [
      "Buy the tunnel and download final-fantasy-viii.s77.",
      "Open it with the SeventySeven app (double-click the file).",
      "Press Install: the app sets up Steam, you sign in once, and it downloads your copy of the game.",
      "Press Play.",
    ],
    notes: [
      "Includes FFNx 1.26 (GPL-3.0) with our speed boost patch. Source code and credits ship with the tunnel.",
      "You need your own copy of FINAL FANTASY VIII on Steam. We never sell or share the game.",
    ],
    file: "final-fantasy-viii.s77",
    hue: 205,
    heroImage:
      "https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/39150/2ea467f1899337d8c45527ade57ae2ac0a5007b0/library_hero.jpg",
    logoImage: "https://cdn.cloudflare.steamstatic.com/steam/apps/39150/logo.png",
  },
  {
    slug: "elden-ring",
    title: "Elden Ring",
    tagline: "The Lands Between on your Mac, with a profile tuned for this game alone.",
    hours: 40, // estimate
    gamePriceUsd: 59.99, // Steam list price (US), to verify
    status: "proximamente",
    engine: "SeventySeven Engine + DirectX → Metal, dedicated profile",
    requires: "Elden Ring on Steam (Windows version)",
    features: [
      "One-click install from the SeventySeven app",
      "Per-chip presets: quality or FPS",
      "Tested fixes for stutter and shaders",
    ],
    notes: [
      "Online play may not work because of anti-cheat: this tunnel is meant for offline play.",
      "Final performance is published when the tunnel leaves testing.",
    ],
    file: "elden-ring.s77",
    hue: 38,
  },
  {
    slug: "sekiro",
    title: "Sekiro: Shadows Die Twice",
    tagline: "Stable 60 FPS combat on Apple Silicon.",
    hours: 20, // estimate
    gamePriceUsd: 59.99, // Steam list price (US), to verify
    status: "proximamente",
    engine: "SeventySeven Engine + DirectX → Metal, dedicated profile",
    requires: "Sekiro on Steam (Windows version)",
    features: ["One-click install", "Per-chip presets", "Controller support"],
    file: "sekiro.s77",
    hue: 0,
  },
  {
    slug: "dark-souls-iii",
    title: "Dark Souls III",
    tagline: "The FromSoftware classic, tuned for Mac.",
    hours: 20, // estimate
    gamePriceUsd: 59.99, // Steam list price (US), to verify
    status: "proximamente",
    engine: "SeventySeven Engine + DirectX → Metal, dedicated profile",
    requires: "Dark Souls III on Steam (Windows version)",
    features: ["One-click install", "Per-chip presets", "Controller support"],
    notes: ["Online play may not work because of anti-cheat."],
    file: "dark-souls-iii.s77",
    hue: 265,
  },
];

export const tunnels: Tunnel[] = catalog.map((t) => {
  if (!t.free && !(t.gamePriceUsd && t.gamePriceUsd > 0)) {
    // Without the game price the cap can't be applied: better to fail than to sell wrong.
    throw new Error(`Paid tunnel "${t.slug}" requires gamePriceUsd.`);
  }
  return { ...t, priceUsd: t.free ? 0 : tunnelPriceUsd(t.hours ?? 0, t.gamePriceUsd!) };
});

export function getTunnel(slug: string): Tunnel | undefined {
  return tunnels.find((t) => t.slug === slug);
}

export function isFree(t: Tunnel): boolean {
  return t.priceUsd <= 0;
}
