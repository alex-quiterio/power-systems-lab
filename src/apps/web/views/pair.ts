import { COMPARISON_PATHS, ROLES, ROLE_LABELS, SYSTEMS, SYSTEM_GROUPS, SYSTEM_TYPES, displayName, isSystemKey, type Role, type SystemKey } from "@domain";
import { evaluateScenario, pairBars, pairInsights, type Scenario } from "@application";
import { preferences } from "@infrastructure";
import { byId, escapeHtml } from "../dom.ts";
import { drawGraph } from "./graph.ts";

type Side = "a" | "b";
const SCENARIOS: Array<{ role: Role; mode: "capture" | "knockout"; label: string }> = [
  { role: "top", mode: "capture", label: "Capture the top" },
  { role: "top", mode: "knockout", label: "Knock out the top" },
  { role: "legislature", mode: "capture", label: "Capture the legislature" },
  { role: "army", mode: "capture", label: "Capture the army" },
  { role: "courts", mode: "knockout", label: "Lose the courts" },
  { role: "security", mode: "capture", label: "Capture the security service" },
  { role: "largest", mode: "capture", label: "Capture the largest region" },
];

export function mountPair() {
  const savedA = preferences.get("psl-pair-a");
  const savedB = preferences.get("psl-pair-b");
  const state = {
    a: (isSystemKey(savedA) ? savedA : "cn") as SystemKey,
    b: (isSystemKey(savedB) ? savedB : "vn") as SystemKey,
    scenario: { role: "top", mode: "capture" } as Scenario | null,
    norm: 1,
    extra: { a: { captured: new Set<string>(), offline: new Set<string>() }, b: { captured: new Set<string>(), offline: new Set<string>() } },
  };

  // Paths
  byId("paths").innerHTML = COMPARISON_PATHS.map(
    (p) => `<button type="button" class="path" data-path="${p.id}"><b>${escapeHtml(p.title)}</b><span>${escapeHtml(SYSTEMS[p.a].shortName)} vs ${escapeHtml(SYSTEMS[p.b].shortName)}</span></button>`,
  ).join("");
  byId("paths").querySelectorAll<HTMLButtonElement>(".path").forEach((btn) =>
    btn.addEventListener("click", () => {
      const p = COMPARISON_PATHS.find((x) => x.id === btn.dataset.path)!;
      state.a = p.a;
      state.b = p.b;
      state.scenario = p.try;
      clearExtra();
      syncSelects();
      render();
    }),
  );

  // Selectors
  const options = SYSTEM_GROUPS.map((g) => `<optgroup label="${escapeHtml(g.title)}">${g.keys.map((k) => `<option value="${k}">${escapeHtml(SYSTEMS[k].shortName)}</option>`).join("")}</optgroup>`).join("");
  for (const side of ["a", "b"] as Side[]) {
    const sel = byId<HTMLSelectElement>(`pair-${side}`);
    sel.innerHTML = options;
    sel.addEventListener("change", () => {
      if (isSystemKey(sel.value)) state[side] = sel.value;
      clearExtra();
      render();
    });
  }
  byId("pair-swap").addEventListener("click", () => {
    [state.a, state.b] = [state.b, state.a];
    clearExtra();
    syncSelects();
    render();
  });

  // Scenarios
  byId("scenarios").innerHTML =
    SCENARIOS.map((s, i) => `<button type="button" class="btn scen" data-i="${i}" aria-pressed="false">${escapeHtml(s.label)}</button>`).join("") +
    `<button type="button" class="btn" id="scen-clear">Clear</button>`;
  byId("scenarios").querySelectorAll<HTMLButtonElement>(".scen").forEach((b) =>
    b.addEventListener("click", () => {
      const s = SCENARIOS[Number(b.dataset.i)]!;
      state.scenario = { role: s.role, mode: s.mode };
      clearExtra();
      render();
    }),
  );
  byId("scen-clear").addEventListener("click", () => {
    state.scenario = null;
    clearExtra();
    render();
  });
  byId<HTMLInputElement>("pair-norm").addEventListener("input", (e) => {
    const v = (e.target as HTMLInputElement).value;
    state.norm = Number(v) / 100;
    byId("pair-norm-out").textContent = `λ = ${(Number(v) / 100).toFixed(2)}`;
    render();
  });

  function clearExtra() {
    for (const side of ["a", "b"] as Side[]) {
      state.extra[side].captured.clear();
      state.extra[side].offline.clear();
    }
  }
  function syncSelects() {
    byId<HTMLSelectElement>("pair-a").value = state.a;
    byId<HTMLSelectElement>("pair-b").value = state.b;
  }

  function renderSide(side: Side) {
    const key = state[side];
    const sys = SYSTEMS[key];
    const extra = state.extra[side];
    const { result, target, missing } = evaluateScenario(key, state.scenario, extra, state.norm, false);
    const seeds = new Set([...extra.captured, ...extra.offline, ...(target ? [target] : [])]);
    drawGraph(byId<SVGSVGElement>(`pair-graph-${side}`), sys, result, seeds, { animate: true, flow: false, idPrefix: `pair-${side}` }, {
      onStrike: (id) => {
        if (extra.captured.has(id)) extra.captured.delete(id);
        else extra.captured.add(id);
        render();
      },
      onInspect: () => {},
    });
    const pct = Math.round(result.workingShare * 100);
    const targetName = target ? displayName(sys, result.network.byId.get(target) ?? sys.nodes.find((n) => n.id === target)!) : null;
    const struck = state.scenario
      ? missing
        ? `<p class="struck none">No equivalent of ${escapeHtml(ROLE_LABELS[state.scenario.role])} here.</p>`
        : `<p class="struck">${state.scenario.mode === "capture" ? "Captured" : "Knocked out"}: <b>${escapeHtml(targetName ?? "")}</b></p>`
      : `<p class="struck none">No strike. Click nodes to capture them.</p>`;
    byId(`pair-head-${side}`).innerHTML = `<h3>${escapeHtml(sys.name)}</h3><p class="regime-sm">${escapeHtml(SYSTEM_TYPES[key].label)}</p>${struck}`;
    byId(`pair-read-${side}`).innerHTML =
      `<div class="pair-meter"><b>${pct}%</b><span>still working</span><div class="bar"><i style="width:${pct}%;background:${pct >= 75 ? "var(--ok)" : pct >= 40 ? "var(--warn)" : "var(--bad)"}"></i></div></div>` +
      result.verdicts.map((d) => `<div class="dec"><span class="pill ${d.level}">${escapeHtml(d.title)}</span><span>${escapeHtml(d.why)}</span></div>`).join("");
  }

  function renderBars() {
    const A = SYSTEMS[state.a];
    const B = SYSTEMS[state.b];
    byId("pair-bars").innerHTML =
      `<div class="mirror-head"><span>${escapeHtml(A.shortName)}</span><span></span><span>${escapeHtml(B.shortName)}</span></div>` +
      pairBars(state.a, state.b)
        .map(
          (r) => `<div class="mirror-row">
          <div class="side left"><span class="val">${r.format(r.a)}</span><i style="width:${Math.round((r.a / r.max) * 100)}%"></i></div>
          <div class="mid">${escapeHtml(r.label)}</div>
          <div class="side right"><i style="width:${Math.round((r.b / r.max) * 100)}%"></i><span class="val">${r.format(r.b)}</span></div>
        </div>`,
        )
        .join("");
  }

  function renderInsights() {
    const path = COMPARISON_PATHS.find((p) => (p.a === state.a && p.b === state.b) || (p.a === state.b && p.b === state.a));
    document.querySelectorAll<HTMLButtonElement>("#paths .path").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.path === path?.id)));
    const curated = path
      ? `<div class="insight-block"><div class="eyebrow">${escapeHtml(path.title)}</div><p class="question">${escapeHtml(path.question)}</p><ul>${path.insights.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>`
      : "";
    const computed = pairInsights(state.a, state.b, state.norm);
    byId("pair-insights").innerHTML = `${curated}<div class="insight-block"><div class="eyebrow">From the models</div><ul>${computed.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>`;
  }

  function render() {
    preferences.set("psl-pair-a", state.a);
    preferences.set("psl-pair-b", state.b);
    byId("scenarios").querySelectorAll<HTMLButtonElement>(".scen").forEach((b) => {
      const s = SCENARIOS[Number(b.dataset.i)]!;
      const on = !!state.scenario && s.role === state.scenario.role && s.mode === state.scenario.mode;
      b.setAttribute("aria-pressed", String(on));
      const missing = !ROLES[state.a][s.role] && !ROLES[state.b][s.role];
      b.disabled = missing;
    });
    renderSide("a");
    renderSide("b");
    renderBars();
    renderInsights();
  }

  syncSelects();
  render();

  return {
    openPath(id: string) {
      document.querySelector<HTMLButtonElement>(`#paths [data-path="${id}"]`)?.click();
    },
    openPair(a: SystemKey, b: SystemKey) {
      state.a = a;
      state.b = b === a ? (a === "cn" ? "vn" : "cn") : b;
      state.scenario = { role: "top", mode: "capture" };
      clearExtra();
      syncSelects();
      render();
    },
    get right(): SystemKey {
      return state.b;
    },
  };
}
