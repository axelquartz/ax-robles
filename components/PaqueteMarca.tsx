import Image from "next/image";
import data from "@/data/planes.json";
import brand from "@/data/brand.json";
import { wa, btnPrimary, btnGhost } from "@/components/Chrome";
import type { Brand } from "@/components/BrandGallery";

const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;

const base = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
const hecho = data.planes.find((p) => p.id === "hechoparati");
const conMarca = data.planes.find((p) => p.id === "conmarca");
const f = data.fundadores;

/**
 * Paquete protagonista: Hecho para ti con marca. Todo sale de data/planes.json (precio, plazos y entregables).
 * Muestra marcas reales que Axel diseñó (data/brand.json) como prueba; sin contadores ni escasez inventada.
 * `galeria` es la liga a la galería completa de marcas.
 */
export default function PaqueteMarca({ galeria = "/#marca" }: { galeria?: string }) {
  if (!conMarca) return null;
  // Entregables propios del paquete (sin la primera línea, "Todo lo de Hecho para ti", ni la última, "nada físico"),
  // más lo que trae Hecho para ti, para que se vea completo.
  const propios = conMarca.incluye.slice(1, -1);
  // De Hecho para ti se omite "Diseño a mano con tu marca" porque aquí se dice con la marca nueva.
  const deHecho = ["Tu menú de pedidos diseñado a mano con tu marca nueva", ...(hecho ? hecho.incluye.slice(2) : [])];
  const notaFisico = conMarca.incluye[conMarca.incluye.length - 1];
  const muestras = (brand as Brand[]).slice(0, 3);

  return (
    <section id="con-marca" className="mx-auto max-w-6xl px-5 py-24 sm:py-36">
      <div className="overflow-hidden rounded-[2rem] border border-accent/60 bg-surface shadow-[0_40px_120px_-40px_rgba(240,184,107,.35)]">
        <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:p-14">
          <div>
            <p className="inline-flex rounded-full border border-accent/60 px-3 py-1 text-sm text-accent">¿Aún no tienes logo? · {conMarca.nombre}</p>
            <h2 className="mt-6 text-4xl leading-[1.04] sm:text-6xl">Te diseño la marca y te entrego el menú de pedidos listo para vender.</h2>
            <p className="mt-5 max-w-xl text-lg text-mute">
              Diseño tu logo y tus colores, monto con ellos tu menú de pedidos y te entrego tus códigos QR y piezas para redes, todo con la misma imagen. Tú me mandas tu menú y tus datos; sin juntas ni visitas.
            </p>

            <ul className="mt-8 grid gap-2 text-[15px]">
              {[...propios, ...deHecho].map((x) => (
                <li key={x} className="flex gap-2"><span className="text-accent">+</span>{x}</li>
              ))}
              <li className="flex gap-2"><span className="text-accent">+</span>Todo lo de {base.nombre}: cobro con tarjeta, panel de cocina, app de repartidor y más</li>
            </ul>
            <p className="mt-4 text-sm text-mute">{notaFisico}.</p>
          </div>

          <div className="flex flex-col">
            <div className="rounded-3xl border border-line bg-bg p-6 sm:p-7">
              <div className="text-sm text-mute">Pago único</div>
              <div className="mt-1 text-5xl font-display font-light tracking-tight text-accent tabular-nums sm:text-6xl">{mx(conMarca.entrada)}</div>
              <div className="mt-1 text-sm text-mute">IVA incluido. Lo que ves es lo que pagas.</div>
              <p className="mt-4 text-[15px]">
                Después, la mensualidad de {base.nombre}: {mx(base.mensualidad)} al mes desde el día {data.pruebaGratisDias + 1}
                {f.lugares > 0 ? `, o ${mx(f.mensualidad)} si entras como fundador` : ""}. Sin comisión mía por pedido y sin plazo forzoso.
              </p>
              <p className="mt-3 text-sm text-mute">{conMarca.tiempo}, desde que me mandas tu menú y tus datos.</p>
              <a href={`/empezar?plan=${conMarca.id}`} className={`${btnPrimary} mt-6 w-full justify-center`}>Empezar con mi marca</a>
              <a href={wa(`Hola, me interesa ${conMarca.nombre}. ¿Me cuentas cómo funciona?`)} className={`${btnGhost} mt-3 w-full justify-center`}>Preguntar por WhatsApp</a>
            </div>

            <div className="mt-6">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-mute">Marcas que he diseñado</span>
                <a href={galeria} className="text-accent underline-offset-4 hover:underline">Ver todas →</a>
              </div>
              <ul className="mt-3 grid grid-cols-3 gap-3">
                {muestras.map((b) => (
                  <li key={b.slug}>
                    <a href={galeria} className="block overflow-hidden rounded-2xl border border-line" aria-label={`Ver la marca ${b.nombre}`}>
                      <Image src={`/marcas/${b.slug}/${b.portada ?? 1}.jpg`} alt={`${b.nombre}, ${b.giro}`} width={1080} height={1080} sizes="(min-width:1024px) 140px, 30vw" className="aspect-square w-full object-cover" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {hecho && (
          <p className="border-t border-line px-7 py-5 text-sm text-mute sm:px-10 lg:px-14">
            ¿Ya tienes logo y te gusta? Con {hecho.nombre} ({mx(hecho.entrada)}, una vez) diseño tu menú con tu marca actual, o puedes{" "}
            <a href={`/empezar?plan=${base.id}`} className="text-ink underline underline-offset-4">empezar gratis</a> solo con {base.nombre}.
          </p>
        )}
      </div>
    </section>
  );
}
