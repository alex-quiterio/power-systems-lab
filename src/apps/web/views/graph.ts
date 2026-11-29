import { displayName, statusOf, type EdgeKind, type Network, type NodeStatus, type PowerNode, type PowerSystem } from "@domain";
import type { StrikeResult } from "@application";
import { prefersReducedMotion, svg } from "../dom.ts";

const EDGE_COLOR: Record<EdgeKind, string> = { command: "var(--command)", mandate: "var(--mandate)", check: "var(--check)" };
const EDGE_DASH: Record<EdgeKind, string> = { command: "none", mandate: "2 4", check: "7 4" };
const radiusOf = (n: PowerNode) => n.radius ?? (n.core ? 17 : n.label ? 15 : 11);

export const STATUS_TEXT: Record<NodeStatus, string> = {
  working: "working",
  captured: "captured",
  offline: "knocked out",
  stalled: "stalled, cut off from any source of authority",
};

export interface GraphHandlers {
  onStrike(id: string): void;
  onInspect(node: PowerNode, status: NodeStatus): void;
}

export interface GraphOptions {
  /** Replay the capture waves one after another. */
  animate: boolean;
  /** Moving dots along every live link. */
  flow: boolean;
  /** Prefix for element ids, so several graphs can share a page. */
  idPrefix?: string;
}

function drawMarkers(root: SVGSVGElement) {
  const defs = svg("defs", {}, root);
  for (const [kind, color] of Object.entries(EDGE_COLOR) as Array<[EdgeKind, string]>) {
    for (const bad of [false, true]) {
      const marker = svg("marker", { id: `mk-${kind}${bad ? "-bad" : ""}`, viewBox: "0 0 10 10", refX: kind === "check" ? 5 : 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      const fill = bad ? "var(--captured)" : color;
      if (kind === "check") svg("rect", { x: 4, y: 0, width: 2.2, height: 10, fill }, marker);
      else svg("path", { d: "M0 0 L10 5 L0 10 Z", fill }, marker);
    }
  }
}

/** Everything a node's influence reaches: down its command and mandate links, plus the checks those nodes apply. */
function reachFrom(net: Network, origin: string, blocked: ReadonlySet<string>): { nodes: Set<string>; edges: Set<number> } {
  const nodes = new Set([origin]);
  const edges = new Set<number>();
  const queue = [origin];
  while (queue.length) {
    const id = queue.shift() as string;
    net.edges.forEach((e, i) => {
      if (e.from !== id || blocked.has(e.to)) return;
      edges.add(i);
      if (e.kind === "check") {
        nodes.add(e.to);
        return;
      }
      if (!nodes.has(e.to)) {
        nodes.add(e.to);
        queue.push(e.to);
      }
    });
  }
  return { nodes, edges };
}

/** Draw the network, with optional flow particles and influence highlighting on hover. */
export function drawGraph(root: SVGSVGElement, system: PowerSystem, result: StrikeResult, seeds: ReadonlySet<string>, opts: GraphOptions, handlers: GraphHandlers) {
  const { network, outcome } = result;
  root.textContent = "";
  root.classList.remove("focusing");
  root.setAttribute("viewBox", `0 0 800 ${system.height ?? 500}`);
  const smallLabels = network.nodes.length > 30;
  drawMarkers(root);
  for (const [y, text] of system.rows) svg("text", { x: 12, y: y < 60 ? y : y - 26, class: "rowlbl" }, root).textContent = text;

  const motion = !prefersReducedMotion();
  const density = network.edges.length > 100 ? 0.2 : network.edges.length > 60 ? 0.38 : 0.62;
  const edgeLayer = svg("g", {}, root);
  const particleLayer = svg("g", {}, root);
  const edgeEls: SVGPathElement[] = [];
  const particleEls: SVGCircleElement[][] = [];

  network.edges.forEach((e, idx) => {
    const a = network.byId.get(e.from)!;
    const b = network.byId.get(e.to)!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const bend = (e.kind === "check" ? 0.16 : 0.07) * len;
    const mx = (a.x + b.x) / 2 - (dy / len) * bend;
    const my = (a.y + b.y) / 2 + (dx / len) * bend;
    const t1 = Math.hypot(mx - a.x, my - a.y);
    const t2 = Math.hypot(b.x - mx, b.y - my);
    const sx = a.x + ((mx - a.x) / t1) * radiusOf(a);
    const sy = a.y + ((my - a.y) / t1) * radiusOf(a);
    const ex = b.x - ((b.x - mx) / t2) * (radiusOf(b) + 3);
    const ey = b.y - ((b.y - my) / t2) * (radiusOf(b) + 3);
    const bad = outcome.captured.has(e.from);
    const dead = outcome.offline.has(e.from) || outcome.offline.has(e.to);
    const live = !dead && (outcome.working.has(e.from) || bad);
    const d = `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    const id = `${opts.idPrefix ?? "g"}-edge-${idx}`;
    edgeEls.push(
      svg("path", {
        id,
        d,
        class: "edge",
        stroke: bad ? "var(--captured)" : EDGE_COLOR[e.kind],
        "stroke-width": (1 + e.weight * 1.6).toFixed(2),
        "stroke-dasharray": EDGE_DASH[e.kind],
        "marker-end": `url(#mk-${e.kind}${bad ? "-bad" : ""})`,
        opacity: dead ? 0.1 : e.informal ? 0.85 : density,
      }, edgeLayer),
    );

    // Flow: dots travel from source to target. Heavier links move faster and carry more.
    const dots: SVGCircleElement[] = [];
    if (opts.flow && motion && live) {
      const count = e.weight >= 0.6 ? 2 : 1;
      const seconds = (len / 90) * (1.6 / (0.4 + e.weight));
      for (let k = 0; k < count; k++) {
        const dot = svg("circle", { r: bad ? 3 : 2.4, fill: bad ? "var(--captured)" : EDGE_COLOR[e.kind], class: "particle", opacity: e.kind === "check" ? 0.8 : 0.9 }, particleLayer);
        const anim = svg("animateMotion", { dur: `${seconds.toFixed(2)}s`, repeatCount: "indefinite", begin: `${(-((idx * 0.37 + k / count) % 1) * seconds).toFixed(2)}s`, calcMode: "linear" }, dot);
        svg("mpath", { href: `#${id}` }, anim);
        dots.push(dot);
      }
    }
    particleEls.push(dots);
  });

  const waveOf = new Map<string, number>();
  outcome.waves.forEach((wave, i) => wave.forEach((id) => waveOf.set(id, i + 1)));
  const nodeLayer = svg("g", {}, root);
  const nodeEls = new Map<string, SVGGElement>();

  const focus = (origin: string | null) => {
    nodeEls.forEach((g) => g.classList.remove("reach", "origin"));
    edgeEls.forEach((p) => p.classList.remove("reach"));
    particleEls.forEach((ds) => ds.forEach((d) => d.classList.remove("reach")));
    if (!origin) {
      root.classList.remove("focusing");
      return;
    }
    const reach = reachFrom(network, origin, outcome.offline);
    root.classList.add("focusing");
    reach.nodes.forEach((id) => nodeEls.get(id)?.classList.add("reach"));
    nodeEls.get(origin)?.classList.add("origin");
    reach.edges.forEach((i) => {
      edgeEls[i]?.classList.add("reach");
      particleEls[i]?.forEach((d) => d.classList.add("reach"));
    });
  };

  for (const n of network.nodes) {
    const status = statusOf(outcome, n.id);
    const name = displayName(system, n);
    const g = svg("g", { class: "node", tabindex: 0, role: "button", "aria-label": `${name}: ${STATUS_TEXT[status]}` }, nodeLayer);
    nodeEls.set(n.id, g);
    const r = radiusOf(n);
    const ring = svg("circle", { cx: n.x, cy: n.y, r, class: "ring" }, g);
    const fill = status === "captured" ? "var(--captured)" : status === "working" ? (n.informal ? "var(--surface-2)" : "var(--surface)") : "var(--bg)";
    const stroke = status === "captured" ? "var(--captured)" : status === "working" ? (n.informal ? "var(--captured)" : "var(--ink)") : "var(--offline)";
    const dash = status === "offline" ? "3 3" : status === "stalled" ? "1 3" : n.informal ? "4 2" : "none";
    svg("circle", { cx: n.x, cy: n.y, r, class: "body", fill, stroke, "stroke-dasharray": dash }, g);
    if (n.core && status !== "captured") svg("circle", { cx: n.x, cy: n.y, r: 5, fill: status === "working" ? "var(--ink)" : "var(--offline)" }, g);
    if (status === "offline") svg("path", { d: `M${n.x - 6} ${n.y - 6} L${n.x + 6} ${n.y + 6} M${n.x + 6} ${n.y - 6} L${n.x - 6} ${n.y + 6}`, stroke: "var(--offline)", "stroke-width": 2 }, g);
    if (n.label) {
      const t = svg("text", { x: n.x, y: n.y + r + (smallLabels ? 13 : 16), "text-anchor": "middle", class: smallLabels ? "lbl sm" : "lbl" }, g);
      t.textContent = n.label;
      if (status !== "working") t.setAttribute("opacity", "0.6");
    }
    g.addEventListener("click", () => handlers.onStrike(n.id));
    g.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        handlers.onStrike(n.id);
      }
    });
    const inspect = () => {
      handlers.onInspect(n, status);
      focus(n.id);
    };
    g.addEventListener("mouseenter", inspect);
    g.addEventListener("focus", inspect);
    g.addEventListener("mouseleave", () => focus(null));
    g.addEventListener("blur", () => focus(null));

    const wave = waveOf.get(n.id);
    if (opts.animate && motion && wave) {
      g.style.opacity = "0";
      setTimeout(() => {
        g.style.transition = "opacity .25s";
        g.style.opacity = "";
        ring.classList.add("on");
      }, wave * 260);
    } else if (opts.animate && motion && seeds.has(n.id)) ring.classList.add("on");
  }
}
