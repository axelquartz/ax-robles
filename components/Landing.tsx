import Link from "next/link";
import Image from "next/image";
import site from "@/data/site.json";
import o from "@/data/oferta.json";
import planes from "@/data/planes.json";
import SavingsCalc from "@/components/SavingsCalc";
import Planes from "@/components/Planes";
import Comparativa from "@/components/Comparativa";
import Faq from "@/components/Faq";
import BarraMovil from "@/components/BarraMovil";
import ContactForm from "@/components/ContactForm";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

const wrap = "mx-auto max-w-6xl px-5";
const base = planes.planes[0];
const dias = planes.pruebaGratisDias;
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;
const msgWa = "Hola, vi Pedidos Directos en tu sitio y quiero saber si me sirve.";

// Las seis preguntas que más pesan en la decisión; el resto queda plegado.
const CLAVE = ["¿Cuánto cuesta?", "¿Necesito repartidores propios?", "¿Me cobras algo por cada pedido?", "¿Puedo probarlo sin pagar?", "¿Tengo que dejar Rappi, Uber Eats o DiDi?", "¿Me garantizas más ventas?", "¿Qué pasa si quiero cancelar?"];
const faqClave = CLAVE.map((q) => o.faq.find((x) => x.q === q)).filter((x): x is NonNullable<typeof x> => !!x);
const faqResto = o.faq.filter((x) => !CLAVE.includes(x.q));

const queRecibes = [
  ["Tu menú en línea", "Con tu logo y tus colores. Tú cambias precios y productos cuando quieras."],
  ["Cobro con tarjeta", "Tus clientes pagan en tu link y el dinero llega a tu cuenta de Mercado Pago."],
  ["Recoger, mesa o domicilio", "Tu cocina ve cada pedido al instante. No necesitas repartidores para empezar: si das domicilio, tu repartidor ve la dirección con GPS."],
  ["Todo incluido", "Hosting, respaldos, soporte y actualizaciones, sin costo extra."],
];

/** Página única y simple: una frase, un producto, un precio, un botón. Lo demás va debajo, para quien quiera leer más. */
export default function Landing() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Qué es, cuánto cuesta y un solo botón. */}
        <section className="hero-glow">
          <div className={`${wrap} grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.35fr_1fr]`}>
            <div>
              <p className="text-mute">{o.hero.para}</p>
              <h1 className="mt-4 text-4xl leading-[1.06] sm:text-5xl lg:text-6xl">Que tus clientes de siempre te pidan directo, <span className="text-accent">sin comisión para las apps.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute sm:text-xl">Sigues en Rappi o Uber Eats para que te conozcan. A los que ya te piden seguido les das tu propio menú: piden y pagan con tarjeta, para recoger, en mesa o a domicilio. No necesitas repartidores propios.</p>
              <p className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-6xl font-display font-light tracking-tight text-accent tabular-nums sm:text-7xl">{mx(base.mensualidad)}</span>
                <span className="text-xl text-ink">al mes</span>
                <span className="text-mute">IVA incluido · sin entrada · {dias} días gratis</span>
              </p>
              <div className="mt-8">
                <a href="/empezar?plan=entrega" className={`${btnPrimary} px-8 py-4 text-lg`}>Empezar {dias} días gratis</a>
                <p className="mt-4 text-sm text-mute">Tus {dias} días gratis empiezan cuando tu tienda queda lista, y cancelas cuando quieras. <a href="#planes" className="text-ink underline underline-offset-4">Ver precio completo</a></p>
              </div>
            </div>
            <div className="hidden justify-end lg:flex">
              <figure className="w-56 sm:w-64">
                <div className="overflow-hidden rounded-[2rem] border border-line bg-surface p-1.5 shadow-[0_40px_120px_-30px_rgba(240,184,107,.3)]">
                  <Image src="/vaqueros/menu.jpg" alt="Menú de pedidos de Vaquero Wings en el celular del cliente" width={780} height={1688} priority sizes="260px" className="h-auto w-full rounded-[1.6rem]" />
                </div>
                <figcaption className="mt-3 text-center text-sm text-mute">Así lo ve tu cliente. <a href={site.demoUrl} target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">Pruébalo</a></figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 2. El énfasis: sin comisión. */}
        <section className="border-y border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
            <div>
              <h2 className="text-4xl leading-[1.05] sm:text-6xl">Las apps se quedan de 25% a 30% de cada pedido.</h2>
              <p className="mt-5 max-w-xl text-lg text-mute">En un pedido de $200, son hasta $60 que no llegan a tu caja. Con tu propio menú, yo no cobro nada por pedido: pagas {mx(base.mensualidad)} fijos al mes.</p>
              <p className="mt-3 max-w-xl text-sm text-mute">Lo único que se descuenta por pago con tarjeta es la tarifa de Mercado Pago. La cobra Mercado Pago, no yo. (Comisión de Uber Eats en México, marzo de 2024.)</p>
            </div>
            <details className="group rounded-3xl border border-line bg-bg">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-lg marker:hidden [&::-webkit-details-marker]:hidden">
                Calcula cuánto ahorrarías, con el envío incluido <span aria-hidden="true" className="text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <div className="flex justify-center px-4 pb-6"><SavingsCalc /></div>
            </details>
          </div>
        </section>

        {/* 3. Qué compras. */}
        <section className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Qué recibes por {mx(base.mensualidad)} al mes.</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {queRecibes.map(([t, d]) => (
                <article key={t} className="rounded-3xl border border-line p-6 sm:p-7">
                  <h3 className="text-2xl">{t}</h3>
                  <p className="mt-2 text-mute">{d}</p>
                </article>
              ))}
            </div>
            <ol className="mt-10 grid gap-3 sm:grid-cols-3">
              {o.pasos.map(([t, d], n) => (
                <li key={t} className="rounded-2xl bg-surface px-5 py-4 text-[15px]"><span className="font-mono text-sm text-accent">{n + 1}</span> <span className="text-ink">{t}.</span> <span className="text-mute">{d}</span></li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Precio, opcional y condiciones (plegados). */}
        <div className="border-y border-line bg-surface"><Planes /></div>

        {/* 5. Comparativa. */}
        <section className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">WhatsApp, apps y tu propio sistema, lado a lado.</h2>
            <Comparativa cols={o.comparativa.cols} filas={o.comparativa.filas} />
            <p className="mt-6 max-w-2xl text-mute">{o.comparativa.nota}</p>
          </div>
        </section>

        {/* 6. Prueba. */}
        <section className="border-y border-line bg-surface py-14 sm:py-20">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
            <div>
              <h2 className="text-3xl sm:text-5xl">Mi restaurante, Vaquero Wings, ya recibe sus pedidos así.</h2>
              <p className="mt-3 text-mute">Pruébalo tú mismo, como cliente.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={site.demoUrl} target="_blank" rel="noreferrer" className={btnPrimary}>Probar el menú</a>
              <Link href="/casos/vaqueros" className={btnGhost}>Ver el caso</Link>
            </div>
          </div>
        </section>

        {/* 7. Preguntas. */}
        <section className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Preguntas frecuentes</h2>
            <div className="mt-8"><Faq items={faqClave} /></div>
            <details className="group mt-6">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[15px] text-accent marker:hidden [&::-webkit-details-marker]:hidden">Más preguntas <span aria-hidden="true" className="transition group-open:rotate-45 motion-reduce:transition-none">+</span></summary>
              <div className="mt-4"><Faq items={faqResto} /></div>
            </details>
          </div>
        </section>

        {/* 8. Contacto. */}
        <section id="contacto" className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div>
              <Image src="/axel-camisa.jpg" alt="Axel Robles" width={1000} height={1250} sizes="96px" className="h-24 w-24 rounded-full object-cover object-top" />
              <h2 className="mt-6 text-4xl sm:text-5xl">¿Dudas antes de empezar?</h2>
              <p className="mt-4 max-w-md text-mute">Soy Axel Robles. Diseño y programo este sistema y lo monto yo, sin juntas ni visitas. Te respondo el mismo día hábil.</p>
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
