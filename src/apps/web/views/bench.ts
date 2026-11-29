import { SYSTEMS, SYSTEM_GROUPS, groupOf, SYSTEM_ORDER, displayName, isSystemKey, type NodeStatus, type PowerNode, type SystemKey } from "@domain";
import { evaluateStrike, rankWeakPoints, type StrikeMode } from "@application";
import { preferences } from "@infrastructure";
import { byId, escapeHtml, prefersReducedMotion } from "../dom.ts";
import { drawGraph } from "./graph.ts";
import { renderRecord } from "./record.ts";

const WEAK_EMPTY = '<p class="empty">Tries every node one at a time, in the current mode, and ranks how much of the system each one takes down.</p>';
const STATUS_LABEL: Record<NodeStatus, string> = {
  working: "Working",
  captured: "Captured",
  offline: "Knocked out",
  stalled: "Stalled: no healthy source of orders or mandate reaches it",
};

interface BenchState {
  system: SystemKey;
  mode: StrikeMode;
  norm: number;
  informal: boolean;
  captured: Set<string>;
  offline: Set<string>;
}

export function mountBench() {
  const saved = preferences.get("psl-sys");
  const state: BenchState = { system: isSystemKey(saved) ? saved : "nk", mode: "capture", norm: 1, informal: false, captured: new Set(), offline: new Set() };
  const informalBox = byId<HTMLInputElement>("informal");

  const clearStrikes = () => {
    state.captured.clear();
    state.offline.clear();
  };

  for (const group of SYSTEM_GROUPS) {
    const wrap = document.createElement("div");
    wrap.className = "tab-group";
    const title = document.createElement("span");
    title.className = "eyebrow";
    title.textContent = group.title;
    title.title = group.blurb;
    const row = document.createElement("div");
    row.className = "tabs";
    row.setAttribute("role", "tablist");
    row.setAttribute("aria-label", group.title);
    for (const key of group.keys) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.id = `tab-${key}`;
      b.textContent = SYSTEMS[key].shortName;
      b.addEventListener("click", () => {
        state.system = key;
        preferences.set("psl-sys", key);
        clearStrikes();
        state.informal = false;
        informalBox.checked = false;
        byId("weak").innerHTML = WEAK_EMPTY;
        render({ systemChanged: true });
      });
      row.appendChild(b);
    }
    wrap.append(title, row);
    byId("tabs").appendChild(wrap);
  }

  const flowBox = byId<HTMLInputElement>("flow");
  flowBox.checked = !prefersReducedMotion() && preferences.get("psl-flow") !== "off";
  flowBox.addEventListener("change", () => {
    preferences.set("psl-flow", flowBox.checked ? "on" : "off");
    render();
  });

  document.querySelectorAll<HTMLButtonElement>(".seg button").forEach((b) =>
    b.addEventListener("click", () => {
      state.mode = b.dataset.mode === "knockout" ? "knockout" : "capture";
      document.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      byId("hint").textContent = state.mode === "capture" ? "Click a node to capture it." : "Click a node to knock it out.";
    }),
  );
  byId<HTMLInputElement>("norm").addEventListener("input", (e) => {
    const v = (e.target as HTMLInputElement).value;
    state.norm = Number(v) / 100;
    byId("norm-out").textContent = `λ = ${(Number(v) / 100).toFixed(2)}`;
    render();
  });
  informalBox.addEventListener("change", () => {
    state.informal = informalBox.checked;
    render();
  });
  byId("reset").addEventListener("click", () => {
    clearStrikes();
    render();
  });
  byId("rank").addEventListener("click", showWeakPoints);

  function strike(id: string) {
    const [target, other] = state.mode === "capture" ? [state.captured, state.offline] : [state.offline, state.captured];
    if (target.has(id)) target.delete(id);
    else {
      target.add(id);
      other.delete(id);
    }
    render({ animate: true });
  }

  function inspect(node: PowerNode, status: NodeStatus) {
    const sys = SYSTEMS[state.system];
    const traits = [`Independence ${Math.round(node.independence * 100)}%`, node.autonomous ? "can act on its own" : "", node.core ? "part of the decision core" : ""].filter(Boolean).join(", ");
    byId("nodeinfo").innerHTML = `<h3>${escapeHtml(displayName(sys, node))}${node.informal ? ' <span class="pill bad">informal</span>' : ""}</h3><p>${escapeHtml(node.description)}</p><p class="muted">${STATUS_LABEL[status]}. ${traits}.</p>`;
  }

  function render(opts: { systemChanged?: boolean; animate?: boolean } = {}) {
    const sys = SYSTEMS[state.system];
    for (const key of SYSTEM_ORDER) byId(`tab-${key}`).setAttribute("aria-selected", String(key === state.system));
    const hasInformal = sys.nodes.some((n) => n.informal) || sys.edges.some((e) => e.informal);
    informalBox.disabled = !hasInformal;
    informalBox.parentElement!.style.opacity = hasInformal ? "1" : "0.45";

    const result = evaluateStrike({ system: state.system, captured: state.captured, offline: state.offline, normStrength: state.norm, includeInformal: state.informal });
    for (const set of [state.captured, state.offline]) for (const id of set) if (!result.network.byId.has(id)) set.delete(id);

    drawGraph(byId<SVGSVGElement>("graph"), sys, result, new Set([...state.captured, ...state.offline]), { animate: !!opts.animate, flow: flowBox.checked }, { onStrike: strike, onInspect: inspect });

    const pct = Math.round(result.workingShare * 100);
    byId("m-func").textContent = `${pct}%`;
    const bar = byId("bar-func");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 75 ? "var(--ok)" : pct >= 40 ? "var(--warn)" : "var(--bad)";
    byId("m-cap").textContent = String(result.outcome.captured.size);
    byId("m-off").textContent = String(result.outcome.offline.size);
    byId("nodecount").textContent = `${result.network.nodes.length} nodes · ${result.network.edges.length} links`;
    byId("decisions").innerHTML = result.verdicts.map((d) => `<div class="dec"><span class="pill ${d.level}">${escapeHtml(d.title)}</span><span>${escapeHtml(d.why)}</span></div>`).join("");
    if (opts.systemChanged) renderRecord(byId("record"), sys, groupOf(state.system).title);
  }

  function showWeakPoints() {
    const list = rankWeakPoints(state.system, state.mode, state.norm, state.informal).slice(0, 5);
    const verb = state.mode === "capture" ? "captured" : "knocked out";
    byId("weak").innerHTML = `<ol>${list
      .map((w) => `<li><button type="button" data-id="${w.id}"><span class="nm">${escapeHtml(w.name)}${w.decisionLost ? ' <span class="pill bad">stops decisions</span>' : ""}</span><span class="mini"><i style="width:${Math.round(w.lost * 100)}%"></i></span><span class="pct">${Math.round(w.lost * 100)}%</span></button></li>`)
      .join("")}</ol><p class="note weak-note">Share of the system that stops working when this one node is ${verb}. Click one to try it.</p>`;
    byId("weak").querySelectorAll<HTMLButtonElement>("button").forEach((b) =>
      b.addEventListener("click", () => {
        clearStrikes();
        (state.mode === "capture" ? state.captured : state.offline).add(b.dataset.id!);
        render({ animate: true });
      }),
    );
  }

  render({ systemChanged: true });

  return {
    /** Open a system with a preset strike, used by lessons and scorecards. */
    open(key: SystemKey, strike: { captured?: string[]; offline?: string[]; norm?: number; informal?: boolean; rank?: boolean } = {}) {
      byId(`tab-${key}`).click();
      // Match the mode to the strike, so further clicks and the ranking use it.
      byId(strike.offline?.length && !strike.captured?.length ? "mode-knockout" : "mode-capture").click();
      state.informal = !!strike.informal;
      informalBox.checked = state.informal;
      state.norm = strike.norm ?? 1;
      const n = byId<HTMLInputElement>("norm");
      n.value = String(Math.round(state.norm * 100));
      byId("norm-out").textContent = `λ = ${(Number(n.value) / 100).toFixed(2)}`;
      strike.captured?.forEach((id) => state.captured.add(id));
      strike.offline?.forEach((id) => state.offline.add(id));
      render({ animate: true });
      if (strike.rank) showWeakPoints();
    },
  };
}
