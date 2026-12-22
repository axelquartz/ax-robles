import data from "@/data/planes.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";

const mx = (n: number) => `$${n.toLocaleString("es-MX", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

// Ancla de precio: un pedido típico con la comisión típica de una app. Supuestos visibles en la página.
const ANCLA = { ticket: 200, comisionPct: 25 };
const comisionApp = (ANCLA.ticket * ANCLA.comisionPct) / 100;
// Tarifa de Mercado Pago del mismo pedido: porcentaje + cuota fija, más IVA (data/planes.json).
const mp = data.tarifaMercadoPago;
const tarifaMpAncla = Math.round((ANCLA.ticket * (mp.pct / 100) + mp.fijo) * (1 + mp.ivaPct / 100));
const porDia = (mensualidad: number) => Math.round(mensualidad / 30);

const plan = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
const hecho = data.planes.find((p) => p.id === "hechoparati");
const conMarca = data.planes.find((p) => p.id === "conmarca");
const f = data.fundadores;
const hayFundadores = f.lugares > 0;

/** Pedidos Directos: un plan, precio de fundador con cupo real y extras de pago único. Los datos viven en data/planes.json. */
export default function Planes() {
  return (
    <section id="planes" className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
      <p className="mb-5 text-lg text-mute">{data.producto}</p>
      <h2 className="max-w-3xl text-4xl sm:text-6xl">Una mensualidad fija y sin comisión mía por pedido. {data.pruebaGratisDias} días gratis.</h2>
      <p className="mt-5 max-w-2xl text-lg text-mute">La misma mensualidad vendas 100 pedidos o 2,000. Empiezas sin entrada, o con un pago único si quieres que yo lo deje todo listo. Si cancelas antes del día {data.pruebaGratisDias + 1}, no pagas mensualidad.</p>

      {conMarca && (
        <article className="mt-12 grid gap-8 rounded-3xl border border-accent/60 bg-surface p-7 sm:p-9 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full border border-accent/60 px-3 py-1 text-sm text-accent">Recomendado</p>
            <h3 className="mt-4 text-3xl sm:text-4xl">{conMarca.nombre}</h3>
            <p className="mt-2 text-mute">{conMarca.para}</p>
            <ul className="mt-5 grid gap-1.5 text-[15px]">{conMarca.incluye.slice(0, -1).map((x) => <li key={x} className="flex gap-2"><span className="text-accent">+</span>{x}</li>)}</ul>
            <p className="mt-3 text-sm text-mute">{conMarca.incluye[conMarca.incluye.length - 1]}.</p>
          </div>
          <div>
            <div className="text-sm text-mute">Pago único</div>
            <div className="text-5xl font-display font-light tracking-tight text-accent tabular-nums">{mx(conMarca.entrada)}</div>
            <div className="mt-1 text-sm text-mute">IVA incluido, más la mensualidad de {plan.nombre} desde el día {data.pruebaGratisDias + 1}</div>
            <div className="mt-4 text-sm text-mute">{conMarca.tiempo}</div>
            <a href={`/empezar?plan=${conMarca.id}`} className={`${btnPrimary} mt-6 w-full justify-center`}>Empezar con mi marca</a>
            <a href={wa(`Hola, me interesa ${conMarca.nombre}.`)} className="mt-3 block text-center text-sm text-mute underline-offset-4 transition hover:text-ink hover:underline">Preguntar por WhatsApp</a>
          </div>
        </article>
      )}

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <article className="flex flex-col rounded-3xl border border-line bg-surface p-7 sm:p-9">
          <h3 className="text-3xl">{plan.nombre}</h3>
          <p className="mt-2 text-mute">{plan.para}</p>
          <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
            <div>
              <div className="text-sm text-mute">Mensualidad</div>
              <div className="text-5xl font-display font-light tracking-tight text-accent tabular-nums">{mx(plan.mensualidad)}<span className="text-lg text-mute"> al mes</span></div>
              <div className="mt-1 text-sm text-mute">IVA incluido, unos {mx(porDia(plan.mensualidad))} al día</div>
            </div>
            <div>
              <div className="text-sm text-mute">Entrada</div>
              <div className="text-5xl font-display font-light tracking-tight tabular-nums">$0</div>
              <div className="mt-1 text-sm text-mute">Arrancas en tunegocio.axrobles.com</div>
            </div>
          </div>
          {hayFundadores && (
            <div className="mt-6 rounded-2xl border border-accent/50 px-4 py-3 text-[15px]">
              <span className="text-accent">Precio de fundador:</span> {mx(f.mensualidad)} al mes por {f.meses} meses para los primeros {f.cupo} restaurantes, {f.condicion}. <span className="text-mute">Quedan {f.lugares} de {f.cupo}.</span>
            </div>
          )}
          <ul className="mt-6 grid gap-1.5 text-[15px] sm:grid-cols-2 sm:gap-x-6">{plan.incluye.map((x) => <li key={x} className="flex gap-2"><span className="text-accent">+</span>{x}</li>)}</ul>
          <div className="mt-6 text-sm text-mute">{plan.tiempo}</div>
          <a href={`/empezar?plan=${plan.id}`} className={`${btnPrimary} mt-6 justify-center`}>Empezar gratis</a>
          <a href={wa(`Hola, me interesa ${data.producto} (${data.pruebaGratisDias} días gratis).`)} className="mt-3 text-center text-sm text-mute underline-offset-4 transition hover:text-ink hover:underline">Prefiero preguntar por WhatsApp</a>
        </article>

        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border border-line p-7">
            <div className="text-sm text-mute">Con una app, de un pedido de {mx(ANCLA.ticket)}</div>
            <div className="mt-1 text-3xl font-display font-light tracking-tight tabular-nums">{mx(comisionApp)}<span className="text-base text-mute"> se van en comisión</span></div>
            <p className="mt-2 text-sm text-mute">Con {ANCLA.comisionPct}% de comisión. Con tu sistema yo no me llevo nada de ese pedido. Lo que sí corre es la tarifa de Mercado Pago por el pago con tarjeta, unos {mx(tarifaMpAncla)} {mp.plazo}, y la cobra Mercado Pago, no yo.</p>
          </div>
          <div className="rounded-3xl border border-line p-7">
            <h3 className="text-2xl">Extras, de pago único</h3>
            <dl className="mt-4 space-y-5 text-[15px]">
              <div>
                <dt className="flex justify-between gap-3"><span>Dominio propio</span><span className="tabular-nums">{mx(data.dominioPropio)}</span></dt>
                <dd className="mt-1 text-sm text-mute">Tu menú en tu propia dirección, como tunegocio.com.</dd>
              </div>
              {hecho && (
                <div>
                  <dt className="flex justify-between gap-3"><span>{hecho.nombre}</span><span className="tabular-nums">{mx(hecho.entrada)}</span></dt>
                  <dd className="mt-1 text-sm text-mute">{hecho.incluye.slice(1).join(". ")}. {hecho.tiempo}.</dd>
                  <a href={`/empezar?plan=${hecho.id}`} className={`${btnGhost} mt-3 text-sm`}>Empezar con {hecho.nombre}</a>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      <dl className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
        {data.terminos.map(([t, d]) => (
          <div key={t} className="bg-bg p-6 sm:p-7"><dt className="text-lg text-accent">{t}</dt><dd className="mt-2 text-mute">{d}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-mute">{data.nota} Precios en pesos mexicanos. ¿Dudas? Escríbeme y lo vemos con tus números.</p>
    </section>
  );
}
