// Lista lo que de las Tiendas en línea sigue "Por confirmar" (datos vacíos y respuestas con la marca {{PC}}).
// Uso: npm run pendientes   — antes de publicar, debe decir que no queda nada (o solo lo que decidas dejar así).
import { readFileSync } from "node:fs";
const t = JSON.parse(readFileSync(new URL("../data/tiendas.json", import.meta.url), "utf8"));
const pendientes = [];
for (const p of t.precios.planes) { if (p.arranque == null || p.mensualidad == null) pendientes.push(`${p.nombre}: precio`); if (p.plazoDias == null) pendientes.push(`${p.nombre}: plazo de entrega (días hábiles)`); }
for (const p of t.precios.planes) for (const i of p.incluye) if (i.confirmar) pendientes.push(`${p.nombre}: ${i.t}`);
for (const q of t.faq) if (q.r.includes("{{PC}}")) pendientes.push(`Pregunta frecuente: ${q.q}`);
console.log(pendientes.length ? `Por confirmar (${pendientes.length}):\n- ${pendientes.join("\n- ")}\n\nLista de decisiones: ${t.porConfirmar.join("; ")}.` : "Nada por confirmar.");
process.exit(pendientes.length ? 1 : 0);
