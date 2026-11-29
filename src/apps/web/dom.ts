const SVG_NS = "http://www.w3.org/2000/svg";

export function byId<T extends HTMLElement | SVGElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as unknown as T;
}

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent?.appendChild(el);
  return el;
}

export const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A 0–100 slider value shown as a 0–1 model parameter with a plain-word level. */
export function paramText(v: number): { value: string; level: string } {
  const x = v / 100;
  const level = x < 0.2 ? "very low" : x < 0.4 ? "low" : x < 0.6 ? "moderate" : x < 0.8 ? "high" : "very high";
  return { value: x.toFixed(2), level };
}
