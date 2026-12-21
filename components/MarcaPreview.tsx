/* eslint-disable @next/next/no-img-element */
import { paletaDesde } from "@/lib/marca";

/**
 * Vista previa del encabezado de la tienda con la marca del restaurante: mismos fondos y la misma
 * paleta que calcula el sistema de pedidos. Los productos son de ejemplo; los tuyos salen de tu menú.
 */
export default function MarcaPreview({ nombre, logo, color }: { nombre: string; logo: string | null; color: string }) {
  const p = paletaDesde(color);
  return (
    <div className="overflow-hidden rounded-3xl border border-line" style={{ background: "#14100D", color: "#F2EADD" }} aria-label="Vista previa de tu tienda">
      <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "#352D25" }}>
        {logo ? <img src={logo} alt={nombre || "Tu logo"} className="h-8 w-auto max-w-[10rem] object-contain" /> : <span className="text-lg" style={{ fontWeight: 700 }}>{nombre || "Tu negocio"}</span>}
        <span className="rounded-full px-3 py-1 text-xs" style={{ background: p.brand, color: "#14100D", fontWeight: 600 }}>Abierto</span>
      </div>
      <div className="space-y-3 p-4">
        {["Combo de la casa", "Especial del día"].map((t, i) => (
          <div key={t} className="flex items-center justify-between rounded-2xl p-3" style={{ background: "#1D1814" }}>
            <div>
              <div className="text-sm">{t}</div>
              <div className="text-sm" style={{ color: p.brand, fontWeight: 600 }}>${i ? 129 : 189}</div>
            </div>
            <span className="rounded-lg px-3 py-1.5 text-xs" style={{ background: p.brand, color: "#14100D", fontWeight: 600 }}>Agregar</span>
          </div>
        ))}
        <div className="rounded-xl py-3 text-center text-sm" style={{ background: p.brand, color: "#14100D", fontWeight: 600 }}>Ver mi pedido</div>
      </div>
      {p.ajustado && <p className="px-4 pb-3 text-xs" style={{ color: "#B4A691" }}>Aclaramos un poco tu color para que se lea sobre el fondo oscuro.</p>}
    </div>
  );
}
