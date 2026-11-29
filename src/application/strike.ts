import { SYSTEMS, activeNetwork, propagate, verdicts, type Network, type Outcome, type PowerSystem, type SystemKey, type Verdict } from "@domain";

export type StrikeMode = "capture" | "knockout";

export interface StrikeRequest {
  system: SystemKey;
  captured: Iterable<string>;
  offline: Iterable<string>;
  /** 0–1: how willing people are to use the checks they have. */
  normStrength: number;
  includeInformal: boolean;
}

export interface StrikeResult {
  system: PowerSystem;
  network: Network;
  outcome: Outcome;
  verdicts: Verdict[];
  /** Share of nodes still working, 0–1. */
  workingShare: number;
  /** True when the system's main decision is blocked or captured. */
  decisionLost: boolean;
}

export function evaluateStrike(req: StrikeRequest): StrikeResult {
  const system = SYSTEMS[req.system];
  const network = activeNetwork(system, req.includeInformal);
  const outcome = propagate(network, { captured: req.captured, offline: req.offline }, req.normStrength);
  const v = verdicts(system, network, outcome);
  return {
    system,
    network,
    outcome,
    verdicts: v,
    workingShare: outcome.working.size / network.nodes.length,
    decisionLost: v[0]?.level === "bad",
  };
}
