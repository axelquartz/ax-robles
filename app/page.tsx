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
import Faq from "@/components/Faq";
import BarraMovil from "@/components/BarraMovil";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

const wrap = "mx-auto max-w-6xl px-5";
const sec = "py-20 sm:py-32";
const base = planes.planes[0];
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;
const msgWa = "Hola, vi Pedidos Directos en tu sitio y quiero saber si me sirve.";

// Cómo encaja con las apps: el dueño sigue en Rappi o Uber Eats y pasa a su link a los clientes que ya lo conocen.
const pasosApps = [
  ["Te conocen en la app", "Sigues en Rappi, Uber Eats o DiDi. Ahí te encuentran clientes nuevos, como hoy."],
  ["Les das tu link y tu QR", "En el empaque, en el mostrador y en tu WhatsApp: \"La próxima, pídenos directo\"."],
  ["Te piden directo", "Arman su pedido y pagan con tarjeta en tu menú. A ti no te cobro comisión por ese pedido."],
];

// Formas de entregar: no hace falta tener repartidores propios para empezar.
const entregas = [
  ["Para recoger", "Tu cliente pide y paga en línea, y pasa por su pedido a tu local. No necesitas repartidor."],
  ["En mesa con QR", "Tus clientes en el local piden y pagan desde su celular, sin esperar al mesero."],
  ["A domicilio", "Cuando tengas quién entregue, tuyo o de confianza: tú defines zonas y costo de envío por distancia, y tu repartidor ve la dirección en una app con GPS."],
];

// En el inicio, las preguntas que más frenan: costo, reparto, apps, prueba y cancelación.
const preguntasInicio = ["¿Cuánto cuesta?", "¿Necesito repartidores propios?", "¿Tengo que dejar Rappi, Uber Eats o DiDi?", "¿Puedo probarlo sin pagar?", "¿Me cobras algo por cada pedido?", "¿Qué pasa si quiero cancelar?", "¿Me garantizas más ventas?"];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Promesa para quien hoy vende en apps. */}
        <section className="hero-glow">
          <div className={`${wrap} py-16 sm:py-28`}>
            <p className="text-mute">{o.hero.para}</p>
            <h1 className="mt-4 max-w-4xl text-5xl leading-[1.02] sm:text-7xl">Que tus clientes de siempre te pidan directo, sin comisión.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute sm:text-xl">
              Sigues en las apps para que te conozcan. A los que ya te piden seguido les das tu propio menú en línea, con tu marca y pago con tarjeta, para recoger, en mesa o a domicilio. No necesitas repartidores propios para empezar.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {[`${mx(base.mensualidad)} al mes, IVA incluido`, "Sin comisión mía por pedido", `${planes.pruebaGratisDias} días gratis`, "Sin entrada", "Cancela cuando quieras"].map((p) => (
                <li key={p} className="rounded-full border border-line px-3 py-1.5 text-sm text-ink/90"><span className="text-accent">✓</span> {p}</li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="/empezar?plan=entrega" className={btnPrimary}>Empezar gratis</a>
              <a href="#calculadora" className={btnGhost}>Calcular mi ahorro</a>
            </div>
            <a href={wa(msgWa)} className="mt-6 inline-flex items-center gap-2 text-accent underline-offset-4 hover:underline">¿Dudas? Escríbeme por WhatsApp →</a>
          </div>
          <DeviceShowcase priority className="mt-2 sm:mt-6" />
        </section>

        {/* 2. Cómo encaja con las apps, en tres pasos. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">No dejas las apps. Dejas de pagarles por tus clientes de siempre.</h2>
            <ol className="mt-12 grid gap-6 lg:grid-cols-3">
              {pasosApps.map(([t, d], n) => (
                <li key={t} className="rounded-3xl border border-line bg-bg p-7">
                  <span className="font-mono text-sm text-accent">{String(n + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-2xl">{t}</h3>
                  <p className="mt-2 text-mute">{d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-2xl text-mute">{o.problemas[0].d}</p>
          </div>
        </section>

        {/* 3. La cuenta con sus números, incluido el envío. */}
        <section id="calculadora" className={sec}>
          <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1fr_1fr]`}>
            <div>
              <h2 className="text-4xl sm:text-6xl">Haz la cuenta con tus números.</h2>
              <p className="mt-5 max-w-md text-lg text-mute">Pon cuántos pedidos te llegan por apps, cuánto te cobran y cuántos crees que podrían pedirte directo. La cuenta descuenta la tarifa de Mercado Pago, la mensualidad y, si tú pagas el envío, lo que te cuesta cada entrega.</p>
              <p className="mt-4 max-w-md text-mute">Si la cuenta no te sale, te lo va a decir. Prefiero eso a venderte algo que no te conviene.</p>
            </div>
            <div className="flex justify-center lg:justify-end"><SavingsCalc /></div>
          </div>
        </section>

        {/* 4. La duda número uno: quién entrega. */}
        <section id="entrega" className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">¿No tienes repartidores? Puedes empezar igual.</h2>
            <p className="mt-5 max-w-2xl text-lg text-mute">Tu link sirve de tres formas. Usa las que te queden hoy y suma domicilio cuando quieras.</p>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {entregas.map(([t, d]) => (
                <article key={t} className="rounded-3xl border border-line bg-bg p-7">
                  <h3 className="text-2xl text-accent">{t}</h3>
                  <p className="mt-3 text-mute">{d}</p>
                </article>
              ))}
            </div>
            <p className="mt-8 max-w-2xl text-mute">El sistema no incluye repartidores; las apps sí. Por eso te recomiendo seguir en ellas para los pedidos a domicilio que no puedas entregar.</p>
          </div>
        </section>

        {/* 5. Prueba: mi propio restaurante. */}
        <section id="caso" className={sec}>
          <div className={wrap}>
            <p className="mb-5 text-lg text-mute">Caso real: mi propio restaurante</p>
            <h2 className="max-w-4xl text-4xl leading-[1.04] sm:text-6xl">Vaquero Wings dejó de depender de las apps.</h2>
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
            </div>
            <figure className="mt-12 max-w-3xl">
              <blockquote className="text-2xl leading-snug tracking-tight sm:text-3xl">“{v.cita.texto}”</blockquote>
              <figcaption className="mt-4 text-mute">{v.cita.autor}</figcaption>
            </figure>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/casos/vaqueros" className={btnPrimary}>Ver el caso completo</Link>
              <a href={site.demoUrl} target="_blank" rel="noreferrer" className={btnGhost}>Ver el menú de Vaquero Wings</a>
            </div>
          </div>
        </section>

        {/* 6. Precio y opciones. */}
        <div className="border-t border-line">
          <Planes />
        </div>

        {/* 7. Para quien aún no tiene logo. */}
        <PaqueteMarca galeria="#marca" />

        {/* 8. Preguntas que más frenan. */}
        <section className={`border-y border-line bg-surface ${sec}`}>
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Lo que más me preguntan</h2>
            <div className="mt-10"><Faq items={preguntasInicio.map((q) => o.faq.find((x) => x.q === q)).filter((x) => x !== undefined)} /></div>
            <Link href="/pedidos#preguntas" className="mt-6 inline-block text-accent underline-offset-4 hover:underline">Ver todas las preguntas →</Link>
          </div>
        </section>

        {/* 9. Quién está detrás. */}
        <section id="yo" className={sec}>
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.3fr]`}>
            <Image src="/axel-camisa.jpg" alt="Axel Robles" width={1000} height={1250} className="aspect-[4/5] w-full max-w-sm rounded-3xl object-cover object-top" />
            <div>
              <h2 className="text-4xl sm:text-6xl">Trabajas conmigo, no con una agencia.</h2>
              <p className="mt-5 max-w-xl text-mute">Soy Axel Robles. Tengo mi propio restaurante, Vaquero Wings, vengo del branding para negocios de comida, y diseño y programo Pedidos Directos pensando en la operación: cada comisión, cada pedido perdido y cada error de dirección cuentan. Yo monto tu tienda con lo que me mandas, sin llamadas ni juntas.</p>
              <ol className="mt-8 space-y-5">
                {o.pasos.map(([t, d], n) => (
                  <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                    <span className="font-mono text-sm text-accent">{String(n + 1).padStart(2, "0")}</span>
                    <p><strong className="font-normal text-ink">{t}.</strong> <span className="text-mute">{d}</span></p>
                  </li>
                ))}
              </ol>
              <a href="/empezar?plan=entrega" className={`${btnPrimary} mt-8`}>Empezar gratis</a>
            </div>
          </div>
        </section>

        <section id="marca" className="border-y border-line bg-surface py-20 sm:py-32">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Marcas que se antojan.</h2>
            <p className="mt-4 max-w-xl text-mute">Identidades que diseñé para heladerías, cafeterías y restaurantes. Con {planes.planes.find((p) => p.id === "conmarca")?.nombre ?? "Hecho para ti con marca"}, diseño la tuya con el mismo cuidado y la llevo a tu menú de pedidos, tus QR y tus redes. Toca cada proyecto para verlo completo.</p>
            <a href="/empezar?plan=conmarca" className={`${btnGhost} mt-6`}>Quiero mi marca</a>
            <BrandGallery brands={brand} />
          </div>
        </section>

        <section id="contacto" className={sec}>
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
      <div aria-hidden="true" className="h-20 sm:hidden" />
      <BarraMovil mensaje={msgWa} />
    </>
  );
}
