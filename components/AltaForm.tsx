"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import data from "@/data/planes.json";
import pagos from "@/data/pagos.json";
import site from "@/data/site.json";
import { btnPrimary, btnGhost } from "@/components/Chrome";

/**
 * Alta en línea: el restaurante elige plan, deja sus datos y me dice cómo me manda su menú.
 * Las dos opciones usan el mismo alta corta: nombre, WhatsApp (correo opcional) y menú (foto, PDF o liga).
 * En Vende Directo, Axel toma logo y color de su Rappi, Instagram o Google; en Marca Propia los diseña él
 * (el restaurante puede dejar gustos opcionales). Horario, dirección y cuenta de Mercado Pago se confirman
 * después por WhatsApp, así que el envío llega sin horario ni color.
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

// Menú producto por producto: genera el mismo CSV que la plantilla, para no tener que usar Excel en el celular.
type Foto = { archivo: File; vista: string };
type Prod = { categoria: string; producto: string; descripcion: string; precio: string; opciones: string; foto?: Foto | null };
const PROD_VACIO: Prod = { categoria: "", producto: "", descripcion: "", precio: "", opciones: "", foto: null };

// Archivos del alta (Netlify Forms): cada archivo va en su propio campo declarado en public/__forms.html
// (menuArchivo1..3 y foto1..12). Netlify acepta hasta 8 MB por envío, así que las fotos se achican
// en el navegador antes de mandarse y el total se revisa antes de enviar.
const ARCHIVOS_MENU_MAX = 3;
const FOTOS_MAX = 12;
const PESO_MAX = 7_500_000;
const mb = (n: number) => `${(n / 1_000_000).toFixed(1)} MB`;
/** Achica una foto a 1600 px por lado en JPEG; si no se puede (PDF, SVG, formato raro), regresa el archivo tal cual. */
async function achicarFoto(archivo: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(archivo.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(archivo.name)) return archivo;
  try {
    const img = await createImageBitmap(archivo);
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(img.width * k);
    lienzo.height = Math.round(img.height * k);
    lienzo.getContext("2d")?.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    img.close();
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.8));
    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return archivo;
  }
}
const celdaCsv = (t: string) => (/[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t);
const menuDeLista = (ps: Prod[]) => {
  const filas = ps.filter((p) => p.producto.trim() || p.precio.trim());
  if (!filas.length) return "";
  return ["categoria,producto,descripcion,precio,opciones,foto", ...filas.map((p) => [p.categoria.trim() || "Menú", p.producto.trim(), p.descripcion.trim(), p.precio.replace(/[^\d.]/g, ""), p.opciones.trim(), ""].map(celdaCsv).join(","))].join("\n");
};
const problemaLista = (ps: Prod[]): string | null => {
  const filas = ps.filter((p) => p.producto.trim() || p.precio.trim());
  if (!filas.length) return "Agrega al menos un producto con su precio.";
  const malo = filas.find((p) => !p.producto.trim() || !/\d/.test(p.precio));
  if (malo) return malo.producto.trim() ? `Ponle precio a "${malo.producto.trim()}".` : "A un producto le falta el nombre.";
  return null;
};

// Ligas de pago (Mercado Pago), una por producto. Se leen al compilar; sin ellas no se muestra ningún botón de pago.
// Las ligas viven en data/pagos.json; las variables de Netlify, si existen, tienen prioridad.
const PAGO_ACTIVO = process.env.NEXT_PUBLIC_PAGO_ACTIVO ? process.env.NEXT_PUBLIC_PAGO_ACTIVO === "1" : pagos.activo;
// Ningún plan tiene hoy liga de pago único: quien elige Marca Propia manda su alta y Axel le escribe para el pago.
const ligaEntrada = (_id: string): string | undefined => undefined;

/** De `?demo=<clave-del-demo>&negocio=<nombre>`: solo letras, números y guiones en la clave, y el nombre recortado y sin caracteres de control. */
export function datosDeDemo(q: URLSearchParams): { demo: string; negocio: string } | null {
  const demo = (q.get("demo") ?? "").trim().toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(demo)) return null;
  // eslint-disable-next-line no-control-regex
  const negocio = (q.get("negocio") ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  return { demo, negocio };
}

const vacio = {
  plan: "entrega", dominio: "subdominio", negocio: "", subdominio: "", giro: "", direccion: "", whatsapp: "", telefono: "",
  demo: "", correo: "", razonSocial: "", instagram: "", horario: "", menuCsv: "", menuNota: "", gustosMarca: "", color: "", fundador: false, aceptaWhatsapp: false, aceptaTerminos: false, tieneMp: "", "bot-field": "",
};

export default function AltaForm() {
  const [f, setF] = useState(vacio);
  const [paso, setPaso] = useState<Paso>(0);
  // Dirección del último cambio de paso (para que el paso nuevo entre del lado correcto).
  const [dir, setDir] = useState<1 | -1>(1);
  const formRef = useRef<HTMLFormElement>(null);
  const primerPaso = useRef(true);
  useEffect(() => {
    // Al cambiar de paso, si el inicio del formulario quedó arriba de la pantalla, sube suave hasta él.
    if (primerPaso.current) { primerPaso.current = false; return; }
    const el = formRef.current;
    if (!el || el.getBoundingClientRect().top >= 72) return;
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 88, behavior: suave ? "smooth" : "auto" });
  }, [paso]);
  const [subTocado, setSubTocado] = useState(false);
  const [estado, setEstado] = useState<Estado>("libre");
  const [aviso, setAviso] = useState<string | null>(null);
  const [modoMenu, setModoMenu] = useState<"lista" | "csv">("lista");
  const [prods, setProds] = useState<Prod[]>([{ ...PROD_VACIO }, { ...PROD_VACIO }]);
  const [escriboYo, setEscriboYo] = useState(false);
  const [menuArchivos, setMenuArchivos] = useState<File[]>([]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("plan");
    if (p && data.planes.some((x) => x.id === p)) setF((v) => ({ ...v, plan: p }));
    // Quien llega desde el demo de su negocio: se anota de cuál demo viene y se precarga el nombre (si aún no escribió uno).
    const d = datosDeDemo(q);
    if (d) setF((v) => ({ ...v, demo: d.demo, negocio: v.negocio || d.negocio }));
  }, []);

  const plan = data.planes.find((p) => p.id === f.plan) ?? data.planes[0];
  // Alta corta para las dos opciones: sin logo, color, horario, dirección ni Mercado Pago (eso se ve por WhatsApp).
  // El paso 2 (horario) ya no se usa; se salta en las dos opciones.
  const pasosDelPlan: Paso[] = [0, 1, 3, 4];
  const conMarca = plan.id === "conmarca";
  const siguientePaso = (p: Paso, delta: 1 | -1): Paso => {
    const i = pasosDelPlan.indexOf(p);
    return pasosDelPlan[Math.min(Math.max(i + delta, 0), pasosDelPlan.length - 1)];
  };
  const sub = subTocado ? slugify(f.subdominio) : slugify(f.negocio);
  const subOk = sub.length >= 3 && !RESERVADOS.includes(sub);
  const hayFundadores = data.fundadores.lugares > 0;
  const esFundador = hayFundadores && f.fundador;
  const mensualidad = esFundador ? data.fundadores.mensualidad : plan.mensualidad;
  // Marca Propia incluye el dominio propio; Vende Directo arranca en un subdominio.
  const dominioIncluido = Boolean((plan as { incluyeDominio?: boolean }).incluyeDominio);
  const dominio = dominioIncluido ? "propio" : "subdominio";
  const entrada = plan.entrada;
  // En las dos opciones el cliente me manda su menú y yo lo armo; escribirlo aquí es opcional.
  const capturoYo = true;
  const menuCsv = capturoYo && !escriboYo ? "" : modoMenu === "lista" ? menuDeLista(prods) : f.menuCsv;
  const menu = useMemo(() => revisarMenu(menuCsv), [menuCsv]);
  // Igual que en la pantalla final: hay pago en línea solo si existen las ligas de este plan.
  // La mensualidad no se activa en el alta: Axel manda la liga de suscripción cuando la tienda queda lista, y ahí empiezan los días gratis.
  // En el alta solo se pagan los pagos únicos, si hay y si tienen liga.
  const pagoEnLinea = Boolean(PAGO_ACTIVO && entrada > 0 && ligaEntrada(plan.id));
  const field = "mt-1 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-mute";
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const t = e.target as HTMLInputElement;
    setF({ ...f, [k]: t.type === "checkbox" ? t.checked : t.value });
  };

  function problemaDelPaso(p: Paso): string | null {
    if (p === 1) {
      if (!f.negocio.trim()) return "Escribe el nombre de tu negocio.";
      if (!whatsappOk(f.whatsapp)) return "Tu WhatsApp debe tener 10 dígitos.";
      if (f.correo.trim() && !correoOk(f.correo)) return "Revisa tu correo, o déjalo vacío.";
    }
    if (p === 3) {
      if (capturoYo && (!escriboYo || !menuCsv.trim())) return f.menuNota.trim() || menuArchivos.length ? null : "Sube una foto o PDF de tu menú, pega un link o dime \"te lo mando por WhatsApp\".";
      return modoMenu === "lista" ? problemaLista(prods) : menu.problema;
    }
    if (p === 4 && !f.aceptaTerminos) return "Para continuar, marca que leíste los términos del plan.";
    return null;
  }

  function avanzar() {
    const p = problemaDelPaso(paso);
    setAviso(p);
    if (!p && paso < 4) { setDir(1); setPaso(siguientePaso(paso, 1)); }
  }

  async function leerArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (archivo.size > 200_000) { setAviso("El archivo pesa más de 200 KB; quita las fotos y deja solo el texto del menú."); return; }
    setF({ ...f, menuCsv: await archivo.text() });
    setAviso(null);
  }

  async function leerMenuArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    const elegidos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!elegidos.length) return;
    const validos = elegidos.filter((a) => a.type.startsWith("image/") || a.type === "application/pdf" || /\.(pdf|jpe?g|png|webp|heic|heif)$/i.test(a.name));
    if (validos.length < elegidos.length) setAviso("Sube fotos (JPG, PNG) o PDF.");
    const listos = await Promise.all(validos.map(achicarFoto));
    const todos = [...menuArchivos, ...listos];
    if (todos.length > ARCHIVOS_MENU_MAX) setAviso(`Puedes subir hasta ${ARCHIVOS_MENU_MAX} archivos. Si tu menú tiene más páginas, mándamelas por WhatsApp.`);
    else if (validos.length === elegidos.length) setAviso(null);
    setMenuArchivos(todos.slice(0, ARCHIVOS_MENU_MAX));
  }

  async function leerFotoProducto(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!archivo.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(archivo.name)) { setAviso("La foto del producto debe ser JPG o PNG."); return; }
    const conFoto = prods.filter((x, j) => j !== i && x.foto).length;
    if (conFoto >= FOTOS_MAX) { setAviso(`Puedes subir hasta ${FOTOS_MAX} fotos aquí; las demás las agregas después desde tu panel.`); return; }
    const listo = await achicarFoto(archivo);
    setAviso(null);
    setProds((ps) => ps.map((x, j) => {
      if (j !== i) return x;
      if (x.foto) URL.revokeObjectURL(x.foto.vista);
      return { ...x, foto: { archivo: listo, vista: URL.createObjectURL(listo) } };
    }));
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (paso < 4) { avanzar(); return; }
    const p = problemaDelPaso(4) ?? problemaDelPaso(3) ?? problemaDelPaso(1);
    if (p) { setAviso(p); return; }
    setEstado("enviando");
    try {
      // Horario y color no se piden en el alta: Axel los confirma por WhatsApp.
      const cuerpo = { "form-name": "alta", ...f, dominio, horario: "", color: "", gustosMarca: conMarca ? f.gustosMarca : "", menuCsv, subdominio: sub, fundador: esFundador ? "si" : "no", aceptaWhatsapp: f.aceptaWhatsapp ? "si" : "no", aceptaTerminos: f.aceptaTerminos ? "si" : "no" };
      // Archivos que van en este envío: fotos o PDF del menú y fotos por producto.
      const archivos: [string, File][] = [];
      menuArchivos.forEach((a, n) => archivos.push([`menuArchivo${n + 1}`, a]));
      const mapa: string[] = [];
      if (escriboYo && modoMenu === "lista") {
        prods.filter((x) => x.foto && x.producto.trim()).slice(0, FOTOS_MAX).forEach((x, n) => {
          archivos.push([`foto${n + 1}`, (x.foto as Foto).archivo]);
          mapa.push(`foto${n + 1}: ${x.producto.trim()}`);
        });
      }
      const peso = archivos.reduce((t, [, a]) => t + a.size, 0);
      if (peso > PESO_MAX) {
        setEstado("libre");
        setAviso(`Tus archivos pesan ${mb(peso)} y el máximo es ${mb(PESO_MAX)}. Quita alguno o mándamelo por WhatsApp.`);
        return;
      }
      // Con archivos va como multipart para que Netlify los guarde; sin archivos, como siempre.
      let r: Response;
      if (archivos.length) {
        const datos = new FormData();
        for (const [k, v] of Object.entries({ ...cuerpo, fotosMapa: mapa.join("; ") })) datos.append(k, String(v));
        for (const [k, a] of archivos) datos.append(k, a, a.name);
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
    const faltaLiga = plan.entrada > 0 && !ligaEntrada(plan.id);
    const pagar = PAGO_ACTIVO && entrada > 0 && !faltaLiga;
    return (
      <div className="paso-entra rounded-3xl border border-line bg-surface p-8" role="status">
        <h2 className="text-3xl">Recibí tu alta{f.negocio ? `, ${f.negocio}` : ""}.</h2>
        <p className="mt-4 text-mute">{dominio !== "propio" && !subOk ? <>La dirección de tu tienda la elegimos juntos por WhatsApp</> : <>Tu tienda queda en <b className="font-normal text-ink">{dominio === "propio" ? "tu dominio propio" : `${sub}.axrobles.com`}</b></>} con el plan {plan.nombre}.</p>
        {pagar ? (
          <div className="mt-6 space-y-3">
            {entrada > 0 && <p className="text-sm text-ink">Antes de pagar: los pagos únicos ({mx(entrada)}) no se reembolsan si cancelas. La mensualidad sí la cancelas cuando quieras.</p>}
            {plan.entrada > 0 && ligaEntrada(plan.id) && <a href={ligaEntrada(plan.id)} className={`${btnPrimary} w-full justify-center sm:w-auto`}>Pagar {plan.nombre}: {mx(plan.entrada)}</a>}
            <p className="text-sm text-mute">El pago se hace en Mercado Pago. La mensualidad no se paga hoy: cuando tu tienda quede lista te mando la liga para activarla, y ese día empiezan tus {data.pruebaGratisDias} días gratis.</p>
          </div>
        ) : (
          <p className="mt-6 text-mute">{entrada > 0 ? `Te escribo por WhatsApp al ${f.whatsapp} para el pago de ${plan.nombre} (${mx(entrada)}), que no se reembolsa si cancelas. Empiezo a trabajar en tu tienda en cuanto lo recibo, y ahí confirmamos tu horario, la dirección de tu local y tu cuenta de Mercado Pago. La mensualidad no se paga hoy:` : `Te escribo por WhatsApp al ${f.whatsapp} para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago. Hoy no pagas nada:`} cuando tu tienda quede lista te mando la liga para activar tu mensualidad en Mercado Pago, y ese día empiezan tus {data.pruebaGratisDias} días gratis.</p>
        )}
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={enviar} className="space-y-8">
      <p className="hidden" aria-hidden="true"><label>No llenar: <input name="bot-field" tabIndex={-1} autoComplete="off" value={f["bot-field"]} onChange={set("bot-field")} /></label></p>
      <div className="h-px w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full origin-left bg-accent transition-transform duration-700" style={{ transform: `scaleX(${(pasosDelPlan.indexOf(paso) + 1) / pasosDelPlan.length})` }} />
      </div>
      <ol className="-mt-4 flex flex-wrap gap-2 text-sm" aria-label="Pasos">
        {pasosDelPlan.map((i, n) => (
          <li key={PASOS[i]} className={`rounded-full border px-3 py-1 transition-colors duration-500 ${i === paso ? "border-accent/60 text-accent" : i < paso ? "border-line text-ink" : "border-line text-mute"}`} aria-current={i === paso ? "step" : undefined}>{n + 1}. {PASOS[i]}</li>
        ))}
      </ol>

      <div key={paso} className="paso-entra" style={{ "--dx": dir > 0 ? "28px" : "-28px" } as React.CSSProperties}>
      {paso === 0 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">¿Qué plan quieres?</legend>
          <p className="text-sm text-mute">Todos los precios ya incluyen IVA.</p>
          {data.planes.map((p) => (
            <label key={p.id} className={`block cursor-pointer rounded-3xl border p-5 ${f.plan === p.id ? "border-accent/60 bg-surface" : "border-line"}`}>
              <input type="radio" name="plan" value={p.id} checked={f.plan === p.id} onChange={() => setF({ ...f, plan: p.id })} className="mr-3" />
<span className="text-xl">{p.nombre}</span> <span className="text-mute">· {mx(p.entrada)} para empezar + {mx(p.mensualidad)} al mes, primer mes gratis</span>
              <span className="mt-1 block text-sm text-mute">{p.para}</span>
            </label>
          ))}
          {dominioIncluido && <p className="rounded-2xl border border-line p-4 text-sm">Tu dominio propio (por ejemplo, tunegocio.com) viene incluido. Mientras lo conectamos, tu tienda funciona en tunegocio.axrobles.com.</p>}
          {hayFundadores && (
            <label className={`flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm ${f.fundador ? "border-accent/60" : "border-line"}`}>
              <input type="checkbox" checked={f.fundador} onChange={set("fundador")} className="mt-1" />
              <span>Quiero el precio de fundador, para los primeros {data.fundadores.cupo} restaurantes: {mx(data.fundadores.mensualidad)} al mes por {data.fundadores.meses} meses, {data.fundadores.condicion}.</span>
            </label>
          )}
        </fieldset>
      )}

      {paso === 1 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">Tu negocio</legend>
          <p className="text-sm text-mute">Solo lo necesario para escribirte. {conMarca ? "Tu logo y tus colores los diseño yo" : "Tu logo y tus colores los tomo de tu Rappi, Instagram o Google"}; el horario y lo demás lo vemos por WhatsApp.</p>
          <label className="block text-sm">Nombre del negocio
            <input required className={field} value={f.negocio} onChange={set("negocio")} autoComplete="organization" />
          </label>
          <label className="block text-sm">WhatsApp del negocio
            <input required className={field} value={f.whatsapp} onChange={set("whatsapp")} inputMode="tel" autoComplete="tel" placeholder="10 dígitos" />
          </label>
          <label className="block text-sm">Correo (opcional)
            <input type="email" className={field} value={f.correo} onChange={set("correo")} autoComplete="email" />
          </label>
          {conMarca && (
            <label className="block text-sm">¿Algo que te guste para tu marca? (opcional)
              <textarea rows={3} className={field} value={f.gustosMarca} onChange={set("gustosMarca")} placeholder="Colores, estilos o marcas que te gusten. Si no sabes, lo platicamos." />
            </label>
          )}
        </fieldset>
      )}

      {paso === 3 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">Tu menú</legend>
          {capturoYo && (
            <div className="space-y-3 rounded-3xl border border-accent/50 p-5">
              <p className="text-[15px]">Mándame tu menú y yo hago el resto. Dime dónde lo veo o cómo me lo mandas: foto, PDF o el link de tu tienda en Rappi o Uber Eats.</p>
              <div className="space-y-2">
                <label className="block">
                  <input type="file" multiple accept="image/*,application/pdf" onChange={(e) => void leerMenuArchivos(e)} className="sr-only" disabled={menuArchivos.length >= ARCHIVOS_MENU_MAX} />
                  <span className={`${btnPrimary} cursor-pointer text-sm ${menuArchivos.length >= ARCHIVOS_MENU_MAX ? "opacity-50" : ""}`}>{menuArchivos.length ? "Subir otra foto o PDF" : "Subir fotos o PDF de mi menú"}</span>
                </label>
                {menuArchivos.length > 0 && (
                  <ul className="space-y-1 text-sm">
                    {menuArchivos.map((a, n) => (
                      <li key={`${a.name}-${n}`} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
                        <span className="truncate">{a.name} <span className="text-mute">· {mb(a.size)}</span></span>
                        <button type="button" onClick={() => setMenuArchivos(menuArchivos.filter((_, j) => j !== n))} className="shrink-0 text-mute underline-offset-4 hover:underline">Quitar</button>
                      </li>
                    ))}
                  </ul>
                )}
                <span className="block text-sm text-mute">Hasta {ARCHIVOS_MENU_MAX} archivos: fotos de tu menú impreso o un PDF.</span>
              </div>
              <label className="block text-sm">O pega el link de tu menú (opcional si ya subiste archivos)
                <input className={field} value={f.menuNota} onChange={set("menuNota")} placeholder="Ej. link de tu tienda en Rappi o Uber Eats, o &quot;te lo mando por WhatsApp&quot;" />
              </label>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={() => { setF({ ...f, menuNota: "Te lo mando por WhatsApp" }); setAviso(null); }} className={`${btnGhost} text-sm`}>Te lo mando por WhatsApp</button>
                {!escriboYo && <button type="button" onClick={() => setEscriboYo(true)} className="text-sm text-accent underline-offset-4 hover:underline">Prefiero escribirlo yo</button>}
              </div>
            </div>
          )}
          {(!capturoYo || escriboYo) && (<>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Cómo quieres capturar tu menú">
            <button type="button" aria-pressed={modoMenu === "lista"} onClick={() => setModoMenu("lista")} className={`rounded-xl border px-3 py-2 text-sm ${modoMenu === "lista" ? "border-accent text-accent" : "border-line text-mute"}`}>Producto por producto</button>
            <button type="button" aria-pressed={modoMenu === "csv"} onClick={() => setModoMenu("csv")} className={`rounded-xl border px-3 py-2 text-sm ${modoMenu === "csv" ? "border-accent text-accent" : "border-line text-mute"}`}>Ya lo tengo en Excel</button>
          </div>

          {modoMenu === "lista" ? (
            <div className="space-y-3">
              {prods.map((p, i) => {
                const cambia = (k: Exclude<keyof Prod, "foto">) => (e: React.ChangeEvent<HTMLInputElement>) => setProds(prods.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)));
                return (
                  <div key={i} className="space-y-2 rounded-3xl border border-line p-4">
                    <div className="flex items-center justify-between text-sm text-mute">
                      <span>Producto {i + 1}</span>
                      {prods.length > 1 && <button type="button" onClick={() => setProds(prods.filter((_, j) => j !== i))} className="underline-offset-4 hover:underline">Quitar</button>}
                    </div>
                    <div className="grid grid-cols-[1fr_7rem] gap-2">
                      <label className="text-sm">Nombre<input className={field} value={p.producto} onChange={cambia("producto")} placeholder="Ej. Alitas 10 pzas" /></label>
                      <label className="text-sm">Precio<input className={field} value={p.precio} onChange={cambia("precio")} inputMode="decimal" placeholder="$" /></label>
                    </div>
                    <label className="block text-sm">Categoría<input className={field} value={p.categoria} onChange={cambia("categoria")} placeholder="Ej. Alitas" list="categorias-menu" /></label>
                    <div className="flex items-center gap-3 text-sm">
                      {p.foto && <img src={p.foto.vista} alt={`Foto de ${p.producto || `producto ${i + 1}`}`} className="h-14 w-14 shrink-0 rounded-xl border border-line object-cover" />}
                      <label className="cursor-pointer">
                        <input type="file" accept="image/*" onChange={(e) => void leerFotoProducto(i, e)} className="sr-only" />
                        <span className="text-accent underline-offset-4 hover:underline">{p.foto ? "Cambiar foto" : "Agregar foto (opcional)"}</span>
                      </label>
                      {p.foto && <button type="button" onClick={() => setProds(prods.map((x, j) => { if (j !== i) return x; if (x.foto) URL.revokeObjectURL(x.foto.vista); return { ...x, foto: null }; }))} className="text-mute underline-offset-4 hover:underline">Quitar foto</button>}
                    </div>
                    <details className="text-sm">
                      <summary className="cursor-pointer text-accent">Agregar descripción u opciones (sabor, tamaño, extras)</summary>
                      <label className="mt-2 block">Descripción<input className={field} value={p.descripcion} onChange={cambia("descripcion")} placeholder="Ej. Con dip y totopos" /></label>
                      <label className="mt-2 block">Opciones<input className={field} value={p.opciones} onChange={cambia("opciones")} placeholder="Sabor*: BBQ, Búfalo | Extras (varios): Queso +15" /></label>
                      <span className="mt-1 block text-mute">Separa los grupos con |. Un * hace obligatorio el grupo y (varios) deja elegir más de una. Si te enredas, déjalo vacío: lo ajustas en tu panel.</span>
                    </details>
                  </div>
                );
              })}
              <datalist id="categorias-menu">{[...new Set(prods.map((p) => p.categoria.trim()).filter(Boolean))].map((c) => <option key={c} value={c} />)}</datalist>
              <button type="button" onClick={() => setProds([...prods, { ...PROD_VACIO, foto: null, categoria: prods[prods.length - 1]?.categoria ?? "" }])} className={btnGhost}>+ Agregar otro producto</button>
              <p className="text-sm text-mute">No tienes que poner todo hoy: con tus productos principales armo tu tienda y el resto lo agregas desde tu panel. Las fotos son opcionales, hasta {FOTOS_MAX} aquí.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-mute">Descarga la <a className="underline" href="/plantilla-menu.csv" download>plantilla</a>, llénala en Excel o Google Sheets y súbela, o pega el contenido.</p>
              <ul className="space-y-1 text-sm text-mute">
                <li><b className="font-normal text-ink">opciones:</b> grupos separados por &quot;|&quot;. Un * vuelve obligatorio el grupo y &quot;(varios)&quot; deja elegir más de una.</li>
                <li><b className="font-normal text-ink">Ejemplo:</b> Sabor*: BBQ, Búfalo | Extras (varios): Queso +15</li>
                <li><b className="font-normal text-ink">foto:</b> opcional, un enlace https. Las fotos también se suben después desde el panel.</li>
              </ul>
              <label className="block">
                <input type="file" accept=".csv,text/csv,text/plain" onChange={leerArchivo} className="sr-only" />
                <span className={`${btnGhost} cursor-pointer text-sm`}>Subir mi archivo</span>
              </label>
              <textarea rows={8} className={`${field} font-mono text-xs`} value={f.menuCsv} onChange={set("menuCsv")} placeholder="categoria,producto,descripcion,precio,opciones,foto" aria-label="Menú en CSV" />
            </div>
          )}
          </>)}
          {menu.productos > 0 && !menu.problema && !(modoMenu === "lista" && problemaLista(prods)) && <p className="text-sm text-ink">{menu.productos} producto(s) listos para revisar.</p>}
        </fieldset>
      )}

      {paso === 4 && (
        <fieldset className="space-y-5">
          <legend className="text-2xl">Confirma</legend>
          <dl className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line text-sm sm:grid-cols-2">
            <div className="bg-bg p-5"><dt className="text-mute">Plan</dt><dd className="mt-1 text-lg">{plan.nombre}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Tienda</dt><dd className="mt-1 text-lg">{dominio === "propio" ? "Dominio propio" : subOk ? `${sub}.axrobles.com` : "La elegimos por WhatsApp"}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Pagos únicos</dt><dd className="mt-1 text-lg">{entrada ? mx(entrada) : "$0"}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Mensualidad</dt><dd className="mt-1 text-lg">{mx(mensualidad)}, después de {data.pruebaGratisDias} días gratis{esFundador ? ` (fundador, ${data.fundadores.meses} meses)` : ""}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Menú</dt><dd className="mt-1 text-lg">{menu.productos ? `${menu.productos} producto(s)` : menuArchivos.length ? `${menuArchivos.length} archivo(s); lo capturo yo` : "Lo capturo yo"}</dd></div>
            <div className="bg-bg p-5"><dt className="text-mute">Lanzamiento</dt><dd className="mt-1 text-lg">{plan.tiempo.replace("Lanzamiento estimado: ", "")}</dd></div>
          </dl>
          <div className="rounded-3xl border border-line p-5 text-sm">
            <p className="text-ink">Qué sigue después de enviar</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-mute">
              <li>{pagoEnLinea ? "En la siguiente pantalla pagas tus pagos únicos en Mercado Pago. Después te escribo por WhatsApp para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago." : entrada > 0 ? `Te escribo por WhatsApp para el pago de ${plan.nombre} (${mx(entrada)}) y para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago.` : "Te escribo por WhatsApp para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago. Hoy no pagas nada."}</li>
              <li>{entrada > 0 ? `Empiezo a trabajar en tu tienda cuando recibo tu pago de ${mx(entrada)}: ` : "Armo tu tienda con lo que mandaste: "}{plan.tiempo.replace("Lanzamiento estimado: ", "").toLowerCase()} estimadas{entrada > 0 ? " a partir del pago" : ""}.</li>
              <li>Cuando tu tienda quede lista, te mando tu link, tu QR y la liga para activar tu mensualidad en Mercado Pago. Ese día empiezan tus {data.pruebaGratisDias} días gratis.</li>
            </ol>
          </div>
          {entrada > 0 && <p className="rounded-3xl border border-accent/40 p-5 text-sm text-ink">Tus pagos únicos ({mx(entrada)}) se pagan al mandar tu alta y no se reembolsan si cancelas. Los {data.pruebaGratisDias} días gratis son de la mensualidad.</p>}
          <label className="flex gap-3 text-sm">
            <input type="checkbox" checked={f.aceptaTerminos} onChange={set("aceptaTerminos")} className="mt-1" />
            <span>Leí las <a className="underline" href="/pedidos#terminos" target="_blank">condiciones del plan</a>: mis {data.pruebaGratisDias} días gratis empiezan cuando mi tienda queda lista y puedo cancelar cuando quiera{entrada > 0 ? "; los pagos únicos no se reembolsan" : ""}.</span>
          </label>
          <label className="flex gap-3 text-sm">
            <input type="checkbox" checked={f.aceptaWhatsapp} onChange={set("aceptaWhatsapp")} className="mt-1" />
            <span>Quiero recibir por WhatsApp avisos de mi alta, recordatorios de pago y novedades de {site.marca}. Puedo darme de baja cuando quiera respondiendo BAJA. (Opcional)</span>
          </label>
        </fieldset>
      )}
      </div>

      {aviso && <p key={aviso} className="aparece text-sm text-ink" role="alert">{aviso}</p>}
      {estado === "error" && <p className="text-sm text-ink" role="alert">No se pudo enviar. Intenta de nuevo o escríbeme a <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>}

      <div className="flex flex-wrap gap-3">
        {paso > 0 && <button type="button" onClick={() => { setAviso(null); setDir(-1); setPaso(siguientePaso(paso, -1)); }} className={btnGhost}>Atrás</button>}
        {paso < 4 && <button type="button" onClick={avanzar} className={btnPrimary}>Continuar</button>}
        {paso === 4 && <button type="submit" disabled={estado === "enviando"} className={`${btnPrimary} disabled:opacity-60`}>{estado === "enviando" ? "Enviando…" : "Enviar mi alta"}</button>}
      </div>
    </form>
  );
}
