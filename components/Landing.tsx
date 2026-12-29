import Link from "next/link";
import Image from "next/image";
import site from "@/data/site.json";
import o from "@/data/oferta.json";
import planes from "@/data/planes.json";
import SavingsCalc from "@/components/SavingsCalc";
import Planes from "@/components/Planes";
import Faq from "@/components/Faq";
import BarraMovil from "@/components/BarraMovil";
import ContactForm from "@/components/ContactForm";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

const wrap = "mx-auto max-w-6xl px-5";
const base = planes.planes[0];
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;
const msgWa = "Hola, vi Vende Directo en tu sitio y quiero saber si me sirve.";

// Un pedido de ejemplo: cuánto llega al restaurante con una app (comisión de hasta 30%) y con su tienda (solo la tarifa de Mercado Pago).
const mp = planes.tarifaMercadoPago;
const PEDIDO = 200;
const COMISION_APP = 0.3;
const conApp = Math.round(PEDIDO * (1 - COMISION_APP));
const directo = Math.round(PEDIDO - (PEDIDO * (mp.pct / 100) + mp.fijo) * (1 + mp.ivaPct / 100));

// Las preguntas que más pesan en la decisión; el resto queda plegado.
const CLAVE = ["¿Cuánto cuesta?", "¿Necesito repartidores propios?", "¿Me cobras algo por cada pedido?", "¿Puedo probarlo sin pagar?", "¿Tengo que dejar Rappi, Uber Eats o DiDi?", "¿Qué pasa si quiero cancelar?"];
const faqClave = CLAVE.map((q) => o.faq.find((x) => x.q === q)).filter((x): x is NonNullable<typeof x> => !!x);
const faqResto = o.faq.filter((x) => !CLAVE.includes(x.q));

const ICONOS = [
  // Mensaje (mándame tu menú)
  <path key="a" d="M4 5h16v11H8l-4 4V5z" />,
  // Herramienta (yo armo tu tienda)
  <path key="b" d="M14 6a4 4 0 0 0-5 5l-5 5 3 3 5-5a4 4 0 0 0 5-5l-2 2-3-1-1-3 3-1z" />,
  // QR (compartes tu link)
  <g key="c"><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></g>,
];

/** Página única, visual y con pocas palabras: qué es, cuánto ahorras, cómo funciona, las dos opciones. */
export default function Landing() {
  return (
    <>
      <Header />
      {/* Para que nadie se equivoque de servicio */}
      <div className="border-b border-line bg-surface/60">
        <div className={`${wrap} py-2.5 text-sm text-mute`}>¿Vendes productos y no comida? <Link href="/tiendas" className="text-accent underline underline-offset-4">Mira Tiendas en línea →</Link></div>
      </div>
      <main>
        {/* 1. Qué es, el precio y un botón. */}
        <section className="hero-glow">
          <div className={`${wrap} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.35fr_1fr]`}>
            <div>
              <h1 className="text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Tus clientes te piden directo.<br /><span className="text-accent">Sin comisión.</span></h1>
              <p className="mt-5 max-w-xl text-lg text-mute sm:text-xl">Mándame tu menú y yo armo tu tienda en línea. Tú solo recibes pedidos.</p>
              <ul className="mt-7 flex flex-wrap gap-2 text-[15px]">
                <li className="rounded-full bg-accent/15 px-4 py-2 text-accent">$0 para empezar</li>
                <li className="rounded-full border border-line px-4 py-2">Primer mes gratis</li>
                <li className="rounded-full border border-line px-4 py-2"><span className="tabular-nums">{mx(base.mensualidad)}</span> al mes</li>
                <li className="rounded-full border border-line px-4 py-2">Sin visitas</li>
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="/empezar?plan=entrega" className={`${btnPrimary} px-8 py-4 text-lg`}>Empezar gratis</a>
                <a href="#planes" className={`${btnGhost} px-6 py-4`}>Ver las 2 opciones</a>
              </div>
              <p className="mt-4 text-sm text-mute">IVA incluido. Tu primer mes empieza cuando tu tienda queda lista.</p>
            </div>
            <figure className="mx-auto w-48 sm:w-60 lg:mr-0">
              <div className="overflow-hidden rounded-[2rem] border border-line bg-surface p-1.5 shadow-[0_40px_120px_-30px_rgba(240,184,107,.3)]">
                <Image src="/vaqueros/menu.jpg" alt="Menú de pedidos de Vaquero Wings en el celular del cliente" width={780} height={1688} priority sizes="240px" className="h-auto w-full rounded-[1.6rem]" />
              </div>
              <figcaption className="mt-3 text-center text-sm text-mute">Así lo ve tu cliente. <a href={site.demoUrl} target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">Pruébalo</a></figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Cuánto llega a tu caja, en barras. */}
        <section className="border-y border-line bg-surface py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl leading-tight sm:text-6xl">En un pedido de {mx(PEDIDO)}, ¿cuánto llega a ti?</h2>
            <div className="mt-10 max-w-3xl space-y-6">
              <div>
                <div className="mb-2 flex justify-between text-[15px]"><span className="text-mute">Con una app de reparto</span><span className="text-mute">hasta {mx(PEDIDO - conApp)} de comisión</span></div>
                <div className="flex h-14 overflow-hidden rounded-2xl bg-bg">
                  <div className="flex items-center bg-mute/30 px-4 text-xl tabular-nums" style={{ width: `${(conApp / PEDIDO) * 100}%` }}>{mx(conApp)}</div>
                  <div className="flex flex-1 items-center justify-center bg-[repeating-linear-gradient(45deg,transparent,transparent_6px,rgba(255,255,255,.06)_6px,rgba(255,255,255,.06)_12px)] text-sm text-mute">−{mx(PEDIDO - conApp)}</div>
                </div>
              </div>
              <div>
                <div className="mb-2 flex justify-between text-[15px]"><span className="text-ink">Con tu tienda directa</span><span className="text-mute">solo la tarifa de Mercado Pago</span></div>
                <div className="flex h-14 overflow-hidden rounded-2xl bg-bg">
                  <div className="flex items-center bg-accent px-4 text-xl text-bg tabular-nums" style={{ width: `${(directo / PEDIDO) * 100}%` }}>≈ {mx(directo)}</div>
                </div>
              </div>
            </div>
            <p className="mt-5 max-w-3xl text-sm text-mute">Comisión de hasta 30% en los planes de Uber Eats en México (marzo de 2024). Tarifa de Mercado Pago de {mp.pct}% + ${mp.fijo} + IVA por pago; la cobra Mercado Pago, no yo. Yo no cobro nada por pedido.</p>
            <details className="group mt-8 max-w-3xl rounded-3xl border border-line bg-bg">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg marker:hidden [&::-webkit-details-marker]:hidden">
                Calcula tu ahorro al mes <span aria-hidden="true" className="text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <div className="flex justify-center px-4 pb-6"><SavingsCalc /></div>
            </details>
          </div>
        </section>

        {/* 3. Cómo funciona, en tres pasos. */}
        <section className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="text-4xl sm:text-6xl">Así de fácil.</h2>
            <ol className="mt-10 grid gap-4 sm:grid-cols-3">
              {o.pasos.map(([t, d], n) => (
                <li key={t} className="rounded-3xl border border-line p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-5xl font-light text-accent">{n + 1}</span>
                    <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="text-mute">{ICONOS[n]}</svg>
                  </div>
                  <h3 className="mt-6 text-2xl">{t}</h3>
                  <p className="mt-2 text-mute">{d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-mute">Tus clientes piden para recoger, en mesa o a domicilio. No necesitas repartidores para empezar.</p>
          </div>
        </section>

        {/* 4. Las dos opciones. */}
        <div className="border-y border-line bg-surface"><Planes /></div>

        {/* 5. Prueba. */}
        <section className="py-14 sm:py-20">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
            <div>
              <h2 className="text-3xl sm:text-5xl">Mi restaurante, Vaquero Wings, ya vende así.</h2>
              <p className="mt-3 text-mute">Pruébalo tú mismo, como cliente.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={site.demoUrl} target="_blank" rel="noreferrer" className={btnPrimary}>Probar el menú</a>
              <Link href="/casos/vaqueros" className={btnGhost}>Ver el caso</Link>
            </div>
          </div>
        </section>

        {/* 6. Preguntas. */}
        <section className="border-t border-line py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Preguntas frecuentes</h2>
            <div className="mt-8"><Faq items={faqClave} /></div>
            <details className="group mt-6">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[15px] text-accent marker:hidden [&::-webkit-details-marker]:hidden">Más preguntas <span aria-hidden="true" className="transition group-open:rotate-45 motion-reduce:transition-none">+</span></summary>
              <div className="mt-4"><Faq items={faqResto} /></div>
            </details>
          </div>
        </section>

        {/* 7. Contacto. */}
        <section id="contacto" className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div>
              <Image src="/axel-camisa.jpg" alt="Axel Robles" width={1000} height={1250} sizes="96px" className="h-24 w-24 rounded-full object-cover object-top" />
              <h2 className="mt-6 text-4xl sm:text-5xl">¿Dudas antes de empezar?</h2>
              <p className="mt-4 max-w-md text-mute">Soy Axel Robles. Armo cada tienda yo, sin juntas ni visitas. Te respondo el mismo día hábil.</p>
              <a href={wa(msgWa)} className="mt-6 inline-block text-accent underline underline-offset-4">O escríbeme por WhatsApp</a>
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
