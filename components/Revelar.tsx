"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Aparición suave al hacer scroll. Solo marca los bloques que están por debajo de la pantalla al cargar,
 * así nada visible parpadea, y sin JavaScript todo se ve normal. Las animaciones viven en globals.css.
 */
export default function Revelar() {
  const ruta = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const alto = window.innerHeight;
    const bloques = Array.from(document.querySelectorAll<HTMLElement>("main section > div > *"))
      // El primer bloque ya tiene su entrada; lo que tiene partes fijas (sticky) no se mueve.
      .filter((el) => !el.closest("main > section:first-child") && !el.matches(".sticky") && !el.querySelector(".sticky, dialog"))
      .filter((el) => el.getBoundingClientRect().top > alto * 0.92);
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).dataset.revelar = "visto";
        obs.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (const el of bloques) {
      const hermanos = el.parentElement ? Array.from(el.parentElement.children) : [];
      el.style.setProperty("--retraso", `${Math.min(hermanos.indexOf(el), 4) * 70}ms`);
      el.dataset.revelar = "";
      obs.observe(el);
    }
    return () => {
      obs.disconnect();
      for (const el of bloques) { delete el.dataset.revelar; el.style.removeProperty("--retraso"); }
    };
  }, [ruta]);
  return null;
}
