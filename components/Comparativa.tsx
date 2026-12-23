/**
 * WhatsApp, apps de reparto y Pedidos Directos, lado a lado. Las preguntas van en la primera columna, en palabras del dueño del restaurante.
 * En pantalla ancha es una tabla; en celular cada pregunta es una tarjeta con las tres respuestas, sin desplazamiento horizontal.
 * La columna de Pedidos Directos se destaca; las demás no se disminuyen ni se exageran.
 */
export default function Comparativa({ cols, filas }: { cols: string[]; filas: string[][] }) {
  const [, ...opciones] = cols;
  return (
    <>
      {/* Pantalla ancha */}
      <div className="mt-12 hidden overflow-hidden rounded-3xl border border-line bg-bg md:block">
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">Comparación entre WhatsApp a mano, apps de reparto y Pedidos Directos</caption>
          <thead>
            <tr className="border-b border-line text-sm text-mute">
              <th scope="col" className="w-[22%] p-5 font-normal"><span className="sr-only">Pregunta</span></th>
              {opciones.map((c, i) => <th key={c} scope="col" className={`p-5 font-normal ${i === opciones.length - 1 ? "bg-surface text-base text-accent" : ""}`}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {filas.map(([pregunta, ...resp]) => (
              <tr key={pregunta} className="border-b border-line align-top last:border-0">
                <th scope="row" className="p-5 text-[15px] font-normal text-ink">{pregunta}</th>
                {resp.map((r, i) => <td key={i} className={`p-5 text-[15px] leading-relaxed ${i === resp.length - 1 ? "bg-surface text-ink" : "text-mute"}`}>{r}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Celular: una tarjeta por pregunta */}
      <ul className="mt-10 grid gap-4 md:hidden">
        {filas.map(([pregunta, ...resp]) => (
          <li key={pregunta} className="rounded-3xl border border-line bg-bg p-5">
            <h3 className="text-lg leading-snug">{pregunta}</h3>
            <dl className="mt-4 space-y-3 text-[15px]">
              {resp.map((r, i) => {
                const propio = i === resp.length - 1;
                return (
                  <div key={i} className={propio ? "rounded-2xl border border-accent/50 bg-surface p-3" : "px-3"}>
                    <dt className={`text-xs uppercase tracking-wide ${propio ? "text-accent" : "text-mute"}`}>{opciones[i]}</dt>
                    <dd className={`mt-1 ${propio ? "text-ink" : "text-mute"}`}>{r}</dd>
                  </div>
                );
              })}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
