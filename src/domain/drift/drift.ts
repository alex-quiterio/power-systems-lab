import type { SystemKey } from "@domain/network";

/** Forces acting on the distribution of power, each 0–100. */
export interface Forces {
  /** Power begets power. */
  accumulation: number;
  /** Baseline strength of checks. */
  checks: number;
  /** Baseline participation. */
  participation: number;
  /** External threat that rallies power to the strongest actor. */
  threat: number;
}

export interface DriftSample {
  concentration: number;
  checks: number;
  participation: number;
  /** Set when a random shock hit one actor this year: which actor, and its share afterwards. */
  shock?: { actor: number; share: number };
}

export interface DriftState {
  shares: number[];
  checks: number;
  participation: number;
  random: () => number;
}

export const ACTORS = 40;
const RATE = 0.05;

export const DRIFT_PRESETS: Record<SystemKey, Forces> = {
  nk: { accumulation: 80, checks: 5, participation: 5, threat: 60 },
  cn: { accumulation: 65, checks: 15, participation: 10, threat: 35 },
  in: { accumulation: 50, checks: 45, participation: 65, threat: 30 },
  ch: { accumulation: 35, checks: 75, participation: 60, threat: 10 },
  ca: { accumulation: 45, checks: 55, participation: 55, threat: 15 },
  vn: { accumulation: 55, checks: 25, participation: 15, threat: 30 },
  jp: { accumulation: 50, checks: 50, participation: 45, threat: 20 },
  ru: { accumulation: 70, checks: 10, participation: 15, threat: 50 },
  us: { accumulation: 55, checks: 55, participation: 50, threat: 25 },
  eu: { accumulation: 35, checks: 55, participation: 35, threat: 30 },
  au: { accumulation: 30, checks: 35, participation: 30, threat: 50 },
  al: { accumulation: 40, checks: 15, participation: 15, threat: 60 },
  un: { accumulation: 30, checks: 30, participation: 35, threat: 15 },
  rj: { accumulation: 45, checks: 60, participation: 75, threat: 70 },
  mm: { accumulation: 65, checks: 10, participation: 50, threat: 80 },
  ir: { accumulation: 60, checks: 20, participation: 35, threat: 65 },
  zp: { accumulation: 30, checks: 70, participation: 80, threat: 55 },
  kd: { accumulation: 40, checks: 25, participation: 55, threat: 85 },
};

/** Deterministic PRNG (mulberry32) so a run can be replayed. */
export function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const normalise = (xs: number[]) => {
  const sum = xs.reduce((a, b) => a + b, 0);
  return xs.map((x) => x / sum);
};

/** Normalised Herfindahl index: 0 = perfectly even, 1 = one holder. */
export function concentration(shares: number[]): number {
  const n = shares.length;
  const hhi = shares.reduce((s, x) => s + x * x, 0);
  return (hhi - 1 / n) / (1 - 1 / n);
}

/** How many equal holders the distribution behaves like (1 / HHI). */
export function effectiveHolders(shares: number[]): number {
  return 1 / shares.reduce((s, x) => s + x * x, 0);
}

export type Regime = "Diffuse" | "Plural" | "Concentrating" | "Captured";
export const REGIME_BANDS: Array<[number, number, Regime]> = [
  [0, 0.02, "Diffuse"],
  [0.02, 0.2, "Plural"],
  [0.2, 0.5, "Concentrating"],
  [0.5, 1, "Captured"],
];
export function regimeOf(c: number): Regime {
  return (REGIME_BANDS.find(([lo, hi]) => c >= lo && c < hi) ?? REGIME_BANDS[3]!)[2];
}

/** Starting distribution shaped like each system: one apex, a few big players, five permanent members, a handful of big states, or flat. */
export function initialDrift(kind: SystemKey, forces: Forces, seed = 11): DriftState {
  const random = seeded(seed);
  const flat = normalise(Array.from({ length: ACTORS }, () => 0.5 + random()));
  const withBig = (k: number, share: number) => [...new Array<number>(k).fill(share / k), ...normalise(flat.slice(k)).map((x) => x * (1 - share))];
  const shape: Record<SystemKey, () => number[]> = {
    nk: () => withBig(1, 0.8),
    cn: () => withBig(7, 0.5),
    vn: () => withBig(4, 0.45),
    jp: () => withBig(3, 0.45),
    ru: () => withBig(1, 0.55),
    in: () => withBig(5, 0.35),
    ca: () => withBig(4, 0.35),
    ch: () => withBig(7, 0.35),
    us: () => withBig(6, 0.48),
    eu: () => withBig(4, 0.4),
    un: () => withBig(5, 0.5),
    au: () => withBig(5, 0.4),
    al: () => withBig(3, 0.35),
    rj: () => flat,
    kd: () => withBig(5, 0.4),
    ir: () => withBig(2, 0.55),
    mm: () => withBig(1, 0.5),
    zp: () => flat,
  };
  const shares = shape[kind]();
  return { shares, checks: forces.checks / 100, participation: forces.participation / 100, random };
}

/** One year. Mutates and returns the state. */
export function stepDrift(state: DriftState, forces: Forces): DriftSample {
  const a = forces.accumulation / 100;
  const b0 = forces.checks / 100;
  const q0 = forces.participation / 100;
  const t = forces.threat / 100;
  const n = state.shares.length;
  const c = concentration(state.shares);
  const effectiveChecks = state.checks * (0.3 + 0.7 * state.participation);

  const gamma = 1.5;
  const pull = state.shares.reduce((s, x) => s + x ** gamma, 0);
  let strongest = 0;
  state.shares.forEach((x, i) => {
    if (x > state.shares[strongest]!) strongest = i;
  });

  let next = state.shares.map((x, i) => {
    let y = x + RATE * a * (x ** gamma / pull - x); // rich get richer
    y += RATE * 2.2 * effectiveChecks * (1 / n - y); // checks pull toward the middle
    y += RATE * t * 0.12 * ((i === strongest ? 1 : 0) - y); // threat rallies to the strongest
    return Math.max(y, 1e-6);
  });
  let shocked = -1;
  if (state.random() < 0.08) {
    shocked = Math.floor(state.random() * n);
    next[shocked]! *= 1 + 0.8 * state.random(); // a shock: scandal, windfall, war
  }
  next = normalise(next);

  const q = state.participation;
  let checks = state.checks + RATE * (0.5 * q * (b0 - state.checks) - 1.5 * Math.max(0, c - 0.2) * state.checks + 0.02 * (1 - state.checks) * q);
  let participation = q + RATE * (0.25 * (q0 - q) - 0.6 * c * q);
  checks = Math.min(1, Math.max(0, checks));
  participation = Math.min(1, Math.max(0, participation));

  state.shares = next;
  state.checks = checks;
  state.participation = participation;
  return { concentration: concentration(next), checks, participation, ...(shocked >= 0 ? { shock: { actor: shocked, share: next[shocked]! } } : {}) };
}
