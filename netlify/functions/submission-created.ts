/**
 * Netlify llama esta función sola cada vez que llega un envío de formulario (evento submission-created).
 * Para el formulario "alta" crea una fila en la base de datos "Altas AxOps" de Notion.
 *
 * El alta ya quedó guardada en Netlify > Forms antes de que esto corra: si Notion falla
 * o falta la llave, solo se pierde la fila de Notion, nunca el alta.
 *
 * Variables de entorno en Netlify:
 * - NOTION_TOKEN: llave secreta de la integración de Notion (obligatoria).
 * - NOTION_ALTAS_DB: id de la base de datos (opcional; por defecto, "Altas AxOps").
 */

const NOTION_VERSION = "2022-06-28";
const DB_POR_DEFECTO = "440a2b9875cd81fab2f8eb21698f1f01";
const OPCIONES: Record<string, string> = { entrega: "Vende Directo", conmarca: "Marca Propia" };

type Archivo = { filename?: string; url?: string; size?: number; type?: string };
type Valor = string | number | boolean | Archivo | null | undefined;
type Envio = {
  id?: string;
  form_id?: string;
  form_name?: string;
  site_url?: string;
  created_at?: string;
  data?: Record<string, Valor>;
};
type Evento = { body?: string | null };

const respuesta = (statusCode: number, body: string) => ({ statusCode, body });

function texto(v: Valor): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return v.filename ?? "";
  return String(v).trim();
}

/** Notion acepta hasta 2,000 caracteres por pedazo de texto. */
function rich(s: string) {
  const partes: { type: "text"; text: { content: string } }[] = [];
  for (let i = 0; i < s.length && partes.length < 50; i += 1900) partes.push({ type: "text", text: { content: s.slice(i, i + 1900) } });
  return partes;
}

const parrafo = (s: string) => ({ object: "block", type: "paragraph", paragraph: { rich_text: rich(s) } });
const titulo = (s: string) => ({ object: "block", type: "heading_3", heading_3: { rich_text: rich(s) } });

function primeraLiga(s: string): string | null {
  const m = s.match(/https?:\/\/[^\s"'<>]+/i);
  return m ? m[0].slice(0, 1900) : null;
}

function armarFila(envio: Envio, db: string) {
  const d = envio.data ?? {};
  const negocio = texto(d.negocio) || "Sin nombre";
  const whatsapp = texto(d.whatsapp);
  const correo = texto(d.correo);
  const plan = texto(d.plan);
  const menuNota = texto(d.menuNota);
  const menuCsv = texto(d.menuCsv);
  const gustos = texto(d.gustosMarca);
  const tieneMp = texto(d.tieneMp);

  const archivos = Object.entries(d)
    .filter(([k, v]) => /^(menuArchivo|foto)\d+$/.test(k) && v && typeof v === "object" && (v as Archivo).filename)
    .map(([k, v]) => `${k}: ${(v as Archivo).filename}`);

  const liga = primeraLiga(menuNota);
  const forma = archivos.some((a) => a.startsWith("menuArchivo"))
    ? "Archivos"
    : liga
      ? "Liga"
      : /whats/i.test(menuNota)
        ? "Por WhatsApp"
        : menuCsv
          ? "Lista escrita"
          : archivos.length
            ? "Archivos"
            : "Sin menú";

  const sitio = process.env.SITE_NAME;
  const verEnNetlify = sitio && envio.form_id ? `https://app.netlify.com/sites/${sitio}/forms/${envio.form_id}` : null;

  const properties: Record<string, unknown> = {
    Restaurante: { title: rich(negocio.slice(0, 200)) },
    Estado: { status: { name: "Nuevo" } },
    Fecha: { date: { start: envio.created_at ?? new Date().toISOString() } },
    "Forma del menú": { select: { name: forma } },
    Fundador: { checkbox: texto(d.fundador) === "si" },
  };
  if (OPCIONES[plan]) properties["Opción"] = { select: { name: OPCIONES[plan] } };
  if (whatsapp) properties.WhatsApp = { phone_number: whatsapp.slice(0, 50) };
  if (correo) properties.Correo = { email: correo.slice(0, 200) };
  if (liga) properties["Liga del menú"] = { url: liga };
  if (menuNota) properties["Nota del menú"] = { rich_text: rich(menuNota) };
  if (archivos.length) properties.Archivos = { rich_text: rich(archivos.join(", ")) };
  if (verEnNetlify) properties["Ver en Netlify"] = { url: verEnNetlify };
  if (gustos) properties["Gustos de marca"] = { rich_text: rich(gustos) };
  if (tieneMp) properties["Mercado Pago"] = { rich_text: rich(tieneMp) };
  if (envio.id) properties["ID de Netlify"] = { rich_text: rich(envio.id) };

  // Todo lo que mandó, también dentro de la página, por si algún dato no tiene columna.
  const etiquetas: [string, string][] = [
    ["Demo de origen", texto(d.demo)],
    ["Giro", texto(d.giro)],
    ["Dirección", texto(d.direccion)],
    ["Teléfono", texto(d.telefono)],
    ["Instagram", texto(d.instagram)],
    ["Fotos por platillo", texto(d.fotosMapa)],
    ["Acepta WhatsApp", texto(d.aceptaWhatsapp)],
    ["Aceptó condiciones", texto(d.aceptaTerminos)],
  ];
  const children: unknown[] = [];
  const datos = etiquetas.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  if (datos.length) children.push(titulo("Datos"), ...datos.map(parrafo));
  if (menuNota) children.push(titulo("Nota del menú"), parrafo(menuNota));
  if (menuCsv) children.push(titulo("Platillos que escribió"), ...menuCsv.split(/\r?\n/).filter(Boolean).slice(0, 80).map(parrafo));
  if (archivos.length) children.push(titulo("Archivos (se abren en Netlify > Forms > alta)"), ...archivos.map(parrafo));

  return { base: { parent: { database_id: db }, properties }, children: children.slice(0, 100) };
}

async function crearPagina(token: string, cuerpo: unknown) {
  return fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Notion-Version": NOTION_VERSION, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(8000),
  });
}

export const handler = async (event: Evento) => {
  let envio: Envio;
  try {
    envio = (JSON.parse(event.body ?? "{}") as { payload?: Envio }).payload ?? {};
  } catch {
    return respuesta(200, "sin datos");
  }
  if (envio.form_name !== "alta") return respuesta(200, "otro formulario");

  const token = process.env.NOTION_TOKEN;
  if (!token) {
    console.warn("Alta sin copiar a Notion: falta NOTION_TOKEN en Netlify.");
    return respuesta(200, "falta NOTION_TOKEN");
  }

  try {
    const { base, children } = armarFila(envio, process.env.NOTION_ALTAS_DB || DB_POR_DEFECTO);
    let r = await crearPagina(token, { ...base, children });
    if (!r.ok) {
      // Segundo intento solo con lo básico, por si algún valor no le gustó a Notion.
      console.warn("Notion rechazó la fila completa:", r.status, (await r.text()).slice(0, 500));
      const p = base.properties as Record<string, unknown>;
      const d = envio.data ?? {};
      const nombre = [texto(d.negocio) || "Sin nombre", texto(d.whatsapp)].filter(Boolean).join(" · ");
      const minimo = { Restaurante: { title: rich(nombre.slice(0, 250)) }, Estado: p.Estado, Fecha: p.Fecha, "ID de Netlify": p["ID de Netlify"] };
      r = await crearPagina(token, { parent: base.parent, properties: minimo });
    }
    if (!r.ok) {
      console.error("No se pudo crear la fila en Notion:", r.status, (await r.text()).slice(0, 500));
      return respuesta(200, "Notion falló; el alta sigue en Netlify");
    }
    return respuesta(200, "fila creada en Notion");
  } catch (e) {
    console.error("Error al copiar el alta a Notion:", e);
    return respuesta(200, "Notion falló; el alta sigue en Netlify");
  }
};
