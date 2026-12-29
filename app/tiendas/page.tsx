import type { Metadata } from "next";
import TiendasLanding from "@/components/TiendasLanding";

export const metadata: Metadata = {
  title: "Tiendas en línea · AX Robles",
  description: "Para negocios que venden productos: joyería, accesorios, ropa y artesanías. Una tienda en línea con tu marca, variantes, existencias, carrito y envío. Tienda Lista desde $4,900 + $649 al mes, con IVA incluido.",
  openGraph: { title: "Tu tienda en línea, con tu marca.", description: "Tienda Lista desde $4,900 + $649 al mes. Todo con IVA incluido.", locale: "es_MX", type: "website" },
};

export default function Tiendas() {
  return <TiendasLanding />;
}
