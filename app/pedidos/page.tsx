import type { Metadata } from "next";
import Landing from "@/components/Landing";

export const metadata: Metadata = {
  title: "Pedidos Directos · AX Robles",
  description:
    "Tu propio menú para recibir pedidos por WhatsApp, sin pagar comisión a las apps. $949 al mes con IVA incluido, sin entrada y 30 días gratis.",
  openGraph: {
    title: "Tu propio menú para recibir pedidos, sin pagar comisión a las apps",
    description: "$949 al mes con IVA incluido. Sin entrada y 30 días gratis. Cancela cuando quieras.",
    locale: "es_MX",
    type: "website",
  },
};

export default function Pedidos() {
  return <Landing />;
}
