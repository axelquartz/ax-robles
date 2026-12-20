import data from "@/data/planes.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";

const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;
const conIva = (n: number) => Math.round(n * (1 + data.ivaPct / 100));

/** Los tres planes de pedidos propios. Precios sin IVA con el total con IVA debajo. Los datos viven en data/planes.json. */
export default function Planes() {
  return (
    <section id="planes" className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
      <p className="mb-5 text-lg text-mute">Tu propio sistema de pedidos</p>
      <h2 className="max-w-3xl text-4xl sm:text-6xl">Sin cobro por pedido. {data.pruebaGratisDias} días de mensualidad gratis.</h2>
      <p className="mt-5 max-w-2xl text-lg text-mute">Elige según cómo vendes. Una entrada baja que cubre dominio y montaje (o arranca sin entrada) y una mensualidad fija: no importa cuántos pedidos recibas, no cobro nada por pedido.</p>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {data.planes.map((p) => (
          <article key={p.id} className={`flex flex-col rounded-3xl border p-7 sm:p-8 ${"destacado" in p && p.destacado ? "border-accent/60 bg-surface" : "border-line"}`}>
            {"destacado" in p && p.destacado && <div className="mb-3 inline-block self-start rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">Para negocios que reparten</div>}
            <h3 className="text-3xl">{p.nombre}</h3>
            <p className="mt-2 text-mute">{p.para}</p>

            <div className="mt-6">
              <div className="text-sm text-mute">Mensualidad</div>
              <div className="text-5xl font-display font-light tracking-tight text-accent tabular-nums">{mx(p.mensualidad)}<span className="text-lg text-mute"> + IVA</span></div>
              <div className="mt-1 text-sm text-mute">{mx(conIva(p.mensualidad))} con IVA · gratis los primeros {data.pruebaGratisDias} días</div>
            </div>
            <div className="mt-5">
              <div className="text-sm text-mute">Entrada única</div>
              <div className="text-2xl font-display font-light tracking-tight tabular-nums">{mx(p.entrada)}<span className="text-base text-mute"> + IVA</span></div>
              <div className="mt-1 text-sm text-mute">{mx(conIva(p.entrada))} con IVA · se paga al contratar y no se reembolsa · {p.id === "hechoparati" ? "incluye diseño con tu marca y kit de lanzamiento" : "cubre tu dominio propio y el montaje"}</div>
              {p.sinEntrada && <div className="mt-1 text-sm text-ink/90">O arranca sin entrada, en un subdominio mío.</div>}
            </div>

            <ul className="mt-6 space-y-1.5 text-[15px]">{p.incluye.map((x) => <li key={x} className="flex gap-2"><span className="text-accent">+</span>{x}</li>)}</ul>
            <div className="mt-6 text-sm text-mute">{p.tiempo}</div>
            <a href={`/empezar?plan=${p.id}`} className={`${"destacado" in p && p.destacado ? btnPrimary : btnGhost} mt-6 justify-center`}>Empezar con {p.nombre}</a>
            <a href={wa(`Hola, me interesa el plan ${p.nombre} (${data.pruebaGratisDias} días de mensualidad gratis).`)} className="mt-3 text-center text-sm text-mute underline-offset-4 transition hover:text-ink hover:underline">Prefiero preguntar por WhatsApp</a>
          </article>
        ))}
      </div>

      <dl className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
        {data.terminos.map(([t, d]) => (
          <div key={t} className="bg-bg p-6 sm:p-7"><dt className="text-lg text-accent">{t}</dt><dd className="mt-2 text-mute">{d}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-mute">{data.nota} Precios en pesos mexicanos. Cada proyecto se confirma por escrito antes de empezar. ¿Dudas? Escríbeme y lo vemos con tus números.</p>
    </section>
  );
}
