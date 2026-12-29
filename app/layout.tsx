import type { Metadata } from "next";
import { Sora, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Revelar from "@/components/Revelar";

const heading = Sora({ subsets: ["latin"], variable: "--font-heading" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });
const data = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-data" });

export const metadata: Metadata = {
  title: "AX Robles · Pedidos Directos para restaurantes",
  description:
    "Para restaurantes que reciben pedidos por WhatsApp o venden en Rappi, Uber Eats o DiDi: tus clientes te piden directo, sin comisión. Mándame tu menú y yo armo tu tienda. $949 al mes con IVA incluido y primer mes gratis.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${heading.variable} ${body.variable} ${data.variable}`}>
      <body>{children}<Revelar /></body>
    </html>
  );
}
