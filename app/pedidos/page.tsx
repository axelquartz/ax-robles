import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = {
  title: "Pedidos Directos · AX Robles",
  description:
    "Para restaurantes que reciben pedidos por WhatsApp o venden en Rappi o Uber Eats: tus clientes te piden directo, sin comisión. Mándame tu menú y yo armo tu tienda. $949 al mes con IVA incluido, sin entrada y primer mes gratis.",
  openGraph: {
    title: "Tus clientes te piden directo. Sin comisión.",
    description: "$949 al mes con IVA incluido. Sin entrada y primer mes gratis. Cancela cuando quieras.",
    locale: "es_MX",
    type: "website",
  },
};

export default function Pedidos() {
  return <Landing />;
}
