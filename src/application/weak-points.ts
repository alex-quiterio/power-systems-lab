import { SYSTEMS, activeNetwork, displayName, type SystemKey } from "@domain";
import { evaluateStrike, type StrikeMode } from "./strike.ts";

export interface WeakPoint {
  id: string;
  name: string;
  /** Share of the system that stops working, 0–1. */
  lost: number;
  decisionLost: boolean;
  score: number;
}

/** Strike every node alone and rank by damage. Losing the main decision counts as 30 points extra. */
export function rankWeakPoints(system: SystemKey, mode: StrikeMode, normStrength: number, includeInformal: boolean): WeakPoint[] {
  const sys = SYSTEMS[system];
  const net = activeNetwork(sys, includeInformal);
  return net.nodes
    .map((n) => {
      const r = evaluateStrike({
        system,
        captured: mode === "capture" ? [n.id] : [],
        offline: mode === "knockout" ? [n.id] : [],
        normStrength,
        includeInformal,
      });
      const lost = 1 - r.workingShare;
      return { id: n.id, name: displayName(sys, n), lost, decisionLost: r.decisionLost, score: lost + (r.decisionLost ? 0.3 : 0) };
    })
    .sort((a, b) => b.score - a.score);
}
