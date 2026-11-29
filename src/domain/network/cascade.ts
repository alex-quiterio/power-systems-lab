import type { HealthView, NodeStatus, PowerEdge, PowerNode, PowerSystem, Verdict } from "./types.ts";

export interface Network {
  nodes: PowerNode[];
  edges: PowerEdge[];
  byId: Map<string, PowerNode>;
}

export interface Strike {
  captured: Iterable<string>;
  offline: Iterable<string>;
}

export interface Outcome {
  captured: Set<string>;
  offline: Set<string>;
  working: Set<string>;
  /** Nodes captured by spread, in the order the waves reached them. */
  waves: string[][];
}

/** The network with or without informal power. */
export function activeNetwork(system: PowerSystem, includeInformal: boolean): Network {
  const nodes = system.nodes.filter((n) => includeInformal || !n.informal);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = system.edges.filter((e) => (includeInformal || !e.informal) && byId.has(e.from) && byId.has(e.to));
  return { nodes, edges, byId };
}

/**
 * Spread capture through command links, then find what still works.
 *
 * A node is captured when command pressure from captured nodes outweighs its defence:
 * its own independence, healthy command links, and healthy checks and mandates scaled by
 * `normStrength` (how willing people are to actually use them). A node works when it is
 * healthy and either autonomous or reached by a working node along command or mandate links.
 */
export function propagate(net: Network, strike: Strike, normStrength: number): Outcome {
  const offline = new Set(strike.offline);
  const captured = new Set([...strike.captured].filter((id) => !offline.has(id)));
  const incoming = new Map<string, PowerEdge[]>(net.nodes.map((n) => [n.id, []]));
  for (const e of net.edges) incoming.get(e.to)?.push(e);

  const waves: string[][] = [];
  for (let round = 0; round < 40; round++) {
    const fresh: string[] = [];
    for (const n of net.nodes) {
      if (captured.has(n.id) || offline.has(n.id)) continue;
      let pressure = 0;
      let defence = n.independence;
      for (const e of incoming.get(n.id) ?? []) {
        if (offline.has(e.from)) continue;
        const bad = captured.has(e.from);
        if (e.kind === "command") {
          if (bad) pressure += e.weight;
          else defence += e.weight;
        } else if (!bad) defence += normStrength * e.weight;
      }
      if (pressure > 0 && pressure > defence + 1e-9) fresh.push(n.id);
    }
    if (fresh.length === 0) break;
    fresh.forEach((id) => captured.add(id));
    waves.push(fresh);
  }

  const outgoing = new Map<string, string[]>(net.nodes.map((n) => [n.id, []]));
  for (const e of net.edges) if (e.kind !== "check") outgoing.get(e.from)?.push(e.to);
  const healthy = (id: string) => !captured.has(id) && !offline.has(id);
  const working = new Set<string>();
  const queue: string[] = [];
  for (const n of net.nodes) {
    if (n.autonomous && healthy(n.id)) {
      working.add(n.id);
      queue.push(n.id);
    }
  }
  while (queue.length) {
    const id = queue.shift() as string;
    for (const to of outgoing.get(id) ?? []) {
      if (!working.has(to) && healthy(to)) {
        working.add(to);
        queue.push(to);
      }
    }
  }
  return { captured, offline, working, waves };
}

export function statusOf(outcome: Outcome, id: string): NodeStatus {
  if (outcome.offline.has(id)) return "offline";
  if (outcome.captured.has(id)) return "captured";
  return outcome.working.has(id) ? "working" : "stalled";
}

export function healthView(net: Network, outcome: Outcome): HealthView {
  return {
    health: (id) => {
      const s = statusOf(outcome, id);
      return s === "working" ? "ok" : s === "captured" ? "captured" : "down";
    },
    working: (id) => outcome.working.has(id),
    node: (id) => {
      const n = net.byId.get(id);
      if (!n) throw new Error(`Unknown node ${id}`);
      return n;
    },
  };
}

export function verdicts(system: PowerSystem, net: Network, outcome: Outcome): Verdict[] {
  return system.decide(healthView(net, outcome));
}

/** A readable name, also for unlabelled nodes in a row ("Province 2"). */
export function displayName(system: PowerSystem, node: PowerNode): string {
  if (node.name) return node.name;
  if (node.label) return node.label;
  const row = system.rows.find(([y]) => Math.abs(y - node.y) < 20);
  const siblings = system.nodes.filter((m) => !m.label && Math.abs(m.y - node.y) < 20).sort((a, b) => a.x - b.x);
  const base = row ? row[1].replace(/s$/, "") : "Node";
  return `${base} ${siblings.indexOf(node) + 1}`;
}
