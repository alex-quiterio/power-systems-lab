import { REGIME_BANDS, SYSTEMS, SYSTEM_GROUPS, isSystemKey, regimeOf, type Forces, type Regime, type SystemKey } from "@domain";
import { DRIFT_HORIZON, DriftSession, type DriftEventKind } from "@application";
import { byId, escapeHtml, paramText, svg } from "../dom.ts";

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
type Series = "concentration" | "checks" | "participation";
const SERIES: Array<[Series, string, number]> = [
  ["participation", "var(--mandate)", 1.8],
  ["checks", "var(--check)", 1.8],
  ["concentration", "var(--captured)", 2.6],
];
const EVENT_COLOR: Record<DriftEventKind, string> = { shock: "var(--captured)", regime: "var(--ink)", erosion: "var(--check)", apathy: "var(--mandate)", user: "var(--command)" };
const EVENT_LABEL: Record<DriftEventKind, string> = { shock: "Shock", regime: "Regime change", erosion: "Erosion", apathy: "Apathy", user: "You" };
const L = 44, R = 10, T = 16, B = 30, W = 640, H = 300;
const IW = W - L - R, IH = H - T - B;
const X = (i: number) => L + (i / DRIFT_HORIZON) * IW;
const Y = (v: number) => T + (1 - v) * IH;
const holdersText = (h: number) => (h < 1.5 ? "one holder" : `${Math.round(h)} equal holders`);

export function mountDrift() {
  const session = new DriftSession("us");
  const root = byId<SVGSVGElement>("drift-chart");
  let running = false;
  let frame = 0;
  let hover: number | null = null;
  let pinned: number | null = null;
  let listKey = "";
  const cursorYear = () => hover ?? pinned;

  function draw() {
    root.textContent = "";
    for (const [lo, hi, name] of REGIME_BANDS) {
      const fill = BAND_FILL[name];
      if (!fill) continue;
      svg("rect", { x: L, y: Y(hi), width: IW, height: Y(lo) - Y(hi), fill, opacity: 0.06 }, root);
      svg("text", { x: W - R - 6, y: Y(hi) + 14, "text-anchor": "end" }, root).textContent = name;
    }
    for (const v of [0, 0.25, 0.5, 0.75, 1]) {
      svg("line", { x1: L, x2: L + IW, y1: Y(v), y2: Y(v), stroke: "var(--line)", "stroke-width": 1 }, root);
      svg("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end" }, root).textContent = v.toFixed(2);
    }
    for (let v = 0; v <= DRIFT_HORIZON; v += 100) svg("text", { x: X(v), y: H - 10, "text-anchor": "middle" }, root).textContent = v === 0 ? "year 0" : String(v);

    // Events: a faint guide line and a dot along the top edge, coloured by kind.
    for (const ev of session.events) {
      svg("line", { x1: X(ev.year), x2: X(ev.year), y1: T, y2: T + IH, stroke: EVENT_COLOR[ev.kind], "stroke-width": 1, "stroke-dasharray": "2 4", opacity: 0.35 }, root);
      svg("circle", { cx: X(ev.year), cy: T - 7, r: ev.kind === "shock" ? 3 : 4, fill: EVENT_COLOR[ev.kind] }, root);
    }

    const last = session.history[session.history.length - 1]!;
    for (const [key, color, width] of SERIES) {
      const d = session.history.map((h, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(h[key]).toFixed(1)}`).join(" ");
      svg("path", { d, fill: "none", stroke: color, "stroke-width": width, "stroke-linejoin": "round" }, root);
      svg("circle", { cx: X(session.year), cy: Y(last[key]), r: key === "concentration" ? 4.5 : 3.5, fill: color }, root);
    }

    const cy = cursorYear();
    if (cy !== null) drawCursor(cy);
    drawStrip(cy ?? session.year);
    drawStatus(cy);
    drawEvents(cy);
  }

  function drawCursor(year: number) {
    const h = session.history[year];
    if (!h) return;
    const cx = X(year);
    svg("line", { x1: cx, x2: cx, y1: T, y2: T + IH, stroke: "var(--ink)", "stroke-width": 1, opacity: pinned === year ? 0.9 : 0.5 }, root);
    for (const [key, color] of SERIES) svg("circle", { cx, cy: Y(h[key]), r: 4, fill: "var(--surface)", stroke: color, "stroke-width": 2 }, root);
    const evs = session.events.filter((e) => e.year === year);
    const lines = [
      `Year ${year}${pinned === year ? " · pinned" : ""}`,
      `Concentration ${h.concentration.toFixed(2)} · ${regimeOf(h.concentration)}`,
      `Checks ${h.checks.toFixed(2)} · Participation ${h.participation.toFixed(2)}`,
      `Acts like ${holdersText(session.holdersAt(year))}`,
      ...evs.map((e) => `${EVENT_LABEL[e.kind]}: ${e.title.length > 34 ? `${e.title.slice(0, 33)}…` : e.title}`),
    ];
    const bw = 240;
    const bh = 12 + lines.length * 15;
    const bx = cx + 12 + bw > W - R ? cx - 12 - bw : cx + 12;
    const by = T + 4;
    const g = svg("g", {}, root);
    svg("rect", { x: bx, y: by, width: bw, height: bh, rx: 6, fill: "var(--surface)", stroke: "var(--line)", opacity: 0.97 }, g);
    lines.forEach((t, i) => {
      svg("text", { x: bx + 10, y: by + 17 + i * 15, class: i === 0 ? "tip-head" : "tip-line" }, g).textContent = t;
    });
  }

  function drawStrip(year: number) {
    const strip = byId<SVGSVGElement>("strip");
    strip.textContent = "";
    const sorted = [...(session.snapshots[year] ?? session.shares)].sort((a, b) => b - a);
    const max = sorted[0]!;
    const bw = 640 / sorted.length;
    sorted.forEach((v, i) => {
      const h = Math.max(1.5, (v / max) * 44);
      svg("rect", { x: i * bw + 1, y: 46 - h, width: bw - 2, height: h, fill: i === 0 ? "var(--captured)" : "var(--ink)", opacity: i === 0 ? 1 : 0.55 }, strip);
    });
    byId("strip-label").textContent =
      year === session.year ? `Who holds power now, largest first (largest: ${Math.round(max * 100)}%)` : `Who held power in year ${year}, largest first (largest: ${Math.round(max * 100)}%)`;
  }

  function drawStatus(cy: number | null) {
    const year = cy ?? session.year;
    const regime = regimeOf(session.history[year]!.concentration);
    byId("d-state").textContent = regime;
    const when = cy !== null && cy !== session.year ? `At year ${year} of ${session.year}` : `Year ${year}`;
    byId("d-detail").textContent = `${when}. Power acts like ${holdersText(session.holdersAt(year))}. ${REGIME_TEXT[regime]}`;
  }

  function drawEvents(cy: number | null) {
    const key = `${session.kind}|${session.events.length}|${session.events.at(-1)?.title ?? ""}|${cy}`;
    if (key === listKey) return;
    listKey = key;
    const list = byId("d-events");
    if (!session.events.length) {
      list.innerHTML = `<li class="empty">Nothing notable yet. Run the model, or move a slider mid-run to intervene.</li>`;
      return;
    }
    list.innerHTML = session.events
      .map(
        (e, i) =>
          `<li><button type="button" data-i="${i}" class="${e.year === cy ? "on" : ""}"><span class="ev-dot" style="background:${EVENT_COLOR[e.kind]}"></span><span class="ev-year">${e.year}</span><span class="ev-body"><b>${escapeHtml(e.title)}</b><span>${escapeHtml(e.text)}</span></span></button></li>`,
      )
      .join("");
    list.querySelectorAll<HTMLButtonElement>("button[data-i]").forEach((b) =>
      b.addEventListener("click", () => {
        pinned = session.events[Number(b.dataset.i)]!.year;
        draw();
      }),
    );
    const on = list.querySelector<HTMLElement>("button.on");
    if (on) list.scrollTop = on.offsetTop - list.offsetTop - 40;
  }

  // Reading the chart: hover, click to pin, arrow keys to step. Snaps to an event within 4 years.
  function yearAt(ev: MouseEvent): number | null {
    const m = root.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    if (p.x < L - 6 || p.x > L + IW + 6) return null;
    const year = Math.max(0, Math.min(session.year, Math.round(((p.x - L) / IW) * DRIFT_HORIZON)));
    const near = session.events.find((e) => Math.abs(e.year - year) <= 4);
    return near ? near.year : year;
  }
  root.addEventListener("pointermove", (ev) => {
    const y = yearAt(ev);
    if (y === hover) return;
    hover = y;
    if (!running) draw();
  });
  root.addEventListener("pointerleave", () => {
    hover = null;
    if (!running) draw();
  });
  root.addEventListener("click", (ev) => {
    const y = yearAt(ev);
    pinned = y === null || pinned === y ? null : y;
    if (!running) draw();
  });
  root.addEventListener("keydown", (ev) => {
    const step = ev.shiftKey ? 10 : 1;
    const base = pinned ?? session.year;
    if (ev.key === "ArrowLeft") pinned = Math.max(0, base - step);
    else if (ev.key === "ArrowRight") pinned = Math.min(session.year, base + step);
    else if (ev.key === "Home") pinned = 0;
    else if (ev.key === "End") pinned = session.year;
    else if (ev.key === "Escape") pinned = null;
    else return;
    ev.preventDefault();
    draw();
  });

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
      pinned = null;
      loop();
    } else {
      cancelAnimationFrame(frame);
      draw();
    }
  }

  function showKnob(short: string, sym: string, v: number) {
    const p = paramText(v);
    byId(`o-${short}`).textContent = `${sym} = ${p.value}`;
    byId(`lv-${short}`).textContent = p.level.charAt(0).toUpperCase() + p.level.slice(1);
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
    pinned = null;
    syncKnobs();
    draw();
  });

  for (const [key, short, sym] of KNOBS) {
    byId<HTMLInputElement>(`k-${short}`).addEventListener("input", (e) => {
      session.setForce(key, Number((e.target as HTMLInputElement).value));
      showKnob(short, sym, session.forces[key]);
      if (!running) draw();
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
    pinned = null;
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
      pinned = null;
      syncKnobs();
      draw();
      setRunning(true);
    },
  };
}
