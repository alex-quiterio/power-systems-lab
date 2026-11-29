import { CRISES, FEEDBACK_HORIZON, FEEDBACK_PRESETS, passOn, simulateFeedback, totalDelay, type Crisis, type CrisisKey, type FeedbackSample, type Loop, type SystemKey } from "@domain";

export type Outcome = "on-time" | "late" | "overshoots" | "late-and-overshoots";
export const OUTCOME_LABELS: Record<Outcome, string> = {
  "on-time": "Lands about right",
  late: "Arrives too late",
  overshoots: "Overshoots",
  "late-and-overshoots": "Late, then overshoots",
};

export type FeedbackEventKind = "crisis" | "local" | "report" | "action" | "closed" | "overshoot" | "eases" | "lingers";

export interface FeedbackEvent {
  month: number;
  kind: FeedbackEventKind;
  title: string;
  text: string;
}

export interface FeedbackMetrics {
  /** Months from the crisis to local units covering a tenth of the need. Null if they never do. */
  localStart: number | null;
  /** Months from the crisis to the first report reaching the centre. */
  reportArrives: number | null;
  /** Months from the crisis to the centre's first action landing. */
  firstAction: number | null;
  /** Months from the crisis to the response meeting 85% of the need. */
  closed: number | null;
  /** Largest excess over the need while the crisis lasts, as a share of the need. */
  overshoot: number;
  /** Need-months left unmet over the run. */
  unmet: number;
  /** Response-months beyond what was needed over the run. */
  wasted: number;
  /** Months after the crisis eases until the response matches the smaller need. Null if never. */
  letGo: number | null;
  outcome: Outcome;
}

export interface Challenge {
  id: string;
  title: string;
  hint: string;
  met(m: FeedbackMetrics, crisis: Crisis): boolean;
}

/** Three goals that pull against each other: being fast, being steady, and stopping in time. */
export const CHALLENGES: Challenge[] = [
  {
    id: "fast",
    title: "Fast hands",
    hint: "Meet the need within 8 months of the crisis.",
    met: (m) => m.closed !== null && m.closed <= 8,
  },
  {
    id: "steady",
    title: "Steady hands",
    hint: "Meet the need without ever overshooting it by more than 10%.",
    met: (m) => m.closed !== null && m.overshoot <= 0.1,
  },
  {
    id: "let-go",
    title: "Let go",
    hint: "Within a year of the crisis easing, match the smaller need it leaves.",
    met: (m) => m.letGo !== null && m.letGo <= 12,
  },
];

const respond = (s: FeedbackSample) => s.local + s.central;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const months = (n: number) => `${n} month${n === 1 ? "" : "s"}`;

export function measure(history: FeedbackSample[], crisis: Crisis): FeedbackMetrics {
  const during = history.filter((s) => s.month >= crisis.onset && s.month < crisis.end);
  const after = history.filter((s) => s.month >= crisis.end);
  const since = (s: FeedbackSample | undefined) => (s ? s.month - crisis.onset : null);
  const localStart = since(during.find((s) => s.local >= 0.1 * s.need && s.local > 0.02));
  const reportArrives = since(during.find((s) => s.perceived > 0.02));
  const firstAction = since(during.find((s) => s.central > 0.02));
  const closed = since(during.find((s) => respond(s) >= 0.85 * s.need));
  const overshoot = Math.max(0, ...during.filter((s) => s.need > 0).map((s) => (respond(s) - s.need) / s.need));
  const unmet = history.reduce((a, s) => a + Math.max(0, s.gap), 0);
  const wasted = history.reduce((a, s) => a + Math.max(0, -s.gap), 0);
  const peak = Math.max(...during.map((s) => s.need), 0.01);
  // Settled: from this month on the response stays within 10% of the peak need of the new, smaller need.
  const settled = after.findIndex((_, i) => after.slice(i).every((s) => Math.abs(respond(s) - s.need) <= 0.1 * peak));
  const letGo = settled >= 0 ? settled : null;
  const late = closed === null || closed > 12;
  const over = overshoot > 0.25;
  const outcome: Outcome = late && over ? "late-and-overshoots" : late ? "late" : over ? "overshoots" : "on-time";
  return { localStart, reportArrives, firstAction, closed, overshoot, unmet, wasted, letGo, outcome };
}

/** The run as a story the viewer can read month by month. */
export function narrate(history: FeedbackSample[], crisis: Crisis, loop: Loop, m: FeedbackMetrics): FeedbackEvent[] {
  const at = (rel: number | null) => (rel === null ? null : crisis.onset + rel);
  const events: FeedbackEvent[] = [{ month: crisis.onset, kind: "crisis", title: `The ${crisis.name.toLowerCase()} begins`, text: crisis.story }];
  if (m.localStart !== null) {
    events.push({
      month: at(m.localStart)!,
      kind: "local",
      title: "Local units start acting",
      text: `They see the problem first-hand and don't wait for orders, but they can only cover about ${pct((loop.local / 100) * crisis.localReach)} of this need.`,
    });
  }
  if (m.reportArrives !== null) {
    const keep = passOn(loop.filtering) ** loop.layers;
    events.push({
      month: at(m.reportArrives)!,
      kind: "report",
      title: loop.layers ? `The first report reaches the centre, ${months(m.reportArrives)} late` : "The centre sees the problem at once",
      text: loop.layers
        ? `It climbed ${loop.layers} reporting layer${loop.layers === 1 ? "" : "s"}, and each one softened it. The centre hears about ${pct(keep)} of how bad things were back then.`
        : "No reporting layers stand between the problem and the people who decide.",
    });
  }
  if (m.firstAction !== null) {
    events.push({
      month: at(m.firstAction)!,
      kind: "action",
      title: `The centre's first ${crisis.response} arrive`,
      text: loop.vetoes ? `The decision had to clear ${loop.vetoes} approval point${loop.vetoes === 1 ? "" : "s"} first.` : "No approval points: the order took effect the month after it was given.",
    });
  }
  if (m.closed !== null) events.push({ month: at(m.closed)!, kind: "closed", title: "The need is met", text: `${months(m.closed)} after the crisis began.` });
  if (m.overshoot > 0.1) {
    const during = history.filter((s) => s.month >= crisis.onset && s.month < crisis.end && s.need > 0);
    const worst = during.reduce((a, s) => ((respond(s) - s.need) / s.need > (respond(a) - a.need) / a.need ? s : a), during[0]!);
    events.push({
      month: worst.month,
      kind: "overshoot",
      title: `Overshoot: ${pct(m.overshoot)} more than needed`,
      text: "The centre is still reacting to old reports of shortage, and orders already on their way keep landing.",
    });
  }
  events.push({ month: crisis.end, kind: "eases", title: `The ${crisis.name.toLowerCase()} eases`, text: "The need drops, but the news that it has dropped still has to climb the same layers." });
  if (m.letGo === null || m.letGo > 3) {
    events.push({
      month: m.letGo === null ? FEEDBACK_HORIZON : crisis.end + m.letGo,
      kind: "lingers",
      title: m.letGo === null ? "The response never settles" : `The response outlives the problem by ${months(m.letGo)}`,
      text: "Policy built for the crisis keeps running after it is over: the same delay that made the centre late now makes it late to stop.",
    });
  }
  return events.sort((a, b) => a.month - b.month);
}

/** Plain-language reasons for the result, most important first. */
export function explain(loop: Loop, crisis: Crisis, m: FeedbackMetrics): string[] {
  const out: string[] = [];
  const delay = totalDelay(loop);
  const reach = (loop.local / 100) * crisis.localReach;
  if (m.outcome === "overshoots" || m.outcome === "late-and-overshoots") {
    out.push(`Strong reactions plus ${months(delay)} of delay make the centre swing past the target. It keeps pushing on news of a shortage that has already been fixed. Lower the reaction strength or cut the delay.`);
  }
  if (m.closed === null || m.closed > 6) {
    const parts = [loop.layers && `${months(loop.layers)} in reporting layers`, loop.vetoes && `${months(loop.vetoes)} at approval points`].filter(Boolean);
    if (parts.length) out.push(`The centre can't act before month ${crisis.onset + delay}: ${parts.join(" and ")}.`);
    if (loop.filtering >= 40 && loop.layers >= 3) out.push(`Softened reports make the centre think the problem is ${pct(1 - passOn(loop.filtering) ** loop.layers)} smaller than it is, so it reacts too weakly at first.`);
  }
  if (crisis.localReach < 0.3) out.push("Local units can't do much here. Only a centre can lend at this scale, so a fast centre matters most.");
  else if (reach >= 0.4) out.push(`Local units cover ${pct(reach)} of the need without waiting for anyone. That is the shortest feedback loop there is.`);
  if (crisis.compounding && m.closed !== null && m.closed > 10) out.push("Every month without an answer made the epidemic bigger, so the late response had more to do.");
  if (m.letGo !== null && m.letGo > 6) out.push(`It took ${months(m.letGo)} to scale back after the crisis eased. The news that things are better travels just as slowly.`);
  if (!out.length) out.push("A short loop with a measured reaction: the system hears early, acts in proportion, and stops in time.");
  return out;
}

/** A replayable feedback run: a system's loop, a crisis, the full history, and how far the viewer has played it. */
export class FeedbackSession {
  system: SystemKey;
  crisisKey: CrisisKey;
  loop: Loop;
  history: FeedbackSample[] = [];
  metrics!: FeedbackMetrics;
  events: FeedbackEvent[] = [];
  /** How far playback has reached. */
  month = 0;

  constructor(system: SystemKey = "nk", crisis: CrisisKey = "drought") {
    this.system = system;
    this.crisisKey = crisis;
    this.loop = { ...FEEDBACK_PRESETS[system] };
    this.recompute();
  }

  get crisis(): Crisis {
    return CRISES[this.crisisKey];
  }

  get finished(): boolean {
    return this.month >= FEEDBACK_HORIZON;
  }

  load(system: SystemKey): void {
    this.system = system;
    this.loop = { ...FEEDBACK_PRESETS[system] };
    this.recompute();
  }

  setCrisis(key: CrisisKey): void {
    this.crisisKey = key;
    this.recompute();
  }

  set(key: keyof Loop, value: number): void {
    this.loop[key] = value;
    this.recompute();
  }

  /** The whole run is computed at once; playback only reveals it. */
  recompute(): void {
    this.history = simulateFeedback(this.loop, this.crisis);
    this.metrics = measure(this.history, this.crisis);
    this.events = narrate(this.history, this.crisis, this.loop, this.metrics);
  }

  get reasons(): string[] {
    return explain(this.loop, this.crisis, this.metrics);
  }

  get challenges(): Array<{ challenge: Challenge; met: boolean }> {
    return CHALLENGES.map((challenge) => ({ challenge, met: challenge.met(this.metrics, this.crisis) }));
  }
}
