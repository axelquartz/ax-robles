/** Preguntas frecuentes sin JavaScript: <details> abre y cierra solo. Las que siguen pendientes de respuesta no se muestran. */
export default function Faq({ items }: { items: { q: string; r: string; pendiente?: boolean }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.filter((x) => !x.pendiente && x.r).map((x) => (
        <details key={x.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg text-ink marker:hidden [&::-webkit-details-marker]:hidden">
            {x.q}
            <span aria-hidden="true" className="mt-1 shrink-0 text-accent transition group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <p className="mt-3 max-w-3xl text-mute">{x.r}</p>
        </details>
      ))}
    </div>
  );
}
