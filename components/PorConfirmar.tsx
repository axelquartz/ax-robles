/** Marca visible de lo que todavía no está definido (precios, plazos, pagos): se ve como "Por confirmar" hasta que se llene el dato en data/tiendas.json. */
export default function PorConfirmar({ className = "" }: { className?: string }) {
  return <span className={`inline-flex items-center rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-sm text-accent ${className}`}>Por confirmar</span>;
}
