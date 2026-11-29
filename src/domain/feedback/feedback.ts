import type { SystemKey } from "@domain/network";

/**
 * How a system hears about a problem and acts on it.
 * News travels up `layers` of reporting, one month per layer, and each layer softens it.
 * A decision then clears `vetoes` approval points, one month each, before it lands.
 * Local units can meet a share of the need directly, without waiting for the centre.
 */
export interface Loop {
  /** Reporting layers between the problem and the centre, 0–8. */
  layers: number;
  /** How much each layer softens news that the centre is failing, 0–100. */
  filtering: number;
  /** Approval points a decision must clear before it acts, 0–6. */
  vetoes: number;
  /** How hard the centre reacts to what it hears, 0–100. */
  gain: number;
  /** Share of the need local units can meet on their own, 0–100. */
  local: number;
}

export const MAX_LAYERS = 8;
export const MAX_VETOES = 6;
export const FEEDBACK_HORIZON = 96;
/** Months per reporting layer and per veto point. */
export const LAYER_DELAY = 1;
export const VETO_DELAY = 1;
/** Fastest the centre can move per month, at full reaction strength, per unit of perceived gap. */
const MAX_GAIN = 0.3;
/** Fraction of the remaining local gap local units close each month. */
const LOCAL_RATE = 0.5;
/** At full filtering, each layer passes on this share of the bad news. */
const FILTER_FLOOR = 0.75;

/** Coded judgments by the model's author, like the drift presets: see Method §7. */
export const FEEDBACK_PRESETS: Record<SystemKey, Loop> = {
  nk: { layers: 6, filtering: 80, vetoes: 0, gain: 75, local: 5 },
  cn: { layers: 5, filtering: 45, vetoes: 1, gain: 65, local: 25 },
  vn: { layers: 4, filtering: 40, vetoes: 1, gain: 55, local: 25 },
  ru: { layers: 5, filtering: 60, vetoes: 0, gain: 65, local: 10 },
  ir: { layers: 4, filtering: 45, vetoes: 3, gain: 50, local: 15 },
  mm: { layers: 4, filtering: 65, vetoes: 1, gain: 75, local: 10 },
  jp: { layers: 3, filtering: 20, vetoes: 2, gain: 35, local: 35 },
  in: { layers: 4, filtering: 20, vetoes: 3, gain: 40, local: 45 },
  ca: { layers: 2, filtering: 10, vetoes: 2, gain: 40, local: 50 },
  us: { layers: 3, filtering: 10, vetoes: 5, gain: 45, local: 50 },
  ch: { layers: 2, filtering: 5, vetoes: 4, gain: 30, local: 65 },
  eu: { layers: 3, filtering: 10, vetoes: 5, gain: 35, local: 60 },
  au: { layers: 3, filtering: 25, vetoes: 4, gain: 25, local: 55 },
  al: { layers: 3, filtering: 35, vetoes: 4, gain: 20, local: 60 },
  un: { layers: 3, filtering: 15, vetoes: 5, gain: 25, local: 55 },
  rj: { layers: 1, filtering: 10, vetoes: 1, gain: 40, local: 75 },
  zp: { layers: 1, filtering: 5, vetoes: 2, gain: 35, local: 80 },
  kd: { layers: 2, filtering: 15, vetoes: 2, gain: 30, local: 70 },
};

export type CrisisKey = "drought" | "epidemic" | "panic";

export interface Crisis {
  key: CrisisKey;
  name: string;
  /** One line that sets the scene. */
  story: string;
  /** What the response is, in the crisis's own words. */
  response: string;
  onset: number;
  /** Month the underlying problem eases. */
  end: number;
  /** True when an unmet need grows (an epidemic spreads while nobody acts). */
  compounding: boolean;
  /** How much of this need local units could ever meet, 0–1. Only a centre can lend at scale in a bank run. */
  localReach: number;
  /** The need in a month, before any compounding. */
  baseNeed(month: number): number;
}

export const CRISES: Record<CrisisKey, Crisis> = {
  drought: {
    key: "drought",
    name: "Drought",
    story: "Rain fails in the provinces in month 6 and comes back in month 48. Grain has to reach them, and then stop.",
    response: "grain shipped",
    onset: 6,
    end: 48,
    compounding: false,
    localReach: 0.6,
    baseNeed: (m) => (m < 6 ? 0 : m < 48 ? 1 : 0.2),
  },
  epidemic: {
    key: "epidemic",
    name: "Epidemic",
    story: "A new disease appears in month 6. Every month it goes unanswered it spreads further, so late action costs more.",
    response: "clinics and tests",
    onset: 6,
    end: 60,
    compounding: true,
    localReach: 0.8,
    baseNeed: (m) => (m < 6 ? 0 : m < 60 ? 0.4 : 0.1),
  },
  panic: {
    key: "panic",
    name: "Bank run",
    story: "Depositors panic in month 6. The run is over by month 24 whatever happens. Help that arrives later is wasted.",
    response: "emergency credit",
    onset: 6,
    end: 24,
    compounding: false,
    localReach: 0.15,
    baseNeed: (m) => (m < 6 ? 0 : m < 24 ? 1.4 : 0.15),
  },
};

export interface FeedbackSample {
  month: number;
  need: number;
  /** What local units supply. */
  local: number;
  /** What the centre supplies. */
  central: number;
  /** need − response. Positive: unmet. Negative: too much. */
  gap: number;
  /** What the centre believes the gap is this month. */
  perceived: number;
  /** Signal on each reporting layer this month, bottom first: the gap from k+1 months ago, softened k+1 times. */
  inLayers: number[];
  /** Change of course waiting at each veto point, first gate first. */
  inGates: number[];
}

/** Share of the truth that survives one layer of reporting. */
export const passOn = (filtering: number) => 1 - (1 - FILTER_FLOOR) * (filtering / 100);

/** Months from the problem to the centre's first action landing. */
export const totalDelay = (loop: Loop) => loop.layers * LAYER_DELAY + loop.vetoes * VETO_DELAY;

/** Runs a crisis month by month. Deterministic: same loop and crisis, same history. */
export function simulateFeedback(loop: Loop, crisis: Crisis, horizon = FEEDBACK_HORIZON): FeedbackSample[] {
  const L = Math.round(loop.layers) * LAYER_DELAY;
  const V = Math.round(loop.vetoes) * VETO_DELAY;
  const keep = passOn(loop.filtering);
  const gain = MAX_GAIN * (loop.gain / 100);
  const share = (loop.local / 100) * crisis.localReach;
  const gaps: number[] = [];
  const decisions: number[] = [];
  const out: FeedbackSample[] = [];
  let local = 0;
  let central = 0;
  let spread = 0;

  const at = <T>(xs: T[], i: number, fallback: T) => (i >= 0 && i < xs.length ? xs[i]! : fallback);

  for (let m = 0; m <= horizon; m++) {
    const base = crisis.baseNeed(m);
    const need = Math.min(3, base + spread);
    const gap = need - (local + central);
    gaps.push(gap);

    // The centre hears the gap from L months ago, softened once per layer.
    const perceived = at(gaps, m - L, 0) * keep ** Math.round(loop.layers);
    const decision = gain * perceived;
    decisions.push(decision);

    const inLayers = Array.from({ length: Math.round(loop.layers) }, (_, k) => at(gaps, m - (k + 1) * LAYER_DELAY, 0) * keep ** (k + 1));
    const inGates = Array.from({ length: Math.round(loop.vetoes) }, (_, j) => at(decisions, m - (j + 1) * VETO_DELAY, 0));
    out.push({ month: m, need, local, central, gap, perceived, inLayers, inGates });

    // Next month: local units close part of their own gap; the decision made V months ago lands.
    local += LOCAL_RATE * (share * need - local);
    central = Math.max(-0.5, Math.min(4, central + at(decisions, m - V, 0)));
    if (crisis.compounding && m >= crisis.onset) spread = Math.max(0, Math.min(2.6, spread + 0.12 * gap));
  }
  return out;
}
