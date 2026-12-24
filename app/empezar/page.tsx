import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import AltaForm from "@/components/AltaForm";

export const metadata: Metadata = {
  title: "Empieza tu sistema de pedidos · AX Robles",
  description: "Elige Vende Directo o Marca Propia, mándame tu menú y yo armo tu tienda. Primer mes gratis.",
};

export default function Empezar() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
        <p className="mb-4 text-lg text-mute">Alta en línea</p>
        <h1 className="text-4xl leading-tight sm:text-6xl">Empieza en unos minutos.</h1>
        <p className="mt-5 text-lg text-mute">Unos minutos desde tu celular. Tú me mandas tu menú y yo armo tu tienda, sin llamadas ni juntas.</p>
        <div className="mt-12"><AltaForm /></div>
      </main>
      <Footer />
    </>
  );
}
