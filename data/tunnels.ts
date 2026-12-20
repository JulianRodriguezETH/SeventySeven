import { tunnelPriceUsd } from "@/lib/pricing";

// Catálogo de túneles de SeventySeven.
//
// Regla de oro: un túnel NUNCA incluye archivos del juego. Lo que se vende es
// el trabajo de SeventySeven (runtime afinado, perfiles, presets, extras
// originales). El jugador pone su propia copia del juego.
//
// Los túneles de juegos de Nintendo (o cualquier juego sin versión de PC que
// se pueda comprar) son siempre gratis: `free: true`.
//
// Este archivo es PÚBLICO. Solo lleva lo que se muestra en la web. El código
// y los archivos de los túneles de pago viven en un repo privado y en R2.

export type TunnelStatus = "disponible" | "proximamente";

type TunnelInput = {
  slug: string;
  title: string;
  tagline: string;
  /** Túnel gratis (siempre en juegos sin versión de PC a la venta). */
  free?: boolean;
  /** Horas de trabajo del túnel. Define el precio (ver lib/pricing.ts). */
  hours?: number;
  /** false = las horas todavía son una estimación. */
  hoursFinal?: boolean;
  /** Precio de lista del juego en Steam (USD). El túnel nunca cuesta más que esto. */
  gamePriceUsd?: number;
  status: TunnelStatus;
  /** Cómo corre en Mac. */
  engine: string;
  /** Lo que el jugador necesita tener. */
  requires: string;
  /** Lo que incluye el túnel. */
  features: string[];
  /** Extras originales hechos por SeventySeven. */
  originals?: string[];
  /** Avisos honestos (anti-cheat, rendimiento, etc.). */
  notes?: string[];
  /** Pasos de instalación que se muestran en la página. */
  steps?: string[];
  /** Enlaces a proyectos de terceros (se descargan de su fuente oficial). */
  links?: { label: string; url: string }[];
  /** Archivo dentro de /private-files que entrega /api/download/<slug>. */
  file?: string;
  /** Tono del arte generado de la tarjeta (0–360). */
  hue: number;
  /** Arte del juego desde el CDN público de Steam (banner ancho y logo transparente). */
  heroImage?: string;
  logoImage?: string;
};

export type Tunnel = TunnelInput & {
  /** Precio en USD (por horas, con tope en el precio del juego). 0 = gratis. Se cobra en SOL. */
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
    gamePriceUsd: 11.99, // precio de lista en Steam (US)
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
    hours: 40, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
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
    hours: 20, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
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
    hours: 20, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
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
    // Sin precio del juego no se puede aplicar el tope: mejor fallar que vender mal.
    throw new Error(`El túnel de pago "${t.slug}" necesita gamePriceUsd.`);
  }
  return { ...t, priceUsd: t.free ? 0 : tunnelPriceUsd(t.hours ?? 0, t.gamePriceUsd!) };
});

export function getTunnel(slug: string): Tunnel | undefined {
  return tunnels.find((t) => t.slug === slug);
}

export function isFree(t: Tunnel): boolean {
  return t.priceUsd <= 0;
}
