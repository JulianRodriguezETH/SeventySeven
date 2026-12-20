import type { Metadata, Viewport } from "next";
import { Inter, Yellowtail } from "next/font/google";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["100", "200", "300", "400"], variable: "--font-inter" });
const script = Yellowtail({ subsets: ["latin"], weight: "400", variable: "--font-script" });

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
