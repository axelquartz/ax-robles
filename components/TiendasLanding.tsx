import Link from "next/link";
import Image from "next/image";
import site from "@/data/site.json";
import t from "@/data/tiendas.json";
import planes from "@/data/planes.json";
import PorConfirmar from "@/components/PorConfirmar";
import { Header, Footer, wa, btnPrimary, btnGhost } from "@/components/Chrome";

const wrap = "mx-auto max-w-6xl px-5";
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;
const lista = t.precios.planes[0];
const base = planes.planes[0];
const msgWa = "Hola, vi Tiendas en línea en tu sitio y quiero saber si me sirve.";

/** Una respuesta de las preguntas frecuentes; donde algo todavía no está confirmado, {{PC}} se convierte en la marca "Por confirmar" a la vista. */
function Pregunta({ q, r }: { q: string; r: string }) {
  const partes = r.split("{{PC}}");
  return (
    <details className="group py-5">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg text-ink marker:hidden [&::-webkit-details-marker]:hidden">
        {q}
        <span aria-hidden="true" className="mt-1 shrink-0 text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
      </summary>
      <p className="mt-3 max-w-3xl text-mute">{partes.map((x, i) => <span key={i}>{x}{i < partes.length - 1 && <PorConfirmar className="mx-1 align-middle" />}</span>)}</p>
    </details>
  );
}

/** Tiendas en línea para negocios de productos. Va aparte de los menús de pedidos para restaurantes: su propia página, su propia alta y sus propias preguntas. */
export default function TiendasLanding() {
  const p = t.precios;
  return (
    <>
      <Header soloTiendas />
      {/* Para que nadie se equivoque de servicio */}
      <div className="border-b border-line bg-surface/60">
        <div className={`${wrap} py-2.5 text-sm text-mute`}>¿Tienes un restaurante y quieres recibir pedidos de comida? <Link href="/pedidos" className="text-accent underline underline-offset-4">Mira Menús de pedidos →</Link></div>
      </div>
      <main>
        {/* 1. Qué es */}
        <section className="hero-glow">
          <div className={`${wrap} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.25fr_1fr]`}>
            <div className="entrada">
              <p className="text-lg text-mute">Tiendas en línea · para negocios que venden productos</p>
              <h1 className="mt-4 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Tu tienda en línea,<br /><span className="text-accent">con tu marca.</span></h1>
              <p className="mt-5 max-w-xl text-lg text-mute sm:text-xl">Si vendes joyería, accesorios, ropa o artesanías, te armo una tienda con fotos grandes, variantes, existencias, carrito y envío. Tú me mandas tus productos; yo hago el resto.</p>
              <ul className="mt-7 flex flex-wrap gap-2 text-[15px]">
                <li className="rounded-full border border-line px-4 py-2">Con tu marca</li>
                <li className="rounded-full border border-line px-4 py-2">Lista en {lista.plazoDias} o {t.precios.planes[1].plazoDias} días hábiles</li>
                <li className="rounded-full border border-line px-4 py-2">Desde <span className="tabular-nums">{mx(lista.arranque)}</span> + <span className="tabular-nums">{mx(lista.mensualidad)}</span>/mes</li>
                <li className="rounded-full border border-line px-4 py-2">Todo con IVA incluido</li>
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/tiendas/empezar" className={`${btnPrimary} px-8 py-4 text-lg`}>Quiero mi tienda</Link>
                <a href={site.tiendaMuestra} target="_blank" rel="noopener" className={`${btnGhost} px-6 py-4`}>Ver la tienda de muestra</a>
              </div>
              <p className="mt-4 text-sm text-mute">Enviar el formulario no cobra nada: solo me avisa para escribirte.</p>
            </div>
            <a href={site.tiendaMuestra} target="_blank" rel="noopener" className="group block" aria-label="Abrir Ax Joyas, la tienda de muestra">
              <Image src="/ejemplos/ax-joyas-escritorio.webp" alt="Ax Joyas, una tienda de muestra: portada con una modelo y collares de perlas" width={1400} height={875} priority className="w-full rounded-3xl border border-line transition duration-500 group-hover:border-mute" />
              <p className="mt-3 text-sm text-mute">Ax Joyas · tienda de muestra con marca inventada</p>
            </a>
          </div>
        </section>

        {/* 2. Dos servicios, dos páginas */}
        <section className="border-y border-line bg-surface py-14 sm:py-20">
          <div className={wrap}>
            <h2 className="max-w-3xl text-3xl leading-tight sm:text-5xl">Dos servicios, cada uno con su página.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-line p-7">
                <p className="text-sm text-mute">Para restaurantes</p>
                <h3 className="mt-2 text-2xl">Menús de pedidos</h3>
                <p className="mt-3 text-mute">Tus clientes arman un pedido de comida y tu cocina lo recibe al momento. Pago con tarjeta, para recoger, a domicilio o en mesa con QR.</p>
                <p className="mt-4 text-[15px]"><span className="tabular-nums">{mx(base.mensualidad)}</span> al mes, con IVA incluido.</p>
                <Link href="/pedidos" className={`${btnGhost} mt-6`}>Ver menús de pedidos</Link>
              </div>
              <div className="rounded-3xl border border-accent/40 bg-accent/5 p-7">
                <p className="text-sm text-accent">Estás aquí · para negocios de productos</p>
                <h3 className="mt-2 text-2xl">Tiendas en línea</h3>
                <p className="mt-3 text-mute">Un catálogo con fotos, variantes, existencias, carrito y envío por paquetería, con tu marca.</p>
                <p className="mt-4 text-[15px]">Desde <span className="tabular-nums">{mx(lista.arranque)}</span> una vez y <span className="tabular-nums">{mx(lista.mensualidad)}</span> al mes, con IVA incluido.</p>
                <Link href="/tiendas/empezar" className={`${btnPrimary} mt-6`}>Quiero mi tienda</Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Cómo funciona */}
        <section className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="text-4xl sm:text-6xl">Así de fácil.</h2>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {t.pasos.map((x, i) => (
                <li key={x.t} className="rounded-3xl border border-line p-7">
                  <span className="text-4xl font-display font-light text-accent tabular-nums">{i + 1}</span>
                  <h3 className="mt-4 text-2xl">{x.t}</h3>
                  <p className="mt-3 text-mute">{x.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Lo que trae */}
        <section className="border-t border-line py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl leading-tight sm:text-6xl">Lo que trae una tienda como esta.</h2>
            <p className="mt-4 max-w-2xl text-lg text-mute">Esto es lo que ves funcionando en la tienda de muestra.</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {t.incluye.map((x) => (
                <div key={x.t} className="rounded-3xl border border-line p-6">
                  <h3 className="text-xl">{x.t}</h3>
                  <p className="mt-2 text-[15px] text-mute">{x.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Envíos, impuestos y datos de producto: claro y sin letra chica */}
        <section className="border-t border-line py-16 sm:py-24">
          <div className={`${wrap} grid gap-12 lg:grid-cols-2`}>
            <div>
              <h2 className="text-3xl leading-tight sm:text-5xl">{t.envios.titulo}</h2>
              <ul className="mt-8 space-y-5">
                {t.envios.puntos.map((x) => <li key={x.t} className="rounded-3xl border border-line p-6"><h3 className="text-xl">{x.t}</h3><p className="mt-2 text-[15px] text-mute">{x.d}</p></li>)}
              </ul>
              <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-[15px] text-mute"><span className="mr-2 rounded-full border border-line px-3 py-1 text-sm text-ink">A futuro</span>{t.envios.futuro}</p>
              <p className="mt-4 text-sm text-mute">{t.envios.muestra}</p>
            </div>
            <div>
              <h2 className="text-3xl leading-tight sm:text-5xl">{t.impuestos.titulo}</h2>
              <ul className="mt-8 space-y-5">
                {t.impuestos.puntos.map((x) => <li key={x.t} className="rounded-3xl border border-line p-6"><h3 className="text-xl">{x.t}</h3><p className="mt-2 text-[15px] text-mute">{x.d}</p></li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-3xl leading-tight sm:text-5xl">{t.dominio.titulo}</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.dominio.puntos.map((x) => <li key={x.t} className="rounded-3xl border border-line p-6"><h3 className="text-xl">{x.t}</h3><p className="mt-2 text-[15px] text-mute">{x.d}</p></li>)}
            </ul>
          </div>
        </section>

        {/* 6. El ejemplo: Ax Joyas, con su aviso */}
        <section className="border-y border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1fr_1fr]`}>
            <div>
              <p className="text-sm text-accent">Tienda de muestra</p>
              <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">Mira una funcionando: {t.ejemplo.nombre}.</h2>
              <p role="note" className="mt-5 rounded-2xl border border-accent/40 bg-accent/5 p-5 text-[15px] text-ink">{t.ejemplo.aviso}</p>
              <p className="mt-5 text-mute">Abre la tienda en tu celular, elige una variante, agrega al carrito y mira cómo se cobra el envío, como lo haría un cliente tuyo.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={t.ejemplo.url} target="_blank" rel="noopener" className={`${btnPrimary} px-7 py-4`}>Abrir Ax Joyas</a>
                <Link href="/tiendas/empezar" className={`${btnGhost} px-6 py-4`}>Quiero una así</Link>
              </div>
              <p className="mt-3 text-sm text-mute">{t.ejemplo.url.replace("https://", "")}</p>
            </div>
            <Image src="/ejemplos/ax-joyas-movil.webp" alt="Ax Joyas en un celular: ficha de un collar con piedra rodada y sus fotos" width={640} height={1385} className="mx-auto max-h-[34rem] w-auto rounded-3xl border border-line" />
          </div>
        </section>

        {/* 7. Precios */}
        <section id="precios" className="py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="text-4xl sm:text-6xl">Precios</h2>
            <p className="mt-4 max-w-2xl text-lg text-mute">{p.iva} {p.plazoNota}</p>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {p.planes.map((x) => (
                <div key={x.id} className="flex flex-col rounded-3xl border border-line p-7">
                  <h3 className="text-2xl">{x.nombre}</h3>
                  <p className="mt-1 text-mute">{x.para}</p>
                  <p className="mt-6 text-5xl font-display font-light tabular-nums">{mx(x.arranque)}<span className="ml-2 text-base font-sans text-mute">una vez</span></p>
                  <p className="mt-1 text-2xl font-display font-light tabular-nums">+ {mx(x.mensualidad)}<span className="ml-2 text-base font-sans text-mute">al mes</span></p>
                  <p className="mt-4 inline-flex w-fit rounded-full border border-line px-4 py-1.5 text-[15px]">Lista en {x.plazoDias} días hábiles</p>
                  <ul className="mt-6 space-y-2 text-[15px]">
                    {x.incluye.map((i) => <li key={i.t} className="flex gap-3"><span aria-hidden="true" className="text-accent">✓</span><span>{i.t}{null}</span></li>)}
                  </ul>
                  <Link href={`/tiendas/empezar?plan=${x.id}`} className={`${x.id === "lista" ? btnPrimary : btnGhost} mt-8 self-start`}>Quiero {x.nombre}</Link>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-3xl border border-accent/40 bg-accent/5 p-6">
              <p className="text-lg text-ink">{p.fundadores}</p>
              <p className="mt-1 text-[15px] text-mute">Arranque de fundador: <span className="tabular-nums">{mx(p.planes[0].fundador)}</span> en {p.planes[0].nombre} y <span className="tabular-nums">{mx(p.planes[1].fundador)}</span> en {p.planes[1].nombre}. La mensualidad es la misma.</p>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <p className="rounded-3xl border border-line p-6 text-[15px] text-mute">{p.mercadoPago}</p>
              <p className="rounded-3xl border border-line p-6 text-[15px] text-mute">{p.cambios}</p>
            </div>
          </div>
        </section>

        {/* 8. Preguntas frecuentes, propias de las tiendas */}
        <section id="preguntas" className="border-t border-line py-16 sm:py-24">
          <div className={wrap}>
            <h2 className="max-w-3xl text-4xl sm:text-6xl">Preguntas frecuentes</h2>
            <p className="mt-3 text-mute">De tiendas en línea. Las de menús de pedidos están en <Link href="/pedidos#preguntas" className="text-ink underline underline-offset-4">su página</Link>.</p>
            <div className="mt-10 divide-y divide-line border-y border-line">
              {t.faq.map((x) => <Pregunta key={x.q} {...x} />)}
            </div>
          </div>
        </section>

        {/* 9. Siguiente paso */}
        <section className="border-t border-line bg-surface py-16 sm:py-24">
          <div className={`${wrap} max-w-3xl text-center`}>
            <h2 className="text-4xl sm:text-5xl">¿Hablamos de tu tienda?</h2>
            <p className="mt-4 text-lg text-mute">Cuéntame qué vendes y te escribo por WhatsApp.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/tiendas/empezar" className={`${btnPrimary} px-8 py-4 text-lg`}>Quiero mi tienda</Link>
              <a href={wa(msgWa)} className={`${btnGhost} px-6 py-4`}>Escribirme por WhatsApp</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
