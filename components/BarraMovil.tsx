import { wa } from "@/components/Chrome";

/** Barra fija abajo, solo en celular, para que la siguiente acción siempre esté a un toque. */
export default function BarraMovil({ plan = "entrega", mensaje }: { plan?: string; mensaje: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/90 px-4 py-3 backdrop-blur-xl sm:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="flex gap-2">
        <a href={`/empezar?plan=${plan}`} className="flex flex-1 items-center justify-center rounded-full bg-ink px-4 py-3 text-[15px] font-normal text-bg">Empezar gratis</a>
        <a href={wa(mensaje)} className="flex items-center justify-center rounded-full border border-line px-4 py-3 text-[15px] font-normal text-ink">WhatsApp</a>
      </div>
    </div>
  );
}
