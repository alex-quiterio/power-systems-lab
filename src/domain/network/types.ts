/** How authority travels along a link. */
export type EdgeKind = "command" | "mandate" | "check";

export interface PowerNode {
  id: string;
  /** Empty when the node is one of a row of identical units (named from its row). */
  label: string;
  x: number;
  y: number;
  /** 0–1: how much the node resists pressure on its own. */
  independence: number;
  /** Can act without any order or mandate reaching it (voters, sovereign states, communes). */
  autonomous?: boolean;
  /** Part of the body that makes the system's main decisions. */
  core?: boolean;
  /** Power that exists in practice but not in the formal design. */
  informal?: boolean;
  description: string;
  /** Full name when `label` is a short code drawn on the diagram (e.g. "DE" → "Germany"). */
  name?: string;
  /** Drawn radius, when size carries meaning (e.g. population). */
  radius?: number;
}

export interface PowerEdge {
  from: string;
  to: string;
  kind: EdgeKind;
  weight: number;
  informal?: boolean;
}

export type NodeStatus = "working" | "captured" | "offline" | "stalled";
export type Health = "ok" | "captured" | "down";
export type Level = "ok" | "warn" | "bad";

export interface Verdict {
  level: Level;
  title: string;
  why: string;
}

export interface HealthView {
  health(id: string): Health;
  working(id: string): boolean;
  node(id: string): PowerNode;
}

export type SystemKey = "nk" | "cn" | "vn" | "ru" | "jp" | "in" | "us" | "ca" | "eu" | "un" | "rj" | "kd" | "ir" | "zp" | "mm" | "au" | "al" | "ch";

export const RECORD_FIELDS = [
  "Topology",
  "Source of legitimacy",
  "Flow of authority",
  "Veto points",
  "Correction loop",
  "Single points of failure",
  "Strengths",
  "Drift tendency",
] as const;
export type RecordField = (typeof RECORD_FIELDS)[number];

export interface PowerSystem {
  key: SystemKey;
  name: string;
  shortName: string;
  /** Labels drawn at the left edge for rows of unlabelled nodes: [y, text]. */
  rows: Array<[number, string]>;
  /** Diagram height in viewBox units (default 500). */
  height?: number;
  nodes: PowerNode[];
  edges: PowerEdge[];
  /** The first verdict is the system's main decision; "bad" there means it can't decide. */
  decide(view: HealthView): Verdict[];
  record: Record<RecordField, string>;
  lesson: string;
}

/** Shorthand for writing edge tables. */
export const link = (from: string, to: string, kind: EdgeKind, weight: number, informal = false): PowerEdge => ({
  from,
  to,
  kind,
  weight,
  ...(informal ? { informal } : {}),
});
