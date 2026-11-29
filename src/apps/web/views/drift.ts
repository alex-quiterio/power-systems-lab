import { REGIME_BANDS, SYSTEMS, SYSTEM_GROUPS, isSystemKey, type Forces, type Regime, type SystemKey } from "@domain";
import { DRIFT_HORIZON, DriftSession } from "@application";
import { byId, paramText, svg } from "../dom.ts";

const KNOBS: Array<[keyof Forces, string, string]> = [
  ["accumulation", "a", "α"],
  ["checks", "b", "b₀"],
  ["participation", "q", "q₀"],
  ["threat", "t", "θ"],
];
const REGIME_TEXT: Record<Regime, string> = {
  Diffuse: "Many small centres. Hard to capture, and hard to act together.",
  Plural: "Several centres balance each other.",
  Concentrating: "A few actors are pulling ahead of the rest.",
  Captured: "One actor holds most of the power.",
};
const BAND_FILL: Partial<Record<Regime, string>> = { Captured: "var(--captured)", Concentrating: "var(--check)", Plural: "var(--mandate)" };
const SERIES: Array<[keyof DriftSession["history"][number], string, number]> = [
  ["participation", "var(--mandate)", 1.8],
  ["checks", "var(--check)", 1.8],
  ["concentration", "var(--captured)", 2.6],
];

export function mountDrift() {
  const session = new DriftSession("us");
  let running = false;
  let frame = 0;

  function draw() {
    const root = byId<SVGSVGElement>("drift-chart");
    root.textContent = "";
    const L = 44, R = 10, T = 12, B = 30, W = 640, H = 300;
    const iw = W - L - R, ih = H - T - B;
    const x = (i: number) => L + (i / DRIFT_HORIZON) * iw;
    const y = (v: number) => T + (1 - v) * ih;
    for (const [lo, hi, name] of REGIME_BANDS) {
      const fill = BAND_FILL[name];
      if (!fill) continue;
      svg("rect", { x: L, y: y(hi), width: iw, height: y(lo) - y(hi), fill, opacity: 0.06 }, root);
      svg("text", { x: W - R - 6, y: y(hi) + 14, "text-anchor": "end" }, root).textContent = name;
    }
    for (const v of [0, 0.25, 0.5, 0.75, 1]) {
      svg("line", { x1: L, x2: L + iw, y1: y(v), y2: y(v), stroke: "var(--line)", "stroke-width": 1 }, root);
      svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, root).textContent = v.toFixed(2);
    }
    for (let v = 0; v <= DRIFT_HORIZON; v += 100) svg("text", { x: x(v), y: H - 10, "text-anchor": "middle" }, root).textContent = v === 0 ? "year 0" : String(v);
    const last = session.history[session.history.length - 1]!;
    for (const [key, color, width] of SERIES) {
      const d = session.history.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(h[key]).toFixed(1)}`).join(" ");
      svg("path", { d, fill: "none", stroke: color, "stroke-width": width, "stroke-linejoin": "round" }, root);
      svg("circle", { cx: x(session.year), cy: y(last[key]), r: key === "concentration" ? 4.5 : 3.5, fill: color }, root);
    }

    const strip = byId<SVGSVGElement>("strip");
    strip.textContent = "";
    const sorted = [...session.shares].sort((a, b) => b - a);
    const max = sorted[0]!;
    const bw = 640 / sorted.length;
    sorted.forEach((v, i) => {
      const h = Math.max(1.5, (v / max) * 44);
      svg("rect", { x: i * bw + 1, y: 46 - h, width: bw - 2, height: h, fill: i === 0 ? "var(--captured)" : "var(--ink)", opacity: i === 0 ? 1 : 0.55 }, strip);
    });

    const regime = session.regime;
    byId("d-state").textContent = regime;
    const holders = session.holders;
    byId("d-detail").textContent = `Year ${session.year}. Power acts like ${holders < 1.5 ? "one holder" : `${Math.round(holders)} equal holders`}. ${REGIME_TEXT[regime]}`;
  }

  function loop() {
    if (!running) return;
    session.advance(3);
    draw();
    if (session.finished) return setRunning(false);
    frame = requestAnimationFrame(loop);
  }

  function setRunning(on: boolean) {
    running = on;
    byId("run").textContent = on ? "Pause" : "Run";
    if (on) {
      if (session.finished) session.restart();
      loop();
    } else cancelAnimationFrame(frame);
  }

  function syncKnobs() {
    for (const [key, short, sym] of KNOBS) {
      byId<HTMLInputElement>(`k-${short}`).value = String(session.forces[key]);
      showKnob(short, sym, session.forces[key]);
    }
    byId<HTMLSelectElement>("preset").value = session.kind;
  }

  const preset = byId<HTMLSelectElement>("preset");
  preset.innerHTML = SYSTEM_GROUPS.map((g) => `<optgroup label="${g.title}">${g.keys.map((k) => `<option value="${k}">${SYSTEMS[k].shortName}</option>`).join("")}</optgroup>`).join("");
  preset.addEventListener("change", () => {
    if (!isSystemKey(preset.value)) return;
    setRunning(false);
    session.load(preset.value);
    syncKnobs();
    draw();
  });
  function showKnob(short: string, sym: string, v: number) {
    const p = paramText(v);
    byId(`o-${short}`).textContent = `${sym} = ${p.value}`;
    byId(`lv-${short}`).textContent = p.level.charAt(0).toUpperCase() + p.level.slice(1);
  }

  for (const [key, short, sym] of KNOBS) {
    byId<HTMLInputElement>(`k-${short}`).addEventListener("input", (e) => {
      session.forces[key] = Number((e.target as HTMLInputElement).value);
      showKnob(short, sym, session.forces[key]);
    });
  }
  byId("run").addEventListener("click", () => setRunning(!running));
  byId("step").addEventListener("click", () => {
    setRunning(false);
    if (session.finished) session.restart();
    session.advance(50);
    draw();
  });
  byId("restart").addEventListener("click", () => {
    setRunning(false);
    session.restart();
    draw();
  });

  syncKnobs();
  session.advance(300);
  draw();

  return {
    /** Load a system's preset, optionally overriding some forces, and run it. */
    load(key: SystemKey, forces: Partial<Forces> = {}) {
      setRunning(false);
      session.load(key);
      Object.assign(session.forces, forces);
      session.restart();
      syncKnobs();
      draw();
      setRunning(true);
    },
  };
}
