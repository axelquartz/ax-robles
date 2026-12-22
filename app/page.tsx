import Link from "next/link";
import Image from "next/image";
import site from "@/data/site.json";
import brand from "@/data/brand.json";
import planes from "@/data/planes.json";
import o from "@/data/oferta.json";
import BrandGallery from "@/components/BrandGallery";
import v from "@/data/vaqueros.json";
import SavingsCalc from "@/components/SavingsCalc";
import DeviceShowcase from "@/components/DeviceShowcase";
import ContactForm from "@/components/ContactForm";
import Planes from "@/components/Planes";
import PaqueteMarca from "@/components/PaqueteMarca";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

const wrap = "mx-auto max-w-6xl px-5";
const sec = "py-24 sm:py-36";
const base = planes.planes[0];
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero-glow">
          <div className={`${wrap} grid items-center gap-16 py-20 sm:py-32 lg:grid-cols-[1.4fr_1fr]`}>
            <div>
              <p className="text-mute">{o.hero.para}</p>
              <h1 className="mt-4 text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">Tus pedidos en línea, con tu marca y sin comisión para las apps.</h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-mute sm:text-xl">
                Pedidos Directos es tu propio menú de pedidos con pago con tarjeta, panel de cocina y app para tus repartidores. {mx(base.mensualidad)} al mes con IVA incluido, sin entrada, sin comisión mía por pedido y {planes.pruebaGratisDias} días gratis.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <a href="/empezar?plan=entrega" className={btnPrimary}>Empezar gratis</a>
                <Link href="/pedidos" className={btnGhost}>Ver cómo funciona</Link>
              </div>
              <a href="#con-marca" className="mt-6 flex max-w-xl items-center gap-3 rounded-2xl border border-accent/60 px-4 py-3 text-[15px] transition hover:bg-surface">
                <span className="text-accent">Nuevo</span>
                <span>¿Aún no tienes logo? Te diseño la marca y te dejo todo listo. <span className="text-accent">Ver paquete →</span></span>
              </a>
              <a href={wa("Hola, vi Pedidos Directos en tu sitio y quiero saber si me sirve.")} className="mt-6 inline-flex items-center gap-2 text-accent underline-offset-4 hover:underline">¿Dudas? Escríbeme por WhatsApp →</a>
            </div>
            <div className="flex justify-center lg:justify-end"><SavingsCalc /></div>
          </div>
        </section>

        <PaqueteMarca galeria="#marca" />

        <section id="caso" className="border-y border-line bg-surface py-24 sm:py-36">
          <div className={wrap}>
            <p className="mb-5 text-lg text-mute">Caso de estudio: Vaquero Wings</p>
            <h2 className="max-w-4xl text-4xl leading-[1.04] sm:text-6xl lg:text-7xl">Vaquero Wings dejó de pagar comisiones a las apps.</h2>
            <p className="mt-6 max-w-2xl text-lg text-mute">{v.resumen}</p>
            <div className="mt-12">
              <video
                controls
                preload="none"
                playsInline
                poster="/videos/caso-vaquero.jpg"
                aria-label="Video de minuto y medio: cómo Vaquero Wings vende directo con su propia plataforma de pedidos"
                className="aspect-video w-full rounded-3xl border border-line bg-black object-cover shadow-[0_40px_120px_-30px_rgba(240,184,107,.3)]"
              >
                <source src="/videos/caso-vaquero.mp4" type="video/mp4" />
                Tu navegador no reproduce video. <a href="/videos/caso-vaquero.mp4" className="text-accent underline">Descárgalo aquí</a>.
              </video>
              <p className="mt-3 text-xs text-mute">
                Música: “Raving Energy” de Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noreferrer" className="underline">incompetech.com</a>), licencia <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">CC BY 4.0</a>.
              </p>
              <a href="/empezar?plan=entrega" className={`${btnPrimary} mt-6`}>Empezar gratis</a>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
              {[
                ["0%", "Comisión por pedido a plataformas de reparto."],
                ["Domicilio", "Con tu propia operación: zonas, costos y repartidor con GPS."],
                ["Pago digital", "Un menú atractivo que cobra con tarjeta en el momento."],
              ].map(([t, d]) => (
                <div key={t} className="bg-bg p-7 sm:p-8">
                  <div className="text-3xl font-display font-light tracking-tight text-accent sm:text-4xl">{t}</div>
                  <p className="mt-3 text-mute">{d}</p>
                </div>
              ))}
            </div>
            <figure className="mt-12 max-w-3xl">
              <blockquote className="text-2xl leading-snug tracking-tight sm:text-3xl">“{v.cita.texto}”</blockquote>
              
            </figure>
          </div>
          <DeviceShowcase className="mt-16 sm:mt-24" />
          <div className={`${wrap} mt-4 flex flex-wrap gap-3`}>
            <Link href="/casos/vaqueros" className={btnPrimary}>Leer el caso completo</Link>
            <a href={site.demoUrl} target="_blank" rel="noreferrer" className={btnGhost}>Probar el menú</a>
          </div>
        </section>

        <Planes />

        <section id="yo" className={`border-y border-line bg-surface ${sec}`}>
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.3fr]`}>
            <Image src="/axel-camisa.jpg" alt="Axel Robles" width={1000} height={1250} className="aspect-[4/5] w-full max-w-sm rounded-3xl object-cover object-top" />
            <div>
              <h2 className="text-4xl sm:text-6xl">Trabajas conmigo, no con una agencia.</h2>
              <p className="mt-5 max-w-xl text-mute">Soy Axel Robles. Vengo del branding para negocios de comida, y diseño y programo Pedidos Directos pensando en la operación: cada comisión, cada pedido perdido y cada error de dirección cuentan. Yo monto tu tienda con lo que me mandas, sin llamadas ni juntas.</p>
              <ol className="mt-8 space-y-5">
                {o.pasos.map(([t, d], n) => (
                  <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                    <span className="font-mono text-sm text-accent">{String(n + 1).padStart(2, "0")}</span>
                    <p><strong className="font-normal text-ink">{t}.</strong> <span className="text-mute">{d}</span></p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="marca" className="border-y border-line bg-surface py-24 sm:py-36">
          <div className={wrap}>
          <h2 className="max-w-3xl text-4xl sm:text-6xl">Marcas que se antojan.</h2>
          <p className="mt-4 max-w-xl text-mute">Identidades que diseñé para heladerías, cafeterías y restaurantes. Con Hecho para ti con marca, diseño la tuya con el mismo cuidado y la llevo a tu menú de pedidos, tus QR y tus redes. Toca cada proyecto para verlo completo.</p>
          <a href="/empezar?plan=conmarca" className={`${btnGhost} mt-6`}>Quiero mi marca</a>
          <BrandGallery brands={brand} />
        </div>
        </section>

        <section id="contacto" className={`${sec}`}>
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div>
              <h2 className="text-4xl sm:text-6xl">Cuéntame de tu negocio.</h2>
              <p className="mt-5 max-w-md text-mute">¿Tienes dudas antes de empezar? Déjame tu pregunta y te respondo el mismo día hábil.</p>
              <a href={wa("Hola, tengo una duda sobre Pedidos Directos.")} className="mt-8 inline-block text-accent underline underline-offset-4">O escríbeme directo por WhatsApp</a>
              <p className="mt-4 text-mute">Correo: <a className="text-ink underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a></p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
