import type { Metadata, Viewport } from "next";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "SeventySeven — Túneles de juegos para Mac",
  description:
    "Juegos afinados uno por uno para correr como nativos en Mac con Apple Silicon. Paga solo por el que quieres jugar, en SOL.",
  icons: { icon: "/favicon-32x32.png", apple: "/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = { themeColor: "#0b0b10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
          <footer className="site-footer">
            <div className="wrap footer-row">
              <span>© {new Date().getFullYear()} SeventySeven</span>
              <span className="muted">
                SeventySeven no vende ni distribuye juegos. Cada túnel necesita tu propia copia legal del juego.
                Todas las marcas pertenecen a sus dueños.
              </span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
