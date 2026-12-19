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
};

export type Tunnel = TunnelInput & {
  /** Precio en USD (por horas, con tope en el precio del juego). 0 = gratis. Se cobra en SOL. */
  priceUsd: number;
};

const catalog: TunnelInput[] = [
  {
    slug: "ocarina-of-time",
    title: "Ocarina of Time",
    tagline: "Port nativo para Apple Silicon, con randomizer y extras originales de SeventySeven.",
    free: true,
    status: "disponible",
    engine: "Ship of Harkinian (port nativo, sin emulación)",
    requires: "Tu propia ROM del juego, extraída de un cartucho que tengas",
    features: [
      "Corre nativo en M1, M2, M3 y M4",
      "60 FPS o más, widescreen y resolución alta",
      "Randomizer configurado y listo",
      "Soporte para packs de texturas HD",
    ],
    originals: [
      "Preset de imagen SeventySeven, calibrado para pantallas Retina",
      "Configuraciones de rendimiento por chip (M1 a M4)",
      "Seeds de randomizer curadas por SeventySeven",
    ],
    notes: [
      "SeventySeven no incluye ni distribuye la ROM ni Ship of Harkinian: se descarga de su fuente oficial.",
      "Este túnel es y será siempre gratis.",
    ],
    steps: [
      "Descarga Ship of Harkinian para macOS desde su página oficial.",
      "Ábrelo y selecciona tu ROM cuando lo pida; generará sus archivos.",
      "Descarga el pack SeventySeven de este túnel y cópialo en la carpeta de Ship of Harkinian.",
      "Elige en el menú el preset de tu chip y a jugar.",
    ],
    links: [
      { label: "Ship of Harkinian (oficial)", url: "https://www.shipofharkinian.com/" },
      { label: "Releases en GitHub", url: "https://github.com/HarbourMasters/Shipwright/releases" },
    ],
    file: "ocarina-of-time-seventyseven-pack.zip",
    hue: 140,
  },
  {
    slug: "elden-ring",
    title: "Elden Ring",
    tagline: "Las Tierras Intermedias en tu Mac, con un perfil afinado juego por juego.",
    hours: 40, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
    status: "proximamente",
    engine: "Wine + traducción DirectX → Metal, perfil dedicado",
    requires: "Elden Ring comprado en Steam (versión Windows)",
    features: [
      "Instalación en un clic desde el launcher SeventySeven",
      "Presets por chip: calidad o FPS",
      "Fixes probados para cortes y shaders",
    ],
    notes: [
      "El modo online puede no funcionar por el anti-cheat: el túnel está pensado para jugar offline.",
      "El rendimiento final se publica cuando el túnel salga de pruebas.",
    ],
    file: "elden-ring.zip",
    hue: 38,
  },
  {
    slug: "final-fantasy-viii",
    title: "Final Fantasy VIII",
    tagline: "El clásico de 1999 con gráficos modernizados, a 60 FPS en tu Mac.",
    hours: 25, // estimación
    gamePriceUsd: 11.99, // precio de lista en Steam (US), verificar
    status: "proximamente",
    engine: "Wine + driver moderno FFNx, perfil dedicado",
    requires: "Final Fantasy VIII comprado en Steam",
    features: [
      "Instalación en un clic desde el launcher SeventySeven",
      "Resolución alta, widescreen y 60 FPS",
      "Texturas y fondos mejorados (mods de la comunidad, descargados de su fuente)",
      "Opciones de calidad de vida: velocidad x3, saltar batallas",
    ],
    originals: ["Presets de imagen y shaders SeventySeven calibrados por chip"],
    notes: ["Los mods de la comunidad se descargan de su página oficial y conservan los créditos de sus autores."],
    file: "final-fantasy-viii.zip",
    hue: 205,
  },
  {
    slug: "sekiro",
    title: "Sekiro: Shadows Die Twice",
    tagline: "Combate a 60 FPS estables en Apple Silicon.",
    hours: 20, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
    status: "proximamente",
    engine: "Wine + traducción DirectX → Metal, perfil dedicado",
    requires: "Sekiro comprado en Steam (versión Windows)",
    features: ["Instalación en un clic", "Presets por chip", "Soporte de mandos"],
    file: "sekiro.zip",
    hue: 0,
  },
  {
    slug: "dark-souls-iii",
    title: "Dark Souls III",
    tagline: "Clásico de FromSoftware, afinado para Mac.",
    hours: 20, // estimación
    gamePriceUsd: 59.99, // precio de lista en Steam (US), verificar
    status: "proximamente",
    engine: "Wine + traducción DirectX → Metal, perfil dedicado",
    requires: "Dark Souls III comprado en Steam (versión Windows)",
    features: ["Instalación en un clic", "Presets por chip", "Soporte de mandos"],
    notes: ["El modo online puede no funcionar por el anti-cheat."],
    file: "dark-souls-iii.zip",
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
