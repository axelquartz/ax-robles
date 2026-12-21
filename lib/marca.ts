/**
 * Copia de la capa de marca del sistema de pedidos (ax-vaqueros: src/lib/brand.ts), para que la vista previa
 * del alta use exactamente la misma paleta que tendrá la tienda. Si cambias una, cambia la otra.
 */

type Rgb = [number, number, number];
const FONDO = "#28211B";

export function hexValido(s: string | null | undefined): string | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec((s ?? "").trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return `#${h.toUpperCase()}`;
}
const aRgb = (hex: string): Rgb => [0, 2, 4].map((i) => parseInt(hex.replace("#", "").slice(i, i + 2), 16)) as Rgb;
const aHex = ([r, g, b]: Rgb) => `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
function mezclar(hex: string, t: number): string {
  const [r, g, b] = aRgb(hex);
  const d = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  return aHex([r + (d - r) * k, g + (d - g) * k, b + (d - b) * k]);
}
function luminancia(hex: string): number {
  const [r, g, b] = aRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function paletaDesde(color: string) {
  const base = hexValido(color) ?? "#C49B6C";
  let brand = base;
  let paso = 0;
  while (contraste(brand, FONDO) < 4.5 && paso < 20) {
    paso++;
    brand = mezclar(base, paso * 0.05);
  }
  return { brand, brandLight: mezclar(brand, 0.18), brandMuted: mezclar(brand, -0.3), ajustado: brand !== base };
}

export function colorDominante(pixeles: ArrayLike<number>): string | null {
  const cubetas = new Map<string, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i + 3 < pixeles.length; i += 4) {
    const r = pixeles[i], g = pixeles[i + 1], b = pixeles[i + 2], a = pixeles[i + 3];
    if (a < 128) continue;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max < 40 || min > 225 || max - min < 40) continue;
    const k = `${r >> 5}-${g >> 5}-${b >> 5}`;
    const c = cubetas.get(k) ?? { n: 0, r: 0, g: 0, b: 0 };
    c.n++; c.r += r; c.g += g; c.b += b;
    cubetas.set(k, c);
  }
  let mejor: { n: number; r: number; g: number; b: number } | null = null;
  for (const c of cubetas.values()) if (!mejor || c.n > mejor.n) mejor = c;
  return mejor ? aHex([mejor.r / mejor.n, mejor.g / mejor.n, mejor.b / mejor.n]) : null;
}

/** Lee el color dominante de un archivo de imagen en el navegador. null si no se puede o si es blanco y negro. */
export async function colorDeLogo(archivo: File): Promise<string | null> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const lado = 64;
    const canvas = document.createElement("canvas");
    canvas.width = lado;
    canvas.height = lado;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, lado, lado);
    return colorDominante(ctx.getImageData(0, 0, lado, lado).data);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
