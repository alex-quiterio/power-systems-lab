import { JUDGMENTS, ROLES, SYSTEMS, SYSTEM_ORDER, SYSTEM_TYPES, groupOf, type Regime, type SystemKey } from "@domain";
import { evaluateStrike } from "./strike.ts";
import { rankWeakPoints, type WeakPoint } from "./weak-points.ts";
import { DriftSession } from "./drift-session.ts";

export interface Scorecard {
  key: SystemKey;
  name: string;
  group: string;
  type: string;
  nodes: number;
  worstCapture: WeakPoint;
  averageCapture: number;
  decisionBlockers: number;
  /** What the main decision becomes when the top is knocked out; null when there is no top. */
  loseTheTop: string | null;
  judgments: Array<{ label: string; score: number }>;
  driftEnd: Regime;
  lesson: string;
}

export function buildScorecards(): Scorecard[] {
  return SYSTEM_ORDER.map((key) => {
    const sys = SYSTEMS[key];
    const ranked = rankWeakPoints(key, "capture", 1, false);
    const top = ROLES[key].top;
    const drift = new DriftSession(key);
    drift.advance(300);
    return {
      key,
      name: sys.name,
      group: groupOf(key).title,
      type: SYSTEM_TYPES[key].label,
      nodes: sys.nodes.filter((n) => !n.informal).length,
      worstCapture: [...ranked].sort((a, b) => b.lost - a.lost)[0]!,
      averageCapture: ranked.reduce((s, w) => s + w.lost, 0) / ranked.length,
      decisionBlockers: ranked.filter((w) => w.decisionLost).length,
      loseTheTop: top ? evaluateStrike({ system: key, captured: [], offline: [top], normStrength: 1, includeInformal: false }).verdicts[0]!.title : null,
      judgments: JUDGMENTS.map(([label, scores]) => ({ label, score: scores[key] })),
      driftEnd: drift.regime,
      lesson: sys.lesson,
    };
  });
}
