"use client";
import { useEffect, useMemo, useState } from "react";
import data from "@/data/planes.json";
import pagos from "@/data/pagos.json";
import site from "@/data/site.json";
import { btnPrimary, btnGhost } from "@/components/Chrome";
import MarcaPreview from "@/components/MarcaPreview";
import { colorDeLogo, hexValido } from "@/lib/marca";

/**
 * Alta en línea: el restaurante elige plan, deja sus datos y me dice cómo me manda su menú.
 * Vende Directo usa el alta corta: solo nombre, WhatsApp y menú (foto, PDF o liga). Logo y color los
 * toma Axel de su Rappi, Instagram o Google; horario, dirección y cuenta de Mercado Pago se confirman
 * después por WhatsApp. Marca Propia conserva el alta completa (logo de referencia, horario, etc.).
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

// Horario por día: genera el mismo texto que entiende el script de alta ("Lun 13:00-22:00; Dom cerrado").
type Dia = { d: string; abierto: boolean; abre: string; cierra: string };
const NOMBRE_DIA: Record<string, string> = { Lun: "lunes", Mar: "martes", "Mié": "miércoles", Jue: "jueves", Vie: "viernes", "Sáb": "sábado", Dom: "domingo" };
const DIAS_INICIO: Dia[] = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => ({ d, abierto: true, abre: "13:00", cierra: "22:00" }));
const horarioTexto = (dias: Dia[]) => dias.map((x) => (x.abierto && x.abre && x.cierra ? `${x.d} ${x.abre}-${x.cierra}` : `${x.d} cerrado`)).join("; ");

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

const vacio = {
  plan: "entrega", dominio: "subdominio", negocio: "", subdominio: "", giro: "", direccion: "", whatsapp: "", telefono: "",
  correo: "", razonSocial: "", instagram: "", horario: "", menuCsv: "", menuNota: "", color: "#C49B6C", fundador: false, aceptaWhatsapp: false, aceptaTerminos: false, tieneMp: "", "bot-field": "",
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
  const [dias, setDias] = useState<Dia[]>(DIAS_INICIO);
  const [modoMenu, setModoMenu] = useState<"lista" | "csv">("lista");
  const [prods, setProds] = useState<Prod[]>([{ ...PROD_VACIO }, { ...PROD_VACIO }]);
  const [escriboYo, setEscriboYo] = useState(false);
  const [menuArchivos, setMenuArchivos] = useState<File[]>([]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("plan");
    if (p && data.planes.some((x) => x.id === p)) setF((v) => ({ ...v, plan: p }));
  }, []);

  const plan = data.planes.find((p) => p.id === f.plan) ?? data.planes[0];
  // Vende Directo: alta corta (sin logo, color, horario, dirección ni Mercado Pago; eso se ve por WhatsApp).
  const altaCorta = plan.id === "entrega";
  const pasosDelPlan: Paso[] = altaCorta ? [0, 1, 3, 4] : [0, 1, 2, 3, 4];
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
  const horario = horarioTexto(dias);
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
    if (p === 1 && altaCorta) {
      if (!f.negocio.trim()) return "Escribe el nombre de tu negocio.";
      if (!whatsappOk(f.whatsapp)) return "Tu WhatsApp debe tener 10 dígitos.";
      if (f.correo.trim() && !correoOk(f.correo)) return "Revisa tu correo, o déjalo vacío.";
      return null;
    }
    if (p === 1) {
      if (!f.negocio.trim()) return "Escribe el nombre de tu negocio.";
      if (sub.length < 3) return "El subdominio necesita al menos 3 letras o números.";
      if (RESERVADOS.includes(sub)) return `"${sub}" está reservado; elige otro.`;
      if (!f.direccion.trim()) return "Escribe la dirección de tu local.";
      if (!whatsappOk(f.whatsapp)) return "Tu WhatsApp debe tener 10 dígitos.";
      if (!correoOk(f.correo)) return "Revisa tu correo.";
    }
    if (p === 2) {
      if (!dias.some((x) => x.abierto)) return "Marca al menos un día abierto.";
      if (dias.some((x) => x.abierto && (!x.abre || !x.cierra))) return "Pon la hora en que abres y cierras cada día abierto.";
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
    if (!p && paso < 4) setPaso(siguientePaso(paso, 1));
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
      // En el alta corta no se manda horario ni color de ejemplo: Axel los confirma por WhatsApp.
      const cuerpo = { "form-name": "alta", ...f, dominio, horario: altaCorta ? "" : horario, color: altaCorta ? "" : f.color, menuCsv, subdominio: sub, fundador: esFundador ? "si" : "no", aceptaWhatsapp: f.aceptaWhatsapp ? "si" : "no", aceptaTerminos: f.aceptaTerminos ? "si" : "no" };
      // Archivos que van en este envío: logo (solo alta completa), fotos o PDF del menú y fotos por producto.
      const archivos: [string, File][] = [];
      if (logo && !altaCorta) archivos.push(["logo", logo]);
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
      <div className="rounded-3xl border border-line bg-surface p-8" role="status">
        <h2 className="text-3xl">Recibí tu alta{f.negocio ? `, ${f.negocio}` : ""}.</h2>
        <p className="mt-4 text-mute">{dominio !== "propio" && !subOk ? <>La dirección de tu tienda la elegimos juntos por WhatsApp</> : <>Tu tienda queda en <b className="font-normal text-ink">{dominio === "propio" ? "tu dominio propio" : `${sub}.axrobles.com`}</b></>} con el plan {plan.nombre}.</p>
        {pagar ? (
          <div className="mt-6 space-y-3">
            {entrada > 0 && <p className="text-sm text-ink">Antes de pagar: los pagos únicos ({mx(entrada)}) no se reembolsan si cancelas. La mensualidad sí la cancelas cuando quieras.</p>}
            {plan.entrada > 0 && ligaEntrada(plan.id) && <a href={ligaEntrada(plan.id)} className={`${btnPrimary} w-full justify-center sm:w-auto`}>Pagar {plan.nombre}: {mx(plan.entrada)}</a>}
            <p className="text-sm text-mute">El pago se hace en Mercado Pago. La mensualidad no se paga hoy: cuando tu tienda quede lista te mando la liga para activarla, y ese día empiezan tus {data.pruebaGratisDias} días gratis.</p>
          </div>
        ) : (
          <p className="mt-6 text-mute">{entrada > 0 ? `Te escribo a ${f.correo} para el pago de ${plan.nombre} (${mx(entrada)}), que no se reembolsa si cancelas. Empiezo a trabajar en tu tienda en cuanto lo recibo. La mensualidad no se paga hoy:` : altaCorta ? `Te escribo por WhatsApp al ${f.whatsapp} para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago. Hoy no pagas nada:` : `Reviso lo que mandaste y te escribo a ${f.correo} con el siguiente paso. Hoy no pagas nada:`} cuando tu tienda quede lista te mando la liga para activar tu mensualidad en Mercado Pago, y ese día empiezan tus {data.pruebaGratisDias} días gratis.</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-8">
      <p className="hidden" aria-hidden="true"><label>No llenar: <input name="bot-field" tabIndex={-1} autoComplete="off" value={f["bot-field"]} onChange={set("bot-field")} /></label></p>
      <ol className="flex flex-wrap gap-2 text-sm" aria-label="Pasos">
        {pasosDelPlan.map((i, n) => (
          <li key={PASOS[i]} className={`rounded-full border px-3 py-1 ${i === paso ? "border-accent/60 text-accent" : i < paso ? "border-line text-ink" : "border-line text-mute"}`} aria-current={i === paso ? "step" : undefined}>{n + 1}. {PASOS[i]}</li>
        ))}
      </ol>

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

      {paso === 1 && altaCorta && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">Tu negocio</legend>
          <p className="text-sm text-mute">Solo lo necesario para escribirte. Tu logo y tus colores los tomo de tu Rappi, Instagram o Google; el horario y lo demás lo vemos por WhatsApp.</p>
          <label className="block text-sm">Nombre del negocio
            <input required className={field} value={f.negocio} onChange={set("negocio")} autoComplete="organization" />
          </label>
          <label className="block text-sm">WhatsApp del negocio
            <input required className={field} value={f.whatsapp} onChange={set("whatsapp")} inputMode="tel" autoComplete="tel" placeholder="10 dígitos" />
          </label>
          <label className="block text-sm">Correo (opcional)
            <input type="email" className={field} value={f.correo} onChange={set("correo")} autoComplete="email" />
          </label>
        </fieldset>
      )}

      {paso === 1 && !altaCorta && (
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
            <span id="sub-ayuda" className="mt-1 block text-mute">Quedará así: {sub || "tunegocio"}.axrobles.com{dominio === "propio" ? " (mientras conectamos tu dominio)" : ""}</span>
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
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => void leerLogo(e)} className="sr-only" />
                <span className={`${btnGhost} mt-2 cursor-pointer text-sm`}>{logo ? `Cambiar logo (${logo.name.slice(0, 24)})` : "Subir mi logo"}</span>
                <span className="mt-1 block text-mute">{f.plan === "conmarca" ? `Con ${plan.nombre}, yo diseño tu logo y tus colores. Si tienes uno actual, súbelo como referencia.` : "Tomo de tu logo el color de tu tienda. Puedes cambiarlo abajo."}</span>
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
          <fieldset className="rounded-3xl border border-line p-5 text-sm">
            <legend className="px-1 text-base text-ink">Tu cuenta de Mercado Pago</legend>
            <p className="text-mute">Ahí te llega el dinero de tus pedidos, así que va a nombre de tu negocio. Yo no necesito tu contraseña.</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <label className="flex items-center gap-2"><input type="radio" name="tieneMp" value="si" checked={f.tieneMp === "si"} onChange={set("tieneMp")} /> Ya tengo cuenta</label>
              <label className="flex items-center gap-2"><input type="radio" name="tieneMp" value="no" checked={f.tieneMp === "no"} onChange={set("tieneMp")} /> Todavía no</label>
            </div>
            {f.tieneMp === "no" && (
              <div className="mt-4">
                <p className="text-ink">Se crea en unos 5 minutos, y puedes seguir con tu alta mientras:</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-mute">
                  <li>Descarga la app de Mercado Pago o entra a mercadopago.com.mx.</li>
                  <li>Crea tu cuenta con el correo y el celular de tu negocio.</li>
                  <li>Si te pide validar tu identidad, ten a la mano tu identificación oficial.</li>
                </ol>
                <p className="mt-3 text-mute">Si te atoras, <a className="text-accent underline underline-offset-4" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hola Axel, estoy haciendo mi alta y me atoré creando mi cuenta de Mercado Pago.")}`} target="_blank" rel="noopener">escríbeme por WhatsApp</a> y te ayudo.</p>
              </div>
            )}
          </fieldset>
        </fieldset>
      )}

      {paso === 2 && (
        <fieldset className="space-y-4">
          <legend className="text-2xl">¿Cuándo recibes pedidos?</legend>
          <p className="text-sm text-mute">Marca los días que abres y tus horas. Lo puedes cambiar después desde tu panel.</p>
          <ul className="divide-y divide-line rounded-3xl border border-line">
            {dias.map((x, i) => (
              <li key={x.d} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <label className="flex w-24 items-center gap-2 text-sm">
                  <input type="checkbox" checked={x.abierto} onChange={(e) => setDias(dias.map((y, j) => (j === i ? { ...y, abierto: e.target.checked } : y)))} />
                  {x.d}
                </label>
                {x.abierto ? (
                  <span className="flex items-center gap-2 text-sm">
                    <input type="time" aria-label={`${x.d}, abre`} value={x.abre} onChange={(e) => setDias(dias.map((y, j) => (j === i ? { ...y, abre: e.target.value } : y)))} className="rounded-xl border border-line bg-surface px-2 py-2 text-ink" />
                    <span className="text-mute">a</span>
                    <input type="time" aria-label={`${x.d}, cierra`} value={x.cierra} onChange={(e) => setDias(dias.map((y, j) => (j === i ? { ...y, cierra: e.target.value } : y)))} className="rounded-xl border border-line bg-surface px-2 py-2 text-ink" />
                  </span>
                ) : <span className="text-sm text-mute">Cerrado</span>}
              </li>
            ))}
          </ul>
          {dias.some((x) => x.abierto) && (() => { const ref = dias.find((x) => x.abierto) as Dia; return <button type="button" onClick={() => setDias(dias.map((y) => ({ ...y, abre: ref.abre, cierra: ref.cierra })))} className="text-sm text-accent underline-offset-4 hover:underline">Usar el horario del {NOMBRE_DIA[ref.d]} en todos los días</button>; })()}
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
              {altaCorta && <li>Te escribo por WhatsApp para confirmar tu horario, la dirección de tu local y tu cuenta de Mercado Pago. Hoy no pagas nada.</li>}
              {!altaCorta && <li>{pagoEnLinea ? "En la siguiente pantalla pagas tus pagos únicos en Mercado Pago." : entrada > 0 ? `Reviso lo que mandaste y te escribo para el pago de ${plan.nombre}.` : "Reviso lo que mandaste. Hoy no pagas nada."}</li>}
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

      {aviso && <p className="text-sm text-ink" role="alert">{aviso}</p>}
      {estado === "error" && <p className="text-sm text-ink" role="alert">No se pudo enviar. Intenta de nuevo o escríbeme a <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>}

      <div className="flex flex-wrap gap-3">
        {paso > 0 && <button type="button" onClick={() => { setAviso(null); setPaso(siguientePaso(paso, -1)); }} className={btnGhost}>Atrás</button>}
        {paso < 4 && <button type="button" onClick={avanzar} className={btnPrimary}>Continuar</button>}
        {paso === 4 && <button type="submit" disabled={estado === "enviando"} className={`${btnPrimary} disabled:opacity-60`}>{estado === "enviando" ? "Enviando…" : "Enviar mi alta"}</button>}
      </div>
    </form>
  );
}
