import Image from "next/image";
import data from "@/data/planes.json";
import brand from "@/data/brand.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";
import type { Brand } from "@/components/BrandGallery";

const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;

const directo = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
const marca = data.planes.find((p) => p.id === "conmarca") ?? data.planes[1];
const f = data.fundadores;
const hayFundadores = f.lugares > 0;
const muestras = (brand as Brand[]).slice(0, 3);
const listo = (t: string) => t.replace("Lanzamiento estimado: ", "");

// Qué trae cada opción. true = incluido, false = no, texto = incluido con ese detalle.
const filas: [string, boolean | string, boolean | string][] = [
  ["Tu tienda en línea, armada por mí con tu menú", true, true],
  ["Cobro con tarjeta a tu Mercado Pago", true, true],
  ["Recoger, mesa o domicilio", true, true],
  ["QR con el link de tu tienda", "Sencillo", "Con tu marca"],
  ["Logo y colores nuevos", false, true],
  ["Foto de perfil para redes", false, true],
  ["Dominio propio (tunegocio.com)", false, true],
];

function Celda({ v, fuerte }: { v: boolean | string; fuerte?: boolean }) {
  if (v === true) return <span className={fuerte ? "text-accent" : "text-ink"} aria-label="Incluido">✓</span>;
  if (v === false) return <span className="text-mute/50" aria-label="No incluido">—</span>;
  return <span className={fuerte ? "text-accent" : "text-ink"}>{v}</span>;
}

/** El número grande es lo que se paga para empezar; la mensualidad va abajo, igual en las dos opciones. */
function Precio({ inicio, mensual, acento }: { inicio: number; mensual: number; acento?: boolean }) {
  return (
    <div className="mt-6">
      <div className="text-sm text-mute">Para empezar</div>
      <div className={`text-6xl font-display font-light tracking-tight tabular-nums ${acento ? "text-accent" : "text-ink"}`}>
        {mx(inicio)}{inicio > 0 && <span className="text-xl text-mute"> una vez</span>}
      </div>
      <div className="mt-2 text-[15px] text-mute">+ {mx(mensual)} al mes · primer mes gratis</div>
    </div>
  );
}

// Lo que trae el sistema en las dos opciones, además de lo de la tabla. Solo cosas que ya funcionan en las tiendas.
const enLasDos = [
  "Seguimiento del pedido en vivo para tu cliente, con el recorrido del repartidor",
  "Cupones y promociones que armas tú desde el panel",
  "Reembolsos desde tu panel: tú los apruebas y el dinero regresa por Mercado Pago",
  "Tablero de ventas con exportación a CSV",
  "Aviso de pedido nuevo, con sonido y notificación",
  "Resumen semanal: tus pedidos y cuánto ahorras contra las apps (estimado)",
  "Ticket de cocina para imprimir, y tus clientes pueden repetir su pedido con un toque",
  "Guía para poner tu liga de pedidos en Google e Instagram",
];

const filaGrid = "grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-2 px-4 py-3 sm:grid-cols-[1fr_9rem_9rem] sm:px-6";

/** Dos opciones con una sola diferencia: la marca. Precios y tiempos salen de data/planes.json. */
export default function Planes() {
  return (
    <section id="planes" className="mx-auto max-w-5xl scroll-mt-20 px-5 py-16 sm:py-24">
      <h2 className="text-4xl leading-tight sm:text-6xl">Dos opciones.<br /><span className="text-accent">La única diferencia: tu marca.</span></h2>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {/* Vende Directo: la principal. */}
        <article className="flex flex-col rounded-3xl border-2 border-accent/70 bg-surface p-7 sm:p-9">
          <h3 className="text-3xl">{directo.nombre}</h3>
          <p className="mt-2 text-mute">{directo.para}</p>
          <Precio inicio={directo.entrada} mensual={directo.mensualidad} acento />
          <p className="mt-4 text-sm text-mute">Listo en {listo(directo.tiempo)}.</p>
          {hayFundadores && <p className="mt-5 text-sm text-mute"><span className="text-ink">Fundadores:</span> {mx(f.mensualidad)} al mes por {f.meses} meses para los primeros {f.cupo}, {f.condicion}.</p>}
          <a href={`/empezar?plan=${directo.id}`} className={`${btnPrimary} mt-8 w-full justify-center py-4 text-base lg:mt-auto`}>Empezar gratis</a>
        </article>

        {/* Marca Propia: la alternativa, con énfasis en la marca y el dominio. */}
        <article className="flex flex-col rounded-3xl border border-line p-7 sm:p-9">
          <h3 className="text-3xl">{marca.nombre}</h3>
          <p className="mt-2 text-mute">{marca.para}</p>
          <ul className="mt-6 grid grid-cols-3 gap-3" aria-label="Marcas que he diseñado">
            {muestras.map((b) => (
              <li key={b.slug}>
                <Image src={`/marcas/${b.slug}/${b.portada ?? 1}.jpg`} alt={`Marca ${b.nombre}, ${b.giro}`} width={1080} height={1080} sizes="(min-width:1024px) 140px, 28vw" className="aspect-square w-full rounded-2xl border border-line object-cover" />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-2 rounded-full border border-line bg-bg px-4 py-2 text-[15px]">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            <span className="text-ink">tunegocio.com</span>
            <span className="ml-auto text-sm text-accent">Dominio incluido</span>
          </div>
          <Precio inicio={marca.entrada} mensual={marca.mensualidad} />
          <p className="mt-4 text-sm text-mute">Listo en {listo(marca.tiempo)}. Los {mx(marca.entrada)} no se reembolsan si cancelas.</p>
          <a href={`/empezar?plan=${marca.id}`} className={`${btnGhost} mt-8 w-full justify-center py-4 text-base lg:mt-auto`}>Quiero {marca.nombre}</a>
        </article>
      </div>

      {/* Lado a lado, sin texto de más. */}
      <div id="vs" className="mt-10 scroll-mt-24 overflow-hidden rounded-3xl border border-line text-[15px]">
        <div className={`${filaGrid} bg-surface text-sm`}>
          <span />
          <span className="text-center text-ink">{directo.nombre}</span>
          <span className="text-center text-ink">{marca.nombre}</span>
        </div>
        {filas.map(([t, a, b]) => (
          <div key={t} className={`${filaGrid} border-t border-line`}>
            <span className="text-mute">{t}</span>
            <span className="text-center"><Celda v={a} /></span>
            <span className="text-center"><Celda v={b} fuerte={a !== b} /></span>
          </div>
        ))}
        <div className={`${filaGrid} border-t border-line bg-surface`}>
          <span className="text-mute">Para empezar</span>
          <span className="text-center tabular-nums">$0</span>
          <span className="text-center tabular-nums">{mx(marca.entrada)}</span>
        </div>
        <div className={`${filaGrid} border-t border-line bg-surface`}>
          <span className="text-mute">Al mes</span>
          <span className="text-center tabular-nums">{mx(directo.mensualidad)}</span>
          <span className="text-center tabular-nums">{mx(marca.mensualidad)}</span>
        </div>
      </div>
      <div className="mt-8">
        <h3 className="text-2xl">También incluido en las dos</h3>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-[15px] sm:grid-cols-2">
          {enLasDos.map((t) => (
            <li key={t} className="flex gap-2 text-ink"><span aria-hidden="true" className="text-accent">✓</span><span>{t}</span></li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-sm text-mute">{data.nota} Todo digital: Marca Propia no incluye plantillas para redes ni impresión.</p>

      <details id="terminos" className="group mt-8 scroll-mt-24 rounded-3xl border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg marker:hidden sm:p-7 [&::-webkit-details-marker]:hidden">
          <span>Condiciones, una por una</span>
          <span aria-hidden="true" className="text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
        </summary>
        <dl className="grid gap-px overflow-hidden rounded-b-3xl border-t border-line bg-line sm:grid-cols-2">
          {data.terminos.map(([t, d]) => (
            <div key={t} className="bg-bg p-6"><dt className="text-lg text-accent">{t}</dt><dd className="mt-2 text-mute">{d}</dd></div>
          ))}
        </dl>
      </details>
      <p className="mt-6 text-center text-sm text-mute">
        ¿Dudas? <a href={wa("Hola, tengo una duda sobre Vende Directo y Marca Propia.")} className="text-ink underline underline-offset-4">Pregúntame por WhatsApp</a>
      </p>
    </section>
  );
}
