import { JUDGMENTS, SYSTEMS, SYSTEM_ORDER, activeNetwork, type SystemKey } from "@domain";
import { rankWeakPoints, type WeakPoint } from "./weak-points.ts";

export interface MeasuredRow {
  system: SystemKey;
  shortName: string;
  nodes: number;
  worstCapture: WeakPoint;
  worstKnockout: WeakPoint;
  averageCaptureDamage: number;
  /** Nodes whose capture alone blocks or captures the main decision. */
  decisionBlockers: number;
}

const worst = (xs: WeakPoint[]) => [...xs].sort((a, b) => b.lost - a.lost)[0]!;

/** Measured with every check in use and informal power included. */
export function compareSystems(): { measured: MeasuredRow[]; judged: typeof JUDGMENTS } {
  const measured = SYSTEM_ORDER.map((key) => {
    const capture = rankWeakPoints(key, "capture", 1, true);
    const knockout = rankWeakPoints(key, "knockout", 1, true);
    return {
      system: key,
      shortName: SYSTEMS[key].shortName,
      nodes: activeNetwork(SYSTEMS[key], true).nodes.length,
      worstCapture: worst(capture),
      worstKnockout: worst(knockout),
      averageCaptureDamage: capture.reduce((s, r) => s + r.lost, 0) / capture.length,
      decisionBlockers: capture.filter((r) => r.decisionLost).length,
    };
  });
  return { measured, judged: JUDGMENTS };
}
