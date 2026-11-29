import { JUDGMENTS, ROLES, ROLE_LABELS, SYSTEMS, SYSTEM_TYPES, type Role, type SystemKey } from "@domain";
import { evaluateStrike, type StrikeMode, type StrikeResult } from "./strike.ts";
import { rankWeakPoints } from "./weak-points.ts";
import { DriftSession } from "./drift-session.ts";

export interface Scenario {
  role: Role;
  mode: StrikeMode;
}

/** Strike the node playing `role`, plus any extra nodes the viewer clicked. Null role node = no equivalent. */
export function evaluateScenario(system: SystemKey, scenario: Scenario | null, extra: { captured: Set<string>; offline: Set<string> }, normStrength: number, includeInformal: boolean): { result: StrikeResult; target: string | null; missing: boolean } {
  const target = scenario ? (ROLES[system][scenario.role] ?? null) : null;
  const captured = new Set(extra.captured);
  const offline = new Set(extra.offline);
  if (scenario && target) (scenario.mode === "capture" ? captured : offline).add(target);
  const result = evaluateStrike({ system, captured, offline, normStrength, includeInformal });
  return { result, target, missing: !!scenario && !target };
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Where each system ends up after 300 years of drift from its own preset. */
function driftEnd(key: SystemKey) {
  const s = new DriftSession(key);
  s.advance(300);
  return s.regime;
}

/** Insights computed from the models, for any pair. */
export function pairInsights(a: SystemKey, b: SystemKey, normStrength = 1): string[] {
  const A = SYSTEMS[a];
  const B = SYSTEMS[b];
  const out: string[] = [];
  out.push(`${A.name} is a ${lower(SYSTEM_TYPES[a].label)}. ${B.name} is a ${lower(SYSTEM_TYPES[b].label)}.`);

  const topA = ROLES[a].top;
  const topB = ROLES[b].top;
  if (topA && topB) {
    const ca = 1 - evaluateStrike({ system: a, captured: [topA], offline: [], normStrength, includeInformal: false }).workingShare;
    const cb = 1 - evaluateStrike({ system: b, captured: [topB], offline: [], normStrength, includeInformal: false }).workingShare;
    const ka = evaluateStrike({ system: a, captured: [], offline: [topA], normStrength, includeInformal: false }).verdicts[0]!;
    const kb = evaluateStrike({ system: b, captured: [], offline: [topB], normStrength, includeInformal: false }).verdicts[0]!;
    out.push(`Capturing the top takes down ${pct(ca)} of ${A.shortName} and ${pct(cb)} of ${B.shortName}.${Math.abs(ca - cb) > 0.25 ? ` The gap shows how much more of ${ca > cb ? A.shortName : B.shortName} hangs off one node.` : ""}`);
    out.push(`Knocking out the top leaves ${A.shortName} at "${ka.title}" and ${B.shortName} at "${kb.title}".`);
  } else {
    const none = !topA ? A : B;
    out.push(`${none.name} has no top node at all, so there is nothing to decapitate. Compare how damage spreads from its largest part instead.`);
  }

  const wa = rankWeakPoints(a, "capture", normStrength, false);
  const wb = rankWeakPoints(b, "capture", normStrength, false);
  const blockA = wa.filter((w) => w.decisionLost).length;
  const blockB = wb.filter((w) => w.decisionLost).length;
  out.push(`${blockA} node${blockA === 1 ? "" : "s"} in ${A.shortName} and ${blockB} in ${B.shortName} can stop the main decision on their own. ${blockA === blockB ? "Equal veto power." : `More veto points make ${blockA > blockB ? A.shortName : B.shortName} slower, but harder to hijack in one move.`}`);

  const diffs = JUDGMENTS.map(([label, scores]) => ({ label, da: scores[a], db: scores[b], d: scores[a] - scores[b] }))
    .filter((x) => x.d !== 0)
    .sort((x, y) => Math.abs(y.d) - Math.abs(x.d))
    .slice(0, 2);
  for (const x of diffs) out.push(`${lower(x.label).replace(/^./, (c) => c.toUpperCase())}: ${x.d > 0 ? A.shortName : B.shortName} scores higher (${Math.max(x.da, x.db)} vs ${Math.min(x.da, x.db)} out of 5).`);

  const ea = driftEnd(a);
  const eb = driftEnd(b);
  out.push(ea === eb ? `Left alone in the drift model for 300 years, both end up ${lower(ea)}.` : `Left alone in the drift model for 300 years, ${A.shortName} ends up ${lower(ea)} and ${B.shortName} ${lower(eb)}.`);
  return out;
}

export interface PairBar {
  label: string;
  a: number;
  b: number;
  /** Max value for scaling. */
  max: number;
  format: (v: number) => string;
}

/** Side-by-side measures for a mirrored bar chart. */
export function pairBars(a: SystemKey, b: SystemKey): PairBar[] {
  const measure = (k: SystemKey) => {
    const w = rankWeakPoints(k, "capture", 1, false);
    return {
      worst: Math.max(...w.map((x) => x.lost)),
      avg: w.reduce((s, x) => s + x.lost, 0) / w.length,
      blockers: w.filter((x) => x.decisionLost).length,
    };
  };
  const ma = measure(a);
  const mb = measure(b);
  return [
    { label: "Worst single capture", a: ma.worst, b: mb.worst, max: 1, format: pct },
    { label: "Average capture damage", a: ma.avg, b: mb.avg, max: Math.max(0.3, ma.avg, mb.avg), format: pct },
    { label: "Nodes that can stop decisions", a: ma.blockers, b: mb.blockers, max: Math.max(6, ma.blockers, mb.blockers), format: (v) => String(v) },
    ...JUDGMENTS.map(([label, scores]) => ({ label, a: scores[a], b: scores[b], max: 5, format: (v: number) => `${v}/5` })),
  ];
}

export const roleLabel = (role: Role) => ROLE_LABELS[role];
