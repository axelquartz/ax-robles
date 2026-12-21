import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import AltaForm from "@/components/AltaForm";

export const metadata: Metadata = {
  title: "Empieza tu sistema de pedidos · AX Robles",
  description: "Elige tu plan, sube tu menú y deja listo tu sitio de pedidos en unos minutos. 30 días de mensualidad gratis.",
};

export default function Empezar() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
        <p className="mb-4 text-lg text-mute">Alta en línea</p>
        <h1 className="text-4xl leading-tight sm:text-6xl">Tu sistema de pedidos, listo desde aquí.</h1>
        <p className="mt-5 text-lg text-mute">Cinco pasos: plan, datos, horario, menú y confirmación. Con lo que llenes aquí armo tu tienda sin llamadas ni juntas.</p>
        <div className="mt-12"><AltaForm /></div>
      </main>
      <Footer />
    </>
  );
}
