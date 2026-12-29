import type { Metadata } from "next";
import { Suspense } from "react";
import { Header, Footer } from "@/components/Chrome";
import AltaTienda from "@/components/AltaTienda";

export const metadata: Metadata = {
  title: "Empieza tu tienda en línea · AX Robles",
  description: "Cuéntame qué vendes y te escribo por WhatsApp. Enviar el formulario no cobra nada.",
};

export default function EmpezarTienda() {
  return (
    <>
      <Header soloTiendas />
      <main className="entrada mx-auto max-w-3xl px-5 py-16 sm:py-24">
        <p className="mb-4 text-lg text-mute">Alta de tienda en línea · para negocios que venden productos</p>
        <h1 className="text-4xl leading-tight sm:text-6xl">Cuéntame de tu tienda.</h1>
        <p className="mt-5 text-lg text-mute">Unos minutos desde tu celular. Enviar el formulario no cobra nada: solo me avisa para escribirte. ¿Tienes un restaurante? Eso es otra alta: <a href="/empezar" className="text-ink underline underline-offset-4">menús de pedidos</a>.</p>
        <div className="mt-12"><Suspense fallback={null}><AltaTienda /></Suspense></div>
      </main>
      <Footer />
    </>
  );
}
