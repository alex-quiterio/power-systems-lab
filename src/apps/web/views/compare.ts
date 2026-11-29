import { SYSTEM_GROUPS, type SystemKey } from "@domain";
import { buildScorecards, type Scorecard } from "@application";
import { preferences } from "@infrastructure";
import { byId, escapeHtml } from "../dom.ts";

export interface ScorecardHandlers {
  onOpen(key: SystemKey): void;
  onCompare(key: SystemKey): void;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const dots = (v: number) => `<span class="dots" aria-label="${v} of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? "f" : ""}"></i>`).join("")}</span>`;
const REGIME_LEVEL: Record<string, string> = { Diffuse: "warn", Plural: "ok", Concentrating: "warn", Captured: "bad" };

type SortKey = "section" | "worst" | "blockers" | `j:${string}`;

function card(c: Scorecard): string {
  const worstLevel = c.worstCapture.lost > 0.6 ? "bad" : c.worstCapture.lost > 0.25 ? "warn" : "ok";
  return `<article class="score-card" data-key="${c.key}">
    <header>
      <div class="eyebrow">${escapeHtml(c.group)}</div>
      <h3>${escapeHtml(c.name)}</h3>
      <p class="type">${escapeHtml(c.type)}</p>
    </header>
    <div class="stats">
      <div class="stat ${worstLevel}"><b>${pct(c.worstCapture.lost)}</b><span>falls with its weakest node: ${escapeHtml(c.worstCapture.name)}</span></div>
      <div class="stat"><b>${pct(c.averageCapture)}</b><span>average damage from one capture</span></div>
      <div class="stat"><b>${c.decisionBlockers}</b><span>node${c.decisionBlockers === 1 ? "" : "s"} can stop decisions alone</span></div>
    </div>
    <dl class="facts">
      <div><dt>Lose the top</dt><dd>${c.loseTheTop ? escapeHtml(c.loseTheTop) : "No top to lose"}</dd></div>
      <div><dt>Drift, left alone</dt><dd><span class="pill ${REGIME_LEVEL[c.driftEnd] ?? "warn"}">${escapeHtml(c.driftEnd)}</span></dd></div>
    </dl>
    <ul class="judged">${c.judgments.map((j) => `<li><span>${escapeHtml(j.label)}</span>${dots(j.score)}</li>`).join("")}</ul>
    <p class="card-lesson">${escapeHtml(c.lesson)}</p>
    <footer>
      <button type="button" class="btn primary" data-open="${c.key}">Open</button>
      <button type="button" class="btn" data-compare="${c.key}">Compare</button>
    </footer>
  </article>`;
}

export function mountScorecards(handlers: ScorecardHandlers) {
  const cards = buildScorecards();
  const select = byId<HTMLSelectElement>("score-sort");
  const judgmentLabels = cards[0]?.judgments.map((j) => j.label) ?? [];
  select.innerHTML =
    `<option value="section">Section</option><option value="worst">Most fragile first</option><option value="blockers">Most veto points first</option>` +
    judgmentLabels.map((l) => `<option value="j:${escapeHtml(l)}">${escapeHtml(l)}, highest first</option>`).join("");
  const saved = preferences.get("psl-score-sort");
  if (saved && [...select.options].some((o) => o.value === saved)) select.value = saved;

  function render() {
    const sort = select.value as SortKey;
    preferences.set("psl-score-sort", sort);
    const grid = byId("scorecards");
    if (sort === "section") {
      grid.innerHTML = SYSTEM_GROUPS.map(
        (g) => `<div class="score-group"><h3 class="score-group-title">${escapeHtml(g.title)}</h3><div class="score-grid">${cards.filter((c) => g.keys.includes(c.key)).map(card).join("")}</div></div>`,
      ).join("");
    } else {
      const score = (c: Scorecard) =>
        sort === "worst" ? c.worstCapture.lost : sort === "blockers" ? c.decisionBlockers : (c.judgments.find((j) => `j:${j.label}` === sort)?.score ?? 0);
      grid.innerHTML = `<div class="score-grid">${[...cards].sort((a, b) => score(b) - score(a)).map(card).join("")}</div>`;
    }
    grid.querySelectorAll<HTMLButtonElement>("[data-open]").forEach((b) => b.addEventListener("click", () => handlers.onOpen(b.dataset.open as SystemKey)));
    grid.querySelectorAll<HTMLButtonElement>("[data-compare]").forEach((b) => b.addEventListener("click", () => handlers.onCompare(b.dataset.compare as SystemKey)));
  }
  select.addEventListener("change", render);
  render();
}
