import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import "./globals.css";

// Fonts ship with the site (no Google Fonts fetch at build time, which sometimes fails on Vercel).
// Inter (OFL-1.1) variable 100–400 and Yellowtail (Apache-2.0), latin subset.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 400",
  variable: "--font-inter",
  display: "swap",
});
const script = localFont({
  src: "./fonts/yellowtail-latin.woff2",
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SeventySeven — Game tunnels for Mac",
  description:
    "Games tuned one by one to run like native on Apple Silicon Macs. Pay only for the game you want to play, in SOL.",
  // ?v=2: forces browsers to fetch the new icon instead of a cached one
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: "/apple-touch-icon.png?v=2",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${script.variable}`}>
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
          <footer className="site-footer">
            <div className="wrap footer-row">
              <span className="logo">SeventySeven</span>
              <span className="muted">
                SeventySeven does not sell or distribute games. Every tunnel requires your own legal copy of the game.
                All trademarks belong to their owners.
              </span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
