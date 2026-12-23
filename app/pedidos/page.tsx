import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = {
  title: "Pedidos Directos · AX Robles",
  description:
    "Para restaurantes que venden en Rappi o Uber Eats: que tus clientes de siempre te pidan directo, sin comisión, para recoger, en mesa o a domicilio. $949 al mes con IVA incluido, sin entrada y 30 días gratis.",
  openGraph: {
    title: "Que tus clientes de siempre te pidan directo, sin comisión",
    description: "$949 al mes con IVA incluido. Sin entrada y 30 días gratis. Cancela cuando quieras.",
    locale: "es_MX",
    type: "website",
  },
};

export default function Pedidos() {
  return <Landing />;
}
