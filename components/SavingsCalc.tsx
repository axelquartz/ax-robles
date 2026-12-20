"use client";
import { useState } from "react";
import site from "@/data/site.json";
import data from "@/data/planes.json";

const mx = (n: number) => `${n < 0 ? "-" : ""}${Math.abs(Math.round(n)).toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })}`;

function Slider({ id, label, value, min, max, step, fmt, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; fmt: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="text-mute">{label}</label>
        <output htmlFor={id} className="text-base font-normal text-ink tabular-nums">{fmt(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-[var(--accent)]" />
    </div>
  );
}

/** Ahorro NETO: solo cuentan los pedidos que pasan a tu canal propio, y se descuentan la mensualidad del plan y la tarifa de la pasarela. Sin IVA. */
export default function SavingsCalc() {
  const [pedidos, setPedidos] = useState(200);
  const [ticket, setTicket] = useState(150);
  const [comision, setComision] = useState(25);
  const [migra, setMigra] = useState(30);
  const [planId, setPlanId] = useState("recoger");
  const plan = data.planes.find((p) => p.id === planId) ?? data.planes[0];

  const ventas = pedidos * ticket;
  const hoy = ventas * (comision / 100);
  const pasan = ventas * (migra / 100);
  const bruto = pasan * (Math.max(0, comision - data.comisionTarjetaPct) / 100);
  const neto = bruto - plan.mensualidad;
  const msg = `Hola, hice el cálculo en tu sitio: con ${pedidos} pedidos al mes por apps, ticket de ${mx(ticket)}, ${comision}% de comisión y ${migra}% de pedidos pasando a mi canal, el plan ${plan.nombre} me dejaría unos ${mx(neto)} netos al mes. Quiero platicar.`;

  return (
    <div className="console-in w-full max-w-md rounded-3xl border border-line bg-surface/80 p-6 shadow-[0_40px_120px_-40px_rgba(240,184,107,.3)] backdrop-blur sm:p-8">
      <h2 className="text-2xl leading-tight sm:text-3xl">¿Cuánto podrías recuperar cada mes?</h2>
      <div className="mt-6 grid grid-cols-3 gap-2" role="group" aria-label="Plan">
        {data.planes.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === planId} onClick={() => setPlanId(p.id)} className={`rounded-xl border px-2 py-2 text-xs transition sm:text-sm ${p.id === planId ? "border-accent text-accent" : "border-line text-mute hover:border-mute"}`}>
            {p.nombre}<span className="block text-[11px] text-mute">{mx(p.mensualidad)}/mes</span>
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-5">
        <Slider id="c-pedidos" label="Pedidos al mes por apps" value={pedidos} min={30} max={1500} step={10} fmt={(n) => n.toLocaleString("es-MX")} onChange={setPedidos} />
        <Slider id="c-ticket" label="Ticket promedio" value={ticket} min={60} max={600} step={10} fmt={mx} onChange={setTicket} />
        <Slider id="c-comision" label="Comisión que te cobra la app" value={comision} min={10} max={40} step={1} fmt={(n) => `${n}%`} onChange={setComision} />
        <Slider id="c-migra" label="Pedidos que pasan a tu canal propio" value={migra} min={10} max={80} step={5} fmt={(n) => `${n}%`} onChange={setMigra} />
      </div>
      <div className="mt-8 border-t border-line pt-6">
        <div className="text-sm text-mute">Ahorro neto estimado con el plan {plan.nombre}</div>
        <div className={`mt-1 text-5xl font-display font-light tracking-tight tabular-nums sm:text-6xl ${neto > 0 ? "text-accent" : "text-mute"}`} aria-live="polite">{mx(neto)}</div>
        <div className="mt-1 text-mute">{neto > 0 ? <>al mes, <span className="text-ink tabular-nums">{mx(neto * 12)}</span> al año.</> : "al mes: con estos números aún no cubre la mensualidad. Prueba otro plan o más pedidos."}</div>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-mute">Hoy pagas a las apps</dt><dd className="tabular-nums">{mx(hoy)}/mes</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-mute">Comisión que dejas de pagar, menos {data.comisionTarjetaPct}% de tarjeta</dt><dd className="tabular-nums">{mx(bruto)}/mes</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-mute">Mensualidad (+ IVA)</dt><dd className="tabular-nums">-{mx(plan.mensualidad)}/mes</dd></div>
        </dl>
      </div>
      <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`} className="mt-7 flex w-full items-center justify-center rounded-full bg-ink px-6 py-3 text-[15px] font-normal text-bg transition hover:bg-white">Quiero platicar mi caso</a>
      <p className="mt-4 text-xs leading-relaxed text-mute">Estimación, no una promesa: solo cuentan los pedidos que pasen a tu canal propio. No cobro nada por pedido y la mensualidad de los primeros {data.pruebaGratisDias} días es gratis (la entrada se paga al contratar). Cifras sin IVA.</p>
    </div>
  );
}
