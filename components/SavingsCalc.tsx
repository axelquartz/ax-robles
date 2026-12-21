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

type Inicial = { pedidos?: number; ticket?: number; comision?: number; migra?: number; plan?: string };

// Tarifa de Mercado Pago por pago con tarjeta: porcentaje + cuota fija, más IVA (datos en data/planes.json).
const mp = data.tarifaMercadoPago;
const tarifaMp = (ticket: number) => (ticket * (mp.pct / 100) + mp.fijo) * (1 + mp.ivaPct / 100);

/** Ahorro NETO: solo cuentan los pedidos que pasan a tu canal propio, y se descuentan la mensualidad del plan (IVA incluido) y la tarifa de Mercado Pago de cada pedido.
 *  `inicial` cambia los valores de arranque (por ejemplo, en /pedidos arranca con 300 pedidos). */
export default function SavingsCalc({ inicial = {} }: { inicial?: Inicial }) {
  const [pedidos, setPedidos] = useState(inicial.pedidos ?? 200);
  const [ticket, setTicket] = useState(inicial.ticket ?? 200);
  const [comision, setComision] = useState(inicial.comision ?? 25);
  const [migra, setMigra] = useState(inicial.migra ?? 30);
  const [planId, setPlanId] = useState(inicial.plan ?? "entrega");
  // Opciones de precio del plan: normal y, mientras haya lugares, fundador.
  const base = data.planes.find((p) => p.id === "entrega") ?? data.planes[0];
  const opciones = [
    { id: "entrega", nombre: base.nombre, mensualidad: base.mensualidad },
    ...(data.fundadores.lugares > 0 ? [{ id: "fundador", nombre: "Precio fundador", mensualidad: data.fundadores.mensualidad }] : []),
  ];
  const plan = opciones.find((p) => p.id === planId) ?? opciones[0];

  const ventas = pedidos * ticket;
  const hoy = ventas * (comision / 100);
  // Por cada pedido que pasa a tu link: dejas de pagar la comisión de la app y Mercado Pago cobra su tarifa.
  const ahorroPorPedido = Math.max(0, ticket * (comision / 100) - tarifaMp(ticket));
  const bruto = pedidos * (migra / 100) * ahorroPorPedido;
  const neto = bruto - plan.mensualidad;
  // Punto de equilibrio: cuántos pedidos directos al mes cubren la mensualidad con este ticket y esta comisión.
  const equilibrio = ahorroPorPedido > 0 ? Math.ceil(plan.mensualidad / ahorroPorPedido) : null;
  const msg = `Hola, hice el cálculo en tu sitio: con ${pedidos} pedidos al mes por apps, ticket de ${mx(ticket)}, ${comision}% de comisión y ${migra}% de pedidos pasando a mi canal, ${plan.nombre} (${mx(plan.mensualidad)} al mes) me dejaría unos ${mx(neto)} netos al mes. Quiero platicar.`;

  return (
    <div className="console-in w-full max-w-md rounded-3xl border border-line bg-surface/80 p-6 shadow-[0_40px_120px_-40px_rgba(240,184,107,.3)] backdrop-blur sm:p-8">
      <h2 className="text-2xl leading-tight sm:text-3xl">¿Cuánto podrías recuperar cada mes?</h2>
      <div className={`mt-6 grid gap-2 ${opciones.length > 1 ? "grid-cols-2" : "grid-cols-1"}`} role="group" aria-label="Precio">
        {opciones.map((p) => (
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
        <div className="text-sm text-mute">Ahorro neto estimado con {plan.nombre}</div>
        <div className={`mt-1 text-5xl font-display font-light tracking-tight tabular-nums sm:text-6xl ${neto > 0 ? "text-accent" : "text-mute"}`} aria-live="polite">{mx(neto)}</div>
        <div className="mt-1 text-mute">{neto > 0 ? <>al mes, <span className="text-ink tabular-nums">{mx(neto * 12)}</span> al año.</> : "al mes: con estos números el ahorro en comisiones aún no cubre la mensualidad. El orden de tus pedidos de WhatsApp no entra en esta cuenta."}</div>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-mute">Hoy pagas a las apps</dt><dd className="tabular-nums">{mx(hoy)}/mes</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-mute">Comisión que dejas de pagar, menos la tarifa de Mercado Pago</dt><dd className="tabular-nums">{mx(bruto)}/mes</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-mute">Mensualidad (IVA incluido)</dt><dd className="tabular-nums">-{mx(plan.mensualidad)}/mes</dd></div>
        </dl>
        {equilibrio !== null && (
          <p className="mt-4 rounded-2xl border border-line bg-bg/60 px-4 py-3 text-sm text-mute">
            La mensualidad se paga con <span className="text-ink tabular-nums">{equilibrio.toLocaleString("es-MX")} pedidos directos al mes</span>
            {equilibrio < 30 ? <>, menos de uno al día</> : Math.round(equilibrio / 30) === 1 ? <>, más o menos <span className="text-ink">uno al día</span></> : <>, unos <span className="text-ink tabular-nums">{Math.round(equilibrio / 30)} al día</span></>}. Cada pedido directo te ahorra unos <span className="text-ink tabular-nums">{mx(ahorroPorPedido)}</span>.
          </p>
        )}
      </div>
      <a href="/empezar?plan=entrega" className="mt-7 flex w-full items-center justify-center rounded-full bg-ink px-6 py-3 text-[15px] font-normal text-bg transition hover:bg-white">Empezar gratis</a>
      <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`} className="mt-3 block text-center text-sm text-mute underline-offset-4 transition hover:text-ink hover:underline">Mandarme este cálculo por WhatsApp</a>
      <p className="mt-4 text-xs leading-relaxed text-mute">Estimación, no una promesa: solo cuentan los pedidos que pasen a tu canal propio. No cobro comisión por pedido, no hay entrada y los primeros {data.pruebaGratisDias} días son gratis. La tarifa de Mercado Pago se calcula como {mp.pct}% + ${mp.fijo} por pago, más IVA ({mp.plazo}); la cobra Mercado Pago, no yo, y es menor si recibes tu dinero en más días. El precio de fundador es para los primeros {data.fundadores.cupo}, {data.fundadores.condicion}. Precios con IVA incluido.</p>
    </div>
  );
}
