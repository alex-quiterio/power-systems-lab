import { DRIFT_PRESETS, REGIME_BANDS, concentration, effectiveHolders, initialDrift, regimeOf, stepDrift, type DriftSample, type DriftState, type Forces, type Regime, type SystemKey } from "@domain";

export const DRIFT_HORIZON = 600;

export type DriftEventKind = "shock" | "regime" | "erosion" | "apathy" | "user";

export interface DriftEvent {
  year: number;
  kind: DriftEventKind;
  title: string;
  text: string;
}

const FORCE_NAMES: Record<keyof Forces, string> = {
  accumulation: "power begets power (α)",
  checks: "strength of checks (b₀)",
  participation: "participation (q₀)",
  threat: "external threat (θ)",
};
const REGIME_MEANING: Record<Regime, string> = {
  Diffuse: "power is spread thin across many small actors",
  Plural: "several centres balance each other",
  Concentrating: "a few actors are pulling ahead of the rest",
  Captured: "one actor holds most of the power",
};
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** A replayable drift run: a starting shape, adjustable forces, the history so far and the events in it. */
export class DriftSession {
  kind: SystemKey;
  forces: Forces;
  history: DriftSample[] = [];
  /** Power shares of every actor, one array per year. */
  snapshots: number[][] = [];
  events: DriftEvent[] = [];
  private state!: DriftState;
  private flags = { erosion: false, apathy: false };
  /** The last regime reported, so small wobbles across a band edge are not logged as changes. */
  private committed: Regime = "Plural";

  constructor(kind: SystemKey) {
    this.kind = kind;
    this.forces = { ...DRIFT_PRESETS[kind] };
    this.restart();
  }

  load(kind: SystemKey): void {
    this.kind = kind;
    this.forces = { ...DRIFT_PRESETS[kind] };
    this.restart();
  }

  restart(): void {
    this.state = initialDrift(this.kind, this.forces);
    this.history = [{ concentration: concentration(this.state.shares), checks: this.state.checks, participation: this.state.participation }];
    this.snapshots = [[...this.state.shares]];
    this.events = [];
    this.flags = { erosion: false, apathy: false };
    this.committed = regimeOf(this.history[0]!.concentration);
  }

  /** Change a force. Mid-run changes are recorded as the viewer's intervention. */
  setForce(key: keyof Forces, value: number): void {
    this.forces[key] = value;
    if (this.year === 0 || this.finished) return;
    const title = `You set ${FORCE_NAMES[key]} to ${(value / 100).toFixed(2)}`;
    const last = this.events[this.events.length - 1];
    const event: DriftEvent = { year: this.year, kind: "user", title, text: "Your intervention. Compare the lines before and after this year." };
    if (last && last.kind === "user" && last.year === this.year && last.title.includes(FORCE_NAMES[key])) this.events[this.events.length - 1] = event;
    else this.events.push(event);
  }

  get finished(): boolean {
    return this.history.length > DRIFT_HORIZON;
  }

  advance(years: number): void {
    for (let i = 0; i < years && !this.finished; i++) {
      const prev = this.history[this.history.length - 1]!;
      const sample = stepDrift(this.state, this.forces);
      this.history.push(sample);
      this.snapshots.push([...this.state.shares]);
      this.detect(prev, sample, this.history.length - 1);
    }
  }

  private detect(prev: DriftSample, now: DriftSample, year: number) {
    const jump = now.concentration - prev.concentration;
    if (now.shock && Math.abs(jump) >= 0.02) {
      this.events.push({
        year,
        kind: "shock",
        title: `Shock: one actor jumps to ${pct(now.shock.share)} of all power`,
        text: `A sudden windfall, war or scandal favoured one actor. Concentration moved from ${prev.concentration.toFixed(2)} to ${now.concentration.toFixed(2)}.`,
      });
    }
    // Hysteresis: report a regime change only once concentration is clearly past the band edge.
    const after = regimeOf(now.concentration);
    if (after !== this.committed) {
      const edges = REGIME_BANDS.map(([lo]) => lo).filter((x) => x > 0);
      const edge = edges.reduce((best, e) => (Math.abs(e - now.concentration) < Math.abs(best - now.concentration) ? e : best), edges[0]!);
      const margin = Math.max(0.005, edge * 0.15);
      if (Math.abs(now.concentration - edge) >= margin) {
        const before = this.committed;
        this.committed = after;
        this.events.push({ year, kind: "regime", title: `${before} → ${after}`, text: `Concentration moved ${now.concentration > prev.concentration ? "up" : "down"} into a new band: ${REGIME_MEANING[after]}.` });
      }
    }
    const base = this.forces.checks / 100;
    if (!this.flags.erosion && base > 0.1 && now.checks < base / 2) {
      this.flags.erosion = true;
      this.events.push({ year, kind: "erosion", title: "Checks eroded to half their baseline", text: "Concentrated power is now wearing down the checks against it, which lets it grow further." });
    }
    if (!this.flags.apathy && this.forces.participation >= 25 && now.participation < 0.15) {
      this.flags.apathy = true;
      this.events.push({ year, kind: "apathy", title: "Participation collapsed below 0.15", text: "People have stopped taking part, so the checks can no longer rebuild themselves." });
    }
  }

  get year(): number {
    return this.history.length - 1;
  }

  get shares(): readonly number[] {
    return this.state.shares;
  }

  get regime(): Regime {
    return regimeOf(this.history[this.history.length - 1]!.concentration);
  }

  get holders(): number {
    return effectiveHolders(this.state.shares);
  }

  /** Effective number of holders in a given year. */
  holdersAt(year: number): number {
    return effectiveHolders(this.snapshots[year] ?? this.state.shares);
  }
}
