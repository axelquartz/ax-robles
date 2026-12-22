"use client";
import { useEffect, useMemo, useState } from "react";
import data from "@/data/planes.json";
import pagos from "@/data/pagos.json";
import site from "@/data/site.json";
import { btnPrimary, btnGhost } from "@/components/Chrome";
import MarcaPreview from "@/components/MarcaPreview";
import { colorDeLogo, hexValido } from "@/lib/marca";

/**
 * Alta en línea: el restaurante elige plan, llena sus datos, su horario y sube su menú en CSV.
 * Se envía como formulario de Netlify ("alta") y el script `npm run alta` del sistema de pedidos
 * convierte ese envío en la tienda. El pago queda apagado hasta que existan las ligas de Mercado Pago
 * (variables NEXT_PUBLIC_PAGO_ACTIVO y NEXT_PUBLIC_MP_*), así que este formulario no cobra nada.
 */

type Paso = 0 | 1 | 2 | 3 | 4;
type Estado = "libre" | "enviando" | "enviado" | "error";

const PASOS = ["Plan", "Tu negocio", "Horario", "Menú", "Confirmar"];
const mx = (n: number) => `$${n.toLocaleString("es-MX")}`;

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " y ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30).replace(/-+$/g, "");
const RESERVADOS = ["www", "admin", "api", "app", "demo", "mail", "soporte", "ayuda", "axrobles", "panel", "pedidos", "empezar", "pago", "login", "ops", "test", "dev"];
const whatsappOk = (s: string) => {
  let d = s.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("521")) d = "52" + d.slice(3);
  if (d.length === 12 && d.startsWith("52")) d = d.slice(2);
  return d.length === 10;
};
const correoOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Revisión rápida del CSV en el navegador; la validación completa la hace el script de alta. */
function revisarMenu(csv: string): { productos: number; problema: string | null } {
  const lineas = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lineas.length < 2) return { productos: 0, problema: "Pega tu menú con la fila de encabezados y al menos un producto." };
  const enc = lineas[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const falta = ["categoria", "producto", "precio"].filter((c) => !enc.includes(c));
  if (falta.length) return { productos: 0, problema: `Falta la columna ${falta.join(", ")} en la primera fila.` };
  return { productos: lineas.length - 1, problema: null };
}

// Ligas de pago (Mercado Pago), una por producto. Se leen al compilar; sin ellas no se muestra ningún botón de pago.
// Las ligas viven en data/pagos.json; las variables de Netlify, si existen, tienen prioridad.
const PAGO_ACTIVO = process.env.NEXT_PUBLIC_PAGO_ACTIVO ? process.env.NEXT_PUBLIC_PAGO_ACTIVO === "1" : pagos.activo;
const MP = {
  mensual: process.env.NEXT_PUBLIC_MP_MENSUAL || pagos.ligas.mensual,
  fundador: process.env.NEXT_PUBLIC_MP_MENSUAL_FUNDADOR || pagos.ligas.fundador,
  dominio: process.env.NEXT_PUBLIC_MP_DOMINIO || pagos.ligas.dominio,
  hechoparati: process.env.NEXT_PUBLIC_MP_HECHOPARATI || pagos.ligas.hechoparati,
};
// Liga del pago único de cada plan con entrada. Un plan sin liga (como "conmarca" por ahora) no muestra botón de pago: Axel escribe al cliente.
const ligaEntrada = (id: string): string | undefined => (id === "hechoparati" ? MP.hechoparati : undefined);

const vacio = {
  plan: "entrega", dominio: "subdominio", negocio: "", subdominio: "", giro: "", direccion: "", whatsapp: "", telefono: "",
  correo: "", razonSocial: "", instagram: "", horario: "", menuCsv: "", color: "#C49B6C", fundador: false, aceptaWhatsapp: false, aceptaTerminos: false, "bot-field": "",
};

export default function AltaForm() {
  const [f, setF] = useState(vacio);
  const [paso, setPaso] = useState<Paso>(0);
  const [subTocado, setSubTocado] = useState(false);
  const [estado, setEstado] = useState<Estado>("libre");
  const [aviso, setAviso] = useState<string | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoVista, setLogoVista] = useState<string | null>(null);
  const [colorTocado, setColorTocado] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("plan");
    if (p && data.planes.some((x) => x.id === p)) setF((v) => ({ ...v, plan: p }));
  }, []);

  const plan = data.planes.find((p) => p.id === f.plan) ?? data.planes[0];
  const sub = subTocado ? slugify(f.subdominio) : slugify(f.negocio);
  // Pagos únicos: Hecho para ti o Hecho para ti con marca (si se eligió) y dominio propio (si se eligió). El plan base no tiene entrada.
  const hayFundadores = data.fundadores.lugares > 0;
  const esFundador = hayFundadores && f.fundador;
  const mensualidad = esFundador ? data.fundadores.mensualidad : plan.mensualidad;
  const entrada = plan.entrada + (f.dominio === "propio" ? data.dominioPropio : 0);
  const menu = useMemo(() => revisarMenu(f.menuCsv), [f.menuCsv]);
  const field = "mt-1 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-mute";
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const t = e.target as HTMLInputElement;
    setF({ ...f, [k]: t.type === "checkbox" ? t.checked : t.value });
  };

  function problemaDelPaso(p: Paso): string | null {
    if (p === 1) {
      if (!f.negocio.trim()) return "Escribe el nombre de tu negocio.";
      if (sub.length < 3) return "El subdominio necesita al menos 3 letras o números.";
      if (RESERVADOS.includes(sub)) return `"${sub}" está reservado; elige otro.`;
      if (!f.direccion.trim()) return "Escribe la dirección de tu local.";
      if (!whatsappOk(f.whatsapp)) return "Tu WhatsApp debe tener 10 dígitos.";
      if (!correoOk(f.correo)) return "Revisa tu correo.";
    }
    if (p === 2 && !/\d/.test(f.horario) && !/24\s*h/i.test(f.horario)) return "Escribe tus días y horas, por ejemplo: Mar-Dom 13:00-22:00; Lun cerrado.";
    if (p === 3) return menu.problema;
    if (p === 4 && !f.aceptaTerminos) return "Para continuar, marca que leíste los términos del plan.";
    return null;
  }

  function avanzar() {
    const p = problemaDelPaso(paso);
    setAviso(p);
    if (!p && paso < 4) setPaso((paso + 1) as Paso);
  }

  async function leerArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (archivo.size > 200_000) { setAviso("El archivo pesa más de 200 KB; quita las fotos y deja solo el texto del menú."); return; }
    setF({ ...f, menuCsv: await archivo.text() });
    setAviso(null);
  }

  async function leerLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(archivo.type)) { setAviso("Sube tu logo en PNG, JPG, WebP o SVG."); return; }
    if (archivo.size > 2_000_000) { setAviso("El logo pesa más de 2 MB; súbelo más ligero."); return; }
    setAviso(null);
    setLogo(archivo);
    setLogoVista((anterior) => { if (anterior) URL.revokeObjectURL(anterior); return URL.createObjectURL(archivo); });
    if (!colorTocado) {
      const c = await colorDeLogo(archivo);
      if (c) setF((v) => ({ ...v, color: c }));
    }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (paso < 4) { avanzar(); return; }
    const p = problemaDelPaso(4) ?? problemaDelPaso(3) ?? problemaDelPaso(1);
    if (p) { setAviso(p); return; }
    setEstado("enviando");
    try {
      const cuerpo = { "form-name": "alta", ...f, subdominio: sub, fundador: esFundador ? "si" : "no", aceptaWhatsapp: f.aceptaWhatsapp ? "si" : "no", aceptaTerminos: f.aceptaTerminos ? "si" : "no" };
      // Con logo va como multipart para que Netlify guarde el archivo; sin logo, como siempre.
      let r: Response;
      if (logo) {
        const datos = new FormData();
        for (const [k, v] of Object.entries(cuerpo)) datos.append(k, String(v));
        datos.append("logo", logo);
        r = await fetch("/__forms.html", { method: "POST", body: datos });
      } else {
        r = await fetch("/__forms.html", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(cuerpo as Record<string, string>).toString(),
        });
      }
      setEstado(r.ok ? "enviado" : "error");
    } catch {
      setEstado("error");
    }
  }

  if (estado === "enviado") {
    const ligaMensual = esFundador ? MP.fundador : MP.mensual;
    const faltaLiga = (plan.entrada > 0 && !ligaEntrada(plan.id)) || (f.dominio === "propio" && !MP.dominio);
    const pagar = PAGO_ACTIVO && ligaMensual && !faltaLiga;
    return (
      <div className="rounded-3xl border border-line bg-surface p-8" role="status">
        <h2 className="text-3xl">Recibí tu alta{f.negocio ? `, ${f.negocio}` : ""}.</h2>
        <p className="mt-4 text-mute">Tu tienda queda en <b className="font-normal text-ink">{f.dominio === "propio" ? "tu dominio propio" : `${sub}.axrobles.com`}</b> con el plan {plan.nombre}.</p>
        {pagar ? (
          <div className="mt-6 space-y-3">
            {plan.entrada > 0 && ligaEntrada(plan.id) && <a href={ligaEntrada(plan.id)} className={`${btnPrimary} w-full justify-center sm:w-auto`}>Pagar {plan.nombre}: {mx(plan.entrada)}</a>}
            {f.dominio === "propio" && MP.dominio && <a href={MP.dominio} className={`${btnPrimary} w-full justify-center sm:w-auto`}>Pagar dominio propio: {mx(data.dominioPropio)}</a>}
            <a href={ligaMensual} className={`${entrada > 0 ? btnGhost : btnPrimary} w-full justify-center sm:w-auto`}>Activar mensualidad ({data.pruebaGratisDias} días gratis)</a>
            <p className="text-sm text-mute">El pago se hace en Mercado Pago. La mensualidad empieza a cobrarse el día {data.pruebaGratisDias + 1}.</p>
          </div>
        ) : (
          <p className="mt-6 text-mute">Reviso tu menú y te escribo a {f.correo} con el siguiente paso para activar tu tienda.</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-8">
      <p className="hidden" aria-hidden="true"><label>No llenar: <input name="bot-field" tabIndex={-1} autoComplete="off" value={f["bot-field"]} onChange={set("bot-field")} /></label></p>
      <ol className="flex flex-wrap gap-2 text-sm" aria-label="Pasos">
        {PASOS.map((n, i) => (
          <li key={n} className={`rounded-full border px-3 py-1 ${i === paso ? "border-accent/60 text-accent" : i < paso ? "border-line text-ink" : "border-line text-mute"}`} aria-current={i === paso ? "step" : undefined}>{i + 1}. {n}</li>
        ))}
      </ol>

      {paso === 0 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">¿Qué plan quieres?</legend>
          <p className="text-sm text-mute">Todos los precios ya incluyen IVA.</p>
          {data.planes.map((p) => (
            <label key={p.id} className={`block cursor-pointer rounded-3xl border p-5 ${f.plan === p.id ? "border-accent/60 bg-surface" : "border-line"}`}>
              <input type="radio" name="plan" value={p.id} checked={f.plan === p.id} onChange={() => setF({ ...f, plan: p.id })} className="mr-3" />
              {p.id === "conmarca" && <span className="mb-2 mr-2 inline-flex rounded-full border border-accent/60 px-2.5 py-0.5 text-xs text-accent">Recomendado</span>}<span className="text-xl">{p.id !== data.planes[0].id ? `${data.planes[0].nombre} + ${p.nombre}` : p.nombre}</span> <span className="text-mute">· {mx(p.mensualidad)} al mes{p.entrada ? ` + ${mx(p.entrada)} una vez` : ", sin entrada"}</span>
              <span className="mt-1 block text-sm text-mute">{p.para}</span>
            </label>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={`block cursor-pointer rounded-2xl border p-4 text-sm ${f.dominio === "subdominio" ? "border-accent/60" : "border-line"}`}>
              <input type="radio" name="dominio" value="subdominio" checked={f.dominio === "subdominio"} onChange={set("dominio")} className="mr-2" />
              Subdominio, sin costo <span className="block text-mute">tunegocio.axrobles.com</span>
            </label>
            <label className={`block cursor-pointer rounded-2xl border p-4 text-sm ${f.dominio === "propio" ? "border-accent/60" : "border-line"}`}>
              <input type="radio" name="dominio" value="propio" checked={f.dominio === "propio"} onChange={set("dominio")} className="mr-2" />
              Dominio propio <span className="block text-mute">{mx(data.dominioPropio)}, una vez</span>
            </label>
          </div>
          {hayFundadores && (
            <label className={`flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm ${f.fundador ? "border-accent/60" : "border-line"}`}>
              <input type="checkbox" checked={f.fundador} onChange={set("fundador")} className="mt-1" />
              <span>Quiero el precio de fundador: {mx(data.fundadores.mensualidad)} al mes por {data.fundadores.meses} meses, {data.fundadores.condicion}. <span className="text-mute">Quedan {data.fundadores.lugares} de {data.fundadores.cupo}.</span></span>
            </label>
          )}
        </fieldset>
      )}

      {paso === 1 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">Tu negocio</legend>
          <label className="block text-sm">Nombre del negocio
            <input required className={field} value={f.negocio} onChange={set("negocio")} autoComplete="organization" />
          </label>
          <label className="block text-sm">Dirección de tu tienda en línea
            <div className="mt-1 flex items-center gap-2">
              <input className={`${field} mt-0`} value={subTocado ? f.subdominio : sub} onChange={(e) => { setSubTocado(true); setF({ ...f, subdominio: e.target.value }); }} aria-describedby="sub-ayuda" />
              <span className="shrink-0 text-mute">.axrobles.com</span>
            </div>
            <span id="sub-ayuda" className="mt-1 block text-mute">Quedará así: {sub || "tunegocio"}.axrobles.com{f.dominio === "propio" ? " (mientras conectamos tu dominio)" : ""}</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">Tipo de comida
              <input className={field} value={f.giro} onChange={set("giro")} placeholder="Ej. Hamburguesas" />
            </label>
            <label className="block text-sm">Instagram (opcional)
              <input className={field} value={f.instagram} onChange={set("instagram")} placeholder="https://instagram.com/tunegocio" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <div className="space-y-4">
              <label className="block text-sm">Tu logo (opcional)
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => void leerLogo(e)} className={`${field} file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-bg`} />
                <span className="mt-1 block text-mute">{f.plan === "conmarca" ? "Con Hecho para ti con marca, yo diseño tu logo y tus colores. Si tienes uno actual, súbelo como referencia." : "Tomo de tu logo el color de tu tienda. Puedes cambiarlo abajo."}</span>
              </label>
              <label className="block text-sm">Color de tu marca
                <span className="mt-1 flex items-center gap-3">
                  <input type="color" value={hexValido(f.color) ?? "#C49B6C"} onChange={(e) => { setColorTocado(true); setF({ ...f, color: e.target.value.toUpperCase() }); }} className="h-12 w-16 cursor-pointer rounded-xl border border-line bg-surface" aria-label="Elegir color" />
                  <span className="font-mono text-mute">{hexValido(f.color) ?? "#C49B6C"}</span>
                </span>
              </label>
            </div>
            <div>
              <span className="mb-1 block text-sm">Así se verá tu tienda</span>
              <MarcaPreview nombre={f.negocio} logo={logoVista} color={f.color} />
            </div>
          </div>
          <label className="block text-sm">Dirección del local
            <input required className={field} value={f.direccion} onChange={set("direccion")} autoComplete="street-address" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">WhatsApp del negocio
              <input required className={field} value={f.whatsapp} onChange={set("whatsapp")} inputMode="tel" autoComplete="tel" placeholder="10 dígitos" />
            </label>
            <label className="block text-sm">Correo
              <input required type="email" className={field} value={f.correo} onChange={set("correo")} autoComplete="email" />
            </label>
          </div>
          <label className="block text-sm">Razón social para tu aviso de privacidad (opcional)
            <input className={field} value={f.razonSocial} onChange={set("razonSocial")} />
          </label>
        </fieldset>
      )}

      {paso === 2 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">¿Cuándo recibes pedidos?</legend>
          <label className="block text-sm">Horario
            <textarea rows={3} className={field} value={f.horario} onChange={set("horario")} placeholder="Mar-Vie 13:00-22:00; Sáb y Dom 12:00-23:00; Lun cerrado" />
          </label>
          <p className="text-sm text-mute">Separa cada tramo con punto y coma. Los días que no escribas quedan cerrados. Lo puedes cambiar después desde tu panel.</p>
        </fieldset>
      )}

      {paso === 3 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">Tu menú</legend>
          <p className="text-mute">Descarga la <a className="underline" href="/plantilla-menu.csv" download>plantilla</a>, ábrela en Excel o Google Sheets, llénala y súbela aquí, o pega el contenido.</p>
          <ul className="space-y-1 text-sm text-mute">
            <li><b className="font-normal text-ink">opciones:</b> grupos separados por &quot;|&quot;. Un * vuelve obligatorio el grupo y &quot;(varios)&quot; deja elegir más de una.</li>
            <li><b className="font-normal text-ink">Ejemplo:</b> Sabor*: BBQ, Búfalo | Extras (varios): Queso +15</li>
            <li><b className="font-normal text-ink">foto:</b> opcional, un enlace https. Las fotos también se suben después desde el panel.</li>
          </ul>
          <input type="file" accept=".csv,text/csv,text/plain" onChange={leerArchivo} className="block text-sm text-mute" />
          <textarea rows={8} className={`${field} font-mono text-xs`} value={f.menuCsv} onChange={set("menuCsv")} placeholder="categoria,producto,descripcion,precio,opciones,foto" />
          {menu.productos > 0 && !menu.problema && <p className="text-sm text-ink">{menu.productos} producto(s) listos para revisar.</p>}
        </fieldset>
      )}

      {paso === 4 && (
        <fieldset className="space-y-5">
          <legend className="text-2xl">Confirma</legend>
          <dl className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line text-sm sm:grid-cols-2">
            <div className="bg-bg p-5"><dt className="text-mute">Plan</dt><dd className="mt-1 text-lg">{plan.nombre}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Tienda</dt><dd className="mt-1 text-lg">{f.dominio === "propio" ? "Dominio propio" : `${sub}.axrobles.com`}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Pagos únicos</dt><dd className="mt-1 text-lg">{entrada ? mx(entrada) : "$0"}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Mensualidad</dt><dd className="mt-1 text-lg">{mx(mensualidad)}, desde el día {data.pruebaGratisDias + 1}{esFundador ? ` (fundador, ${data.fundadores.meses} meses)` : ""}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Menú</dt><dd className="mt-1 text-lg">{menu.productos} producto(s)</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Lanzamiento</dt><dd className="mt-1 text-lg">{plan.tiempo.replace("Lanzamiento estimado: ", "")}</dd></div>
          </dl>
          <label className="flex gap-3 text-sm">
            <input type="checkbox" checked={f.aceptaTerminos} onChange={set("aceptaTerminos")} className="mt-1" />
            <span>Leí los <a className="underline" href="/pedidos#planes" target="_blank">términos del plan</a>: la mensualidad empieza a cobrarse el día {data.pruebaGratisDias + 1} y puedo cancelar cuando quiera.</span>
          </label>
          <label className="flex gap-3 text-sm">
            <input type="checkbox" checked={f.aceptaWhatsapp} onChange={set("aceptaWhatsapp")} className="mt-1" />
            <span>Quiero recibir por WhatsApp avisos de mi alta, recordatorios de pago y novedades de {site.marca}. Puedo darme de baja cuando quiera respondiendo BAJA. (Opcional)</span>
          </label>
        </fieldset>
      )}

      {aviso && <p className="text-sm text-ink" role="alert">{aviso}</p>}
      {estado === "error" && <p className="text-sm text-ink" role="alert">No se pudo enviar. Intenta de nuevo o escríbeme a <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>}

      <div className="flex flex-wrap gap-3">
        {paso > 0 && <button type="button" onClick={() => { setAviso(null); setPaso((paso - 1) as Paso); }} className={btnGhost}>Atrás</button>}
        {paso < 4 && <button type="button" onClick={avanzar} className={btnPrimary}>Continuar</button>}
        {paso === 4 && <button type="submit" disabled={estado === "enviando"} className={`${btnPrimary} disabled:opacity-60`}>{estado === "enviando" ? "Enviando…" : "Enviar mi alta"}</button>}
      </div>
    </form>
  );
}
