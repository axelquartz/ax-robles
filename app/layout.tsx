import type { Metadata } from "next";
import { Sora, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const heading = Sora({ subsets: ["latin"], variable: "--font-heading" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });
const data = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-data" });

export const metadata: Metadata = {
  title: "AX Robles · Pedidos Directos para restaurantes",
  description:
    "Tu propio menú de pedidos en línea, con tu marca, pago con tarjeta, panel de cocina y app de repartidor. $949 al mes con IVA incluido, sin entrada, sin comisión por pedido a las apps y 30 días gratis.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${heading.variable} ${body.variable} ${data.variable}`}>
      <body>{children}</body>
    </html>
  );
}
