import Image from "next/image";
import data from "@/data/planes.json";
import brand from "@/data/brand.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";
import type { Brand } from "@/components/BrandGallery";

const mx = (n: number) => `$${n.toLocaleString("es-MX", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

// Ejemplo para comparar: un pedido típico con la comisión típica de una app. Supuestos visibles en la página.
const EJEMPLO = { ticket: 200, comisionPct: 25 };
const comisionApp = (EJEMPLO.ticket * EJEMPLO.comisionPct) / 100;
// Tarifa de Mercado Pago del mismo pedido: porcentaje + cuota fija, más IVA (data/planes.json).
const mp = data.tarifaMercadoPago;
const tarifaMpEjemplo = Math.round((EJEMPLO.ticket * (mp.pct / 100) + mp.fijo) * (1 + mp.ivaPct / 100));
const porDia = (mensualidad: number) => Math.round(mensualidad / 30);

const plan = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
const hecho = data.planes.find((p) => p.id === "hechoparati");
const conMarca = data.planes.find((p) => p.id === "conmarca");
const f = data.fundadores;
const hayFundadores = f.lugares > 0;
const dia = data.pruebaGratisDias + 1;
const muestras = (brand as Brand[]).slice(0, 3);

/**
 * Precios de Pedidos Directos, en dos pasos: (1) la mensualidad, sola y primero, con lo esencial a la vista;
 * (2) opcional, de pago único: que yo arme tu menú o que también diseñe tu marca. Todo sale de data/planes.json.
 */
export default function Planes() {
  return (
    <section id="planes" className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
      <p className="mb-5 text-lg text-mute">Precios</p>
      <h2 className="max-w-3xl text-4xl sm:text-6xl">{mx(plan.mensualidad)} al mes, con todo incluido. {data.pruebaGratisDias} días gratis.</h2>
      <p className="mt-5 max-w-2xl text-lg text-mute">Pagas lo mismo vendas 100 pedidos o 2,000: yo no cobro comisión por pedido. Empiezas sin entrada y, si cancelas antes del día {dia}, no pagas nada.</p>

      {/* Paso 1: el plan, solo. */}
      <article className="mt-12 rounded-3xl border border-accent/60 bg-surface p-7 sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div>
            <p className="text-sm text-mute">Paso 1</p>
            <h3 className="mt-1 text-3xl sm:text-4xl">{plan.nombre}</h3>
            <p className="mt-3 text-mute">{plan.para}</p>
            <ul className="mt-6 grid gap-3 text-[16px]">
              {((plan as { puntos?: string[] }).puntos ?? plan.incluye.slice(0, 5)).map((x) => <li key={x} className="flex gap-3"><span className="text-accent" aria-hidden="true">✓</span><span>{x}</span></li>)}
            </ul>
            <details className="group mt-6">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[15px] text-accent marker:hidden [&::-webkit-details-marker]:hidden">
                Ver todo lo que incluye
                <span aria-hidden="true" className="transition group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <ul className="mt-4 grid gap-2 text-[15px] text-mute">
                {plan.incluye.map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}
              </ul>
            </details>
          </div>

          <div className="rounded-3xl border border-line bg-bg p-6 sm:p-7">
            <div className="text-sm text-mute">Mensualidad</div>
            <div className="text-5xl font-display font-light tracking-tight text-accent tabular-nums sm:text-6xl">{mx(plan.mensualidad)}<span className="text-lg text-mute"> al mes</span></div>
            <div className="mt-1 text-sm text-mute">IVA incluido, unos {mx(porDia(plan.mensualidad))} al día. Entrada: $0.</div>
            <ul className="mt-5 grid gap-1.5 text-[15px]">
              <li><span className="text-accent" aria-hidden="true">✓</span> {data.pruebaGratisDias} días gratis: la mensualidad se cobra desde el día {dia}</li>
              <li><span className="text-accent" aria-hidden="true">✓</span> Sin plazo forzoso: cancelas cuando quieras</li>
              <li><span className="text-accent" aria-hidden="true">✓</span> {plan.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}</li>
            </ul>
            {hayFundadores && (
              <p className="mt-5 rounded-2xl border border-line px-4 py-3 text-sm text-mute">
                <span className="text-ink">Precio de fundador:</span> {mx(f.mensualidad)} al mes por {f.meses} meses para los primeros {f.cupo} restaurantes, {f.condicion}. Quedan {f.lugares} de {f.cupo}.
              </p>
            )}
            <a href={`/empezar?plan=${plan.id}`} className={`${btnPrimary} mt-6 w-full justify-center`}>Empezar {data.pruebaGratisDias} días gratis</a>
            <a href={wa(`Hola, me interesa ${data.producto} (${data.pruebaGratisDias} días gratis).`)} className="mt-3 block text-center text-sm text-mute underline-offset-4 transition hover:text-ink hover:underline">O pregúntame por WhatsApp</a>
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-line pt-6 text-sm text-mute sm:grid-cols-2">
          <p><span className="text-ink">Ejemplo con una app:</span> en un pedido de {mx(EJEMPLO.ticket)} con {EJEMPLO.comisionPct}% de comisión, {mx(comisionApp)} se van en comisión. Con tu sistema yo no me llevo nada de ese pedido.</p>
          <p><span className="text-ink">Lo único que se descuenta por pago con tarjeta</span> es la tarifa de Mercado Pago (unos {mx(tarifaMpEjemplo)} en ese pedido, {mp.plazo}). La cobra Mercado Pago, no yo.</p>
        </div>
      </article>

      {/* Paso 2: opcional. */}
      <div id="opcional" className="mt-16 scroll-mt-24">
        <p className="text-sm text-mute">Paso 2 · Opcional</p>
        <h3 className="mt-1 max-w-3xl text-3xl sm:text-5xl">¿Quieres que yo lo deje listo por ti?</h3>
        <p className="mt-4 max-w-2xl text-mute">No es necesario para empezar. Son pagos únicos, con IVA incluido, que se suman a la mensualidad de {plan.nombre}.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {hecho && (
            <article className="flex flex-col rounded-3xl border border-line p-7">
              <h4 className="text-2xl">{hecho.nombre}</h4>
              <div className="mt-2 text-4xl font-display font-light tracking-tight tabular-nums">{mx(hecho.entrada)}<span className="text-base text-mute"> una vez</span></div>
              <p className="mt-3 text-mute">{hecho.para}</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">{hecho.incluye.slice(1).map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}</ul>
              <p className="mb-6 mt-4 text-sm text-mute">{hecho.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}, desde que me mandas tu menú y tus datos.</p>
              <a href={`/empezar?plan=${hecho.id}`} className={`${btnGhost} mt-auto w-full justify-center`}>Elegir {hecho.nombre}</a>
            </article>
          )}
          {conMarca && (
            <article className="flex flex-col rounded-3xl border border-line p-7">
              <h4 className="text-2xl">{conMarca.nombre}</h4>
              <div className="mt-2 text-4xl font-display font-light tracking-tight tabular-nums">{mx(conMarca.entrada)}<span className="text-base text-mute"> una vez</span></div>
              <p className="mt-3 text-mute">{conMarca.para}</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">
                <li className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>Todo lo de {hecho?.nombre}</li>
                {conMarca.incluye.slice(1, -1).map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}
              </ul>
              <p className="mt-4 text-sm text-mute">{conMarca.incluye[conMarca.incluye.length - 1]}. {conMarca.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}, desde que me mandas tu menú y tus datos.</p>
              <ul className="mt-5 grid grid-cols-3 gap-3" aria-label="Marcas que he diseñado">
                {muestras.map((b) => (
                  <li key={b.slug}>
                    <Image src={`/marcas/${b.slug}/${b.portada ?? 1}.jpg`} alt={`${b.nombre}, ${b.giro}`} width={1080} height={1080} sizes="(min-width:1024px) 140px, 30vw" className="aspect-square w-full rounded-2xl border border-line object-cover" />
                  </li>
                ))}
              </ul>
              <a href={`/empezar?plan=${conMarca.id}`} className={`${btnGhost} mt-6 w-full justify-center`}>Elegir {conMarca.nombre}</a>
            </article>
          )}
        </div>

        <p className="mt-6 max-w-3xl text-[15px] text-mute">
          También puedes poner tu <span className="text-ink">dominio propio</span> (tu menú en tu propia dirección, como tunegocio.com) por {mx(data.dominioPropio)}, una vez. Si no, arrancas gratis en tunegocio.axrobles.com.
        </p>
      </div>

      <dl className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
        {data.terminos.map(([t, d]) => (
          <div key={t} className="bg-bg p-6 sm:p-7"><dt className="text-lg text-accent">{t}</dt><dd className="mt-2 text-mute">{d}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-mute">{data.nota} Precios en pesos mexicanos. ¿Dudas? Escríbeme y lo vemos con tus números.</p>
    </section>
  );
}
