"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import site from "@/data/site.json";
import t from "@/data/tiendas.json";

const VENDES = ["Joyería y accesorios", "Ropa", "Artesanías", "Otro"];
const PRODUCTOS = ["Menos de 10", "De 10 a 30", "De 31 a 100", "Más de 100"];
const FOTOS = ["Sí, buenas fotos de cada producto", "Tengo algunas", "Todavía no"];
const ENVIOS = ["Solo en mi ciudad", "A todo el país", "Las dos"];
const planes = t.precios.planes;
const NO_SE = "No sé todavía";

type Estado = "libre" | "enviando" | "enviado" | "error";
const campo = "mt-1 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-mute";

/** Alta de una tienda en línea (negocios de productos). Va aparte del alta de menús de pedidos: otro formulario, otros datos. No guarda archivos ni cobra nada: solo avisa. */
export default function AltaTienda() {
  const plan = useSearchParams().get("plan");
  const planInicial = planes.find((p) => p.id === plan)?.nombre ?? NO_SE;
  const [f, setF] = useState({
    negocio: "", nombre: "", whatsapp: "", correo: "", vende: VENDES[0], vendeOtro: "", productos: PRODUCTOS[1], fotos: FOTOS[0], dondeVendes: "",
    envios: ENVIOS[0], plan: planInicial, fundador: false, notas: "", aceptaWhatsapp: false, "bot-field": "",
  });
  const [estado, setEstado] = useState<Estado>("libre");
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const msg = `Hola, soy ${f.nombre || "[mi nombre]"} de ${f.negocio || "[mi negocio]"}. Quiero una tienda en línea (${f.plan}).`;
  const wsp = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    try {
      const cuerpo = { "form-name": "alta-tienda", ...f, fundador: f.fundador ? "si" : "no", aceptaWhatsapp: f.aceptaWhatsapp ? "si" : "no" };
      const r = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(cuerpo as Record<string, string>).toString() });
      setEstado(r.ok ? "enviado" : "error");
    } catch {
      setEstado("error");
    }
  }

  if (estado === "enviado") {
    return (
      <div className="rounded-3xl border border-line bg-surface p-8" role="status">
        <h3 className="text-3xl">Recibido, gracias{f.nombre ? `, ${f.nombre.split(" ")[0]}` : ""}.</h3>
        <p className="mt-4 text-mute">Te escribo por WhatsApp para confirmar tu tienda y los siguientes pasos. Si quieres adelantar la conversación, escríbeme y ya tendré tu mensaje armado.</p>
        <a href={wsp} className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-[15px] font-normal text-bg transition hover:bg-white">Continuar por WhatsApp</a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-8">
      <p className="hidden" aria-hidden="true"><label>No llenar: <input name="bot-field" tabIndex={-1} autoComplete="off" value={f["bot-field"]} onChange={set("bot-field")} /></label></p>

      <fieldset className="space-y-4">
        <legend className="text-2xl">Tú y tu negocio</legend>
        <label className="block text-sm">Tu nombre<input required className={campo} value={f.nombre} onChange={set("nombre")} autoComplete="name" /></label>
        <label className="block text-sm">Nombre de tu negocio<input required className={campo} value={f.negocio} onChange={set("negocio")} autoComplete="organization" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Tu WhatsApp<input required inputMode="tel" className={campo} value={f.whatsapp} onChange={set("whatsapp")} autoComplete="tel" placeholder="10 dígitos" /></label>
          <label className="block text-sm">Correo (opcional)<input type="email" className={campo} value={f.correo} onChange={set("correo")} autoComplete="email" /></label>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-2xl">Qué vendes</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Tipo de producto<select className={campo} value={f.vende} onChange={set("vende")}>{VENDES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="block text-sm">Cuántos productos tienes<select className={campo} value={f.productos} onChange={set("productos")}>{PRODUCTOS.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        {f.vende === "Otro" && <label className="block text-sm">¿Qué vendes?<input required className={campo} value={f.vendeOtro} onChange={set("vendeOtro")} /></label>}
        <label className="block text-sm">¿Tienes fotos de tus productos?<select className={campo} value={f.fotos} onChange={set("fotos")}>{FOTOS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="block text-sm">¿Dónde vendes hoy? (opcional)<input className={campo} value={f.dondeVendes} onChange={set("dondeVendes")} placeholder="Instagram, WhatsApp, Mercado Libre, en persona…" /></label>
        <label className="block text-sm">¿A dónde envías?<select className={campo} value={f.envios} onChange={set("envios")}>{ENVIOS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <p className="text-sm text-mute">Para cada producto vas a necesitar su peso y sus medidas: la tienda tiene campos para guardarlos.</p>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-2xl">Qué opción te interesa</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {[...planes.map((p) => p.nombre), NO_SE].map((n) => {
            const p = planes.find((x) => x.nombre === n);
            return (
              <label key={n} className={`flex cursor-pointer flex-col rounded-3xl border p-5 text-[15px] ${f.plan === n ? "border-accent bg-accent/10" : "border-line"}`}>
                <span className="flex items-center gap-3"><input type="radio" name="plan" checked={f.plan === n} onChange={() => setF({ ...f, plan: n })} className="accent-[var(--accent)]" /><span className="text-lg">{n}</span></span>
                <span className="mt-2 text-mute">{p ? <><span className="tabular-nums">${p.arranque.toLocaleString("es-MX")}</span> una vez + <span className="tabular-nums">${p.mensualidad.toLocaleString("es-MX")}</span>/mes · lista en {p.plazoDias} días hábiles</> : "Te ayudo a elegir."}</span>
              </label>
            );
          })}
        </div>
        <p className="text-sm text-mute">{t.precios.iva} {t.precios.fundadores}</p>
        <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" checked={f.fundador} onChange={set("fundador")} className="mt-1 accent-[var(--accent)]" />Quiero entrar como fundador (el arranque a mitad de precio para los primeros 3 clientes).</label>
        <label className="block text-sm">Algo más que quieras contarme (opcional)<textarea rows={3} className={campo} value={f.notas} onChange={set("notas")} /></label>
      </fieldset>

      <label className="flex items-start gap-3 text-[15px]"><input required type="checkbox" checked={f.aceptaWhatsapp} onChange={set("aceptaWhatsapp")} className="mt-1 accent-[var(--accent)]" />Acepto que me escribas por WhatsApp para darle seguimiento.</label>
      <div>
        <button disabled={estado === "enviando"} className="w-full rounded-full bg-ink px-8 py-4 text-lg font-normal text-bg transition hover:bg-white disabled:opacity-60 sm:w-auto">{estado === "enviando" ? "Enviando…" : "Enviar"}</button>
        <p className="mt-3 text-sm text-mute">Enviar este formulario no cobra nada: solo me avisa para escribirte.</p>
      </div>
      {estado === "error" && <p className="text-sm text-ink" role="alert">No se pudo enviar. Escríbeme directo a <a className="underline" href={`mailto:${site.email}`}>{site.email}</a> o por <a className="underline" href={wsp}>WhatsApp</a>.</p>}
    </form>
  );
}
