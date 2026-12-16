import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import "./globals.css";

const geist = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});
const anton = localFont({
  src: "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  variable: "--font-anton",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hannover Bebidas | Villa Carlos Paz",
  description:
    "Explorá el catálogo de Hannover Bebidas en Villa Carlos Paz. Experiencia comercial de demostración.",
  applicationName: "Hannover Bebidas",
  icons: {
    icon: [
      { url: "/hannover-favicon.ico", type: "image/x-icon" },
      { url: "/hannover-favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/hannover-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/hannover-favicon.ico",
    apple: "/hannover-apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className="bg-background">
      <body className={`${geist.variable} ${anton.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
