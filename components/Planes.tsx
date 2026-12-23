import Image from "next/image";
import data from "@/data/planes.json";
import brand from "@/data/brand.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";
import type { Brand } from "@/components/BrandGallery";

const mx = (n: number) => `$${n.toLocaleString("es-MX", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

const plan = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
const hecho = data.planes.find((p) => p.id === "hechoparati");
const conMarca = data.planes.find((p) => p.id === "conmarca");
const f = data.fundadores;
const hayFundadores = f.lugares > 0;
const muestras = (brand as Brand[]).slice(0, 3);
const porDia = (m: number) => Math.round(m / 30);

/**
 * Precio: un producto, un precio, un botón. Lo demás (todo lo que incluye, lo opcional de pago único y los términos)
 * queda plegado para quien quiera leerlo. Todo sale de data/planes.json.
 */
export default function Planes() {
  return (
    <section id="planes" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-20 sm:py-28">
      <h2 className="text-4xl sm:text-6xl">{mx(plan.mensualidad)} al mes. Todo incluido.</h2>
      <p className="mt-4 text-lg text-mute">IVA incluido, unos {mx(porDia(plan.mensualidad))} al día. Sin entrada, sin comisión mía por pedido y sin plazo forzoso.</p>

      <article className="mt-10 rounded-3xl border border-accent/60 bg-surface p-7 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="text-6xl font-display font-light tracking-tight text-accent tabular-nums sm:text-7xl">{mx(plan.mensualidad)}<span className="text-xl text-mute"> al mes</span></div>
            <div className="mt-2 text-mute">IVA incluido · Entrada $0 · {data.pruebaGratisDias} días gratis</div>
          </div>
          <div className="w-full sm:w-auto sm:min-w-[18rem]">
            <a href={`/empezar?plan=${plan.id}`} className={`${btnPrimary} w-full justify-center py-4 text-base`}>Empezar {data.pruebaGratisDias} días gratis</a>
            <p className="mt-3 text-center text-sm text-mute">Los {data.pruebaGratisDias} días gratis empiezan cuando tu tienda queda lista. Si cancelas antes de que terminen, no pagas nada.</p>
          </div>
        </div>


        {hayFundadores && (
          <p className="mt-8 rounded-2xl border border-line px-4 py-3 text-sm text-mute">
            <span className="text-ink">Precio de fundador:</span> {mx(f.mensualidad)} al mes por {f.meses} meses para los primeros {f.cupo} restaurantes, {f.condicion}.
          </p>
        )}

        <details className="group mt-8 border-t border-line pt-6">
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[15px] text-accent marker:hidden [&::-webkit-details-marker]:hidden">
            Ver todo lo que incluye <span aria-hidden="true" className="transition group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <ul className="mt-4 grid gap-2 text-[15px] text-mute">
            {plan.incluye.map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}
          </ul>
          <p className="mt-4 text-sm text-mute">{plan.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}, desde que me mandas tu menú y tus datos.</p>
        </details>
      </article>

      <p className="mt-5 text-center text-sm text-mute">
        ¿Dudas?{" "}
        <a href={wa(`Hola, me interesa ${data.producto} (${data.pruebaGratisDias} días gratis).`)} className="text-ink underline underline-offset-4">Pregúntame por WhatsApp</a>
      </p>

      {/* Opcional, plegado: no compite con el plan. */}
      <details id="opcional" className="group mt-14 scroll-mt-24 rounded-3xl border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg marker:hidden sm:p-7 [&::-webkit-details-marker]:hidden">
          <span>Opcional: que yo arme tu menú o diseñe tu marca <span className="block text-sm text-mute">Pagos únicos, con IVA incluido. No hacen falta para empezar.</span></span>
          <span aria-hidden="true" className="text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
        </summary>
        <div className="grid gap-6 px-6 pb-7 sm:px-7 lg:grid-cols-2">
          {hecho && (
            <article className="flex flex-col rounded-3xl border border-line p-6">
              <h3 className="text-2xl">{hecho.nombre}</h3>
              <div className="mt-2 text-4xl font-display font-light tracking-tight tabular-nums">{mx(hecho.entrada)}<span className="text-base text-mute"> una vez</span></div>
              <p className="mt-3 text-mute">{hecho.para}</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">{hecho.incluye.slice(1).map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}</ul>
              <p className="mb-6 mt-4 text-sm text-mute">{hecho.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}, desde que me mandas tu menú y tus datos.</p>
              <a href={`/empezar?plan=${hecho.id}`} className={`${btnGhost} mt-auto w-full justify-center`}>Elegir {hecho.nombre}</a>
            </article>
          )}
          {conMarca && (
            <article className="flex flex-col rounded-3xl border border-line p-6">
              <h3 className="text-2xl">{conMarca.nombre}</h3>
              <div className="mt-2 text-4xl font-display font-light tracking-tight tabular-nums">{mx(conMarca.entrada)}<span className="text-base text-mute"> una vez</span></div>
              <p className="mt-3 text-mute">{conMarca.para}</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">
                <li className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>Todo lo de {hecho?.nombre}</li>
                {conMarca.incluye.slice(1, -1).map((x) => <li key={x} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{x}</li>)}
              </ul>
              <p className="mt-4 text-sm text-mute">{conMarca.incluye[conMarca.incluye.length - 1]}. {conMarca.tiempo.replace("Lanzamiento estimado: ", "Listo en ")}, desde que me mandas tu menú y tus datos.</p>
              <ul className="mt-4 grid grid-cols-3 gap-3" aria-label="Marcas que he diseñado">
                {muestras.map((b) => (
                  <li key={b.slug}>
                    <Image src={`/marcas/${b.slug}/${b.portada ?? 1}.jpg`} alt={`${b.nombre}, ${b.giro}`} width={1080} height={1080} sizes="(min-width:1024px) 120px, 28vw" className="aspect-square w-full rounded-2xl border border-line object-cover" />
                  </li>
                ))}
              </ul>
              <a href={`/empezar?plan=${conMarca.id}`} className={`${btnGhost} mt-6 w-full justify-center`}>Elegir {conMarca.nombre}</a>
            </article>
          )}
        </div>
        <p className="px-6 pb-7 text-[15px] text-mute sm:px-7">
          También puedes poner tu <span className="text-ink">dominio propio</span> (tu menú en tu propia dirección, como tunegocio.com) por {mx(data.dominioPropio)}, una vez; con {conMarca?.nombre ?? "Marca nueva + menú armado"} ya viene incluido. Si no, arrancas gratis en tunegocio.axrobles.com.
        </p>
      </details>

      <details id="terminos" className="group mt-4 scroll-mt-24 rounded-3xl border border-line">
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
      <p className="mt-6 text-sm text-mute">{data.nota} Precios en pesos mexicanos.</p>
    </section>
  );
}
