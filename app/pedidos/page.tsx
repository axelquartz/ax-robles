import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import site from "@/data/site.json";
import v from "@/data/vaqueros.json";
import o from "@/data/oferta.json";
import planes from "@/data/planes.json";
import SavingsCalc from "@/components/SavingsCalc";
import Planes from "@/components/Planes";
import PaqueteMarca from "@/components/PaqueteMarca";
import Faq from "@/components/Faq";
import BarraMovil from "@/components/BarraMovil";
import ContactForm from "@/components/ContactForm";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

export const metadata: Metadata = {
  title: "Pedidos Directos · AX Robles",
  description:
    "Tus pedidos de WhatsApp, ordenados y pagados, con tu marca. Menú en línea con pago, panel de cocina y app de repartidor para restaurantes con reparto propio. $949 al mes con IVA incluido, sin entrada, sin comisión por pedido para AX Robles y 30 días gratis.",
  openGraph: {
    title: "Tus pedidos de WhatsApp, ordenados y pagados, con tu marca",
    description: "Sin entrada, sin comisión por pedido y 30 días gratis. Cancela cuando quieras.",
    locale: "es_MX",
    type: "website",
  },
};

const wrap = "mx-auto max-w-6xl px-5";
const sec = "py-20 sm:py-32";
const msgWa = "Hola, vi Pedidos Directos en tu sitio y quiero saber si me sirve.";
const dias = planes.pruebaGratisDias;
const base = planes.planes[0];
const fund = planes.fundadores;
const conMarca = planes.planes.find((p) => p.id === "conmarca");
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;

export default function Pedidos() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Promesa y calculadora: lo primero que ve el prospecto en el celular. */}
        <section className="hero-glow">
          <div className={`${wrap} grid items-center gap-14 py-14 sm:py-28 lg:grid-cols-[1.3fr_1fr]`}>
            <div>
              <p className="text-mute">{o.hero.para}</p>
              <h1 className="mt-4 text-5xl leading-[1.02] sm:text-7xl">{o.hero.titulo}</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute sm:text-xl">{o.hero.texto}</p>
              <ul className="mt-7 flex flex-wrap gap-2">
                {o.hero.puntos.map((p) => (
                  <li key={p} className="rounded-full border border-line px-3 py-1.5 text-sm text-ink/90"><span className="text-accent">✓</span> {p}</li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="/empezar?plan=entrega" className={btnPrimary}>Empezar gratis</a>
                <a href="#planes" className={btnGhost}>Ver qué incluye</a>
              </div>
              <p className="mt-6 text-sm text-mute">
                Vaquero Wings ya recibe sus pedidos con este sistema.{" "}
                <a href={site.demoUrl} target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">Prueba su menú</a>
              </p>
            </div>
            {/* La oferta completa en una tarjeta: lo que Axel pidió ver claro. */}
            <div className="console-in w-full max-w-md justify-self-center rounded-3xl border border-line bg-surface/80 p-6 shadow-[0_40px_120px_-40px_rgba(240,184,107,.3)] backdrop-blur sm:p-8 lg:justify-self-end">
              <div className="text-sm text-mute">{planes.producto}</div>
              <div className="mt-2 text-5xl font-display font-light tracking-tight text-accent tabular-nums">{mx(base.mensualidad)}<span className="text-lg text-mute"> al mes</span></div>
              {fund.lugares > 0 && (
                <p className="mt-3 rounded-2xl border border-accent/50 px-4 py-3 text-sm">Fundadores: {mx(fund.mensualidad)} al mes por {fund.meses} meses, {fund.condicion}. <span className="text-mute">Quedan {fund.lugares} de {fund.cupo}.</span></p>
              )}
              <dl className="mt-5 divide-y divide-line text-[15px]">
                {[
                  ["Entrada", "$0"],
                  ["Mi comisión por pedido", "$0"],
                  ["Tarifa de Mercado Pago", "La cobra Mercado Pago por pago con tarjeta"],
                  ["Prueba", `${dias} días gratis`],
                  ["Plazo forzoso", "Ninguno"],
                  ["Dominio propio (opcional)", `${mx(planes.dominioPropio)}, una vez`],
                  ...(conMarca ? [[`${conMarca.nombre} (opcional)`, `${mx(conMarca.entrada)}, una vez`]] : []),
                ].map(([k, val]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-mute">{k}</dt><dd className="text-right tabular-nums">{val}</dd></div>
                ))}
              </dl>
              <a href="/empezar?plan=entrega" className="mt-6 flex w-full items-center justify-center rounded-full bg-ink px-6 py-3 text-[15px] font-normal text-bg transition hover:bg-white">Empezar gratis</a>
              {conMarca && <a href="#con-marca" className="mt-3 block text-center text-sm text-accent underline-offset-4 hover:underline">¿Sin logo? Ver el paquete con tu marca →</a>}
              <p className="mt-3 text-center text-xs text-mute">Precios con IVA incluido. Si cancelas antes del día {dias + 1}, no pagas nada.</p>
            </div>
          </div>
        </section>

        {/* 1b. Paquete protagonista: marca + menú de pedidos listos, de pago único. */}
        <PaqueteMarca />

        {/* 2. El problema, con datos que el dueño puede revisar. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Cada pedido por app te cuesta más de lo que parece.</h2>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {o.problemas.map((p) => (
                <article key={p.t} className="rounded-3xl border border-line bg-bg p-7">
                  <h3 className="text-2xl leading-snug">{p.t}</h3>
                  <p className="mt-3 text-mute">{p.d}</p>
                </article>
              ))}
            </div>
            <div id="calculadora" className="mt-16 grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
              <div>
                <h3 className="text-3xl sm:text-4xl">¿También vendes en apps?</h3>
                <p className="mt-4 max-w-md text-mute">Calcula cuánto dejarías de pagar en comisiones si una parte de esos pedidos pasa a tu link. Es una estimación con tus números, no una promesa.</p>
              </div>
              <div className="flex justify-center lg:justify-end">
                <SavingsCalc inicial={{ pedidos: 300, ticket: 200, comision: 25, migra: 25, plan: "entrega" }} />
              </div>
            </div>
            <p className="mt-10 text-xs text-mute">
              Fuentes:{" "}
              <a className="underline" href="https://www.uber.com/es-MX/newsroom/uber-eats-comisiones-para-pymes-mexico" target="_blank" rel="noreferrer">Uber Eats, comisiones para PyMEs en México (13 de marzo de 2024)</a>;{" "}
              <a className="underline" href="https://expansion.mx/tecnologia/2026/10/05/pedir-comida-app-cuotas-servicio-profeco" target="_blank" rel="noreferrer">Expansión, 5 de octubre de 2026</a>.
            </p>
          </div>
        </section>

        {/* 3. Lo que compra el dueño: las tres pantallas. */}
        <section className={sec}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Todo lo que pasa con un pedido, en tu sistema.</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {o.vistas.map((x) => (
                <figure key={x.t}>
                  <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-surface">
                    <Image src={x.img} alt={x.alt} width={x.w} height={x.h} sizes="(min-width:768px) 360px, 100vw" className="h-full w-full object-cover object-left-top" />
                  </div>
                  <figcaption className="mt-4">
                    <div className="text-xl text-ink">{x.t}</div>
                    <p className="mt-1 text-mute">{x.d}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={site.demoUrl} target="_blank" rel="noreferrer" className={btnPrimary}>Probar un menú real</a>
              <Link href="/casos/vaqueros" className={btnGhost}>Ver el caso de Vaquero Wings</Link>
            </div>
          </div>
        </section>

        {/* 4. Prueba: el caso que ya existe, con sus números publicados. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <p className="mb-4 text-lg text-mute">Caso: Vaquero Wings</p>
            <h2 className="max-w-4xl text-4xl sm:text-6xl">Vaquero Wings ya recibe sus pedidos así.</h2>
            <p className="mt-6 max-w-2xl text-lg text-mute">{v.resumen}</p>
          </div>
        </section>

        {/* 5. Cómo empieza: sin llamadas ni visitas. */}
        <section className={sec}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Empiezas en línea, en tres pasos.</h2>
            <ol className="mt-12 grid gap-6 lg:grid-cols-3">
              {o.pasos.map(([t, d], n) => (
                <li key={t} className="rounded-3xl border border-line p-7">
                  <span className="font-mono text-sm text-accent">{String(n + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-2xl">{t}</h3>
                  <p className="mt-2 text-mute">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. Comparativa honesta contra las apps. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">WhatsApp, apps y tu propio sistema, lado a lado.</h2>
            <div className="mt-12 overflow-x-auto rounded-3xl border border-line bg-bg">
              <table className="w-full min-w-[44rem] text-left">
                <thead>
                  <tr className="border-b border-line text-sm text-mute">
                    {o.comparativa.cols.map((c, i) => <th key={i} scope="col" className={`p-4 font-normal sm:p-5 ${i === o.comparativa.cols.length - 1 ? "text-accent" : ""}`}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {o.comparativa.filas.map(([a, ...resto]) => (
                    <tr key={a} className="border-b border-line last:border-0">
                      <th scope="row" className="p-4 font-normal text-mute sm:p-5">{a}</th>
                      {resto.map((c, i) => <td key={i} className={`p-4 sm:p-5 ${i === resto.length - 1 ? "text-ink" : "text-mute"}`}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 max-w-2xl text-mute">{o.comparativa.nota}</p>
          </div>
        </section>

        {/* 7. Precios con ancla y términos (componente compartido con el inicio). */}
        <Planes />

        {/* 8. Lo que no arriesgas: la prueba sin costo que ya permiten los términos. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={`${wrap} grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
            <div>
              <h2 className="text-4xl sm:text-6xl">Pruébalo {dias} días sin pagar nada.</h2>
              <p className="mt-5 max-w-xl text-lg text-mute">
                Arrancas en un subdominio, sin entrada. Si cancelas antes del día {dias + 1}, no pagas nada, y te llevas tus pedidos y los datos de tus clientes. Lo único que corre es la tarifa que Mercado Pago cobra por cada pago con tarjeta.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a href="/empezar?plan=entrega" className={`${btnPrimary} justify-center`}>Empezar gratis</a>
              <a href={wa(msgWa)} className={`${btnGhost} justify-center`}>Preguntar por WhatsApp</a>
            </div>
          </div>
        </section>

        {/* 9. Preguntas frecuentes, solo con respuestas ya confirmadas. */}
        <section className={sec}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Preguntas frecuentes</h2>
            <div className="mt-10"><Faq items={o.faq} /></div>
          </div>
        </section>

        {/* 10. Cierre: quién está detrás y contacto. */}
        <section id="contacto" className={`border-t border-line bg-surface ${sec}`}>
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div>
              <Image src="/axel-camisa.jpg" alt="Axel Robles" width={1000} height={1250} sizes="96px" className="h-24 w-24 rounded-full object-cover object-top" />
              <h2 className="mt-6 text-4xl sm:text-5xl">¿Dudas antes de empezar?</h2>
              <p className="mt-5 max-w-md text-mute">Soy Axel Robles. Diseño y programo este sistema, y lo monto yo. Déjame tu pregunta y te respondo el mismo día hábil.</p>
              <a href={wa(msgWa)} className="mt-8 inline-block text-accent underline underline-offset-4">O escríbeme por WhatsApp</a>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
      <div aria-hidden="true" className="h-20 sm:hidden" />
      <BarraMovil mensaje={msgWa} />
    </>
  );
}
