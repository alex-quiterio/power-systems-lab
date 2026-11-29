import { DRIFT_PRESETS, concentration, effectiveHolders, initialDrift, regimeOf, stepDrift, type DriftSample, type DriftState, type Forces, type Regime, type SystemKey } from "@domain";

export const DRIFT_HORIZON = 600;

/** A replayable drift run: a starting shape, adjustable forces, and the history so far. */
export class DriftSession {
  kind: SystemKey;
  forces: Forces;
  history: DriftSample[] = [];
  private state!: DriftState;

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
  }

  get finished(): boolean {
    return this.history.length > DRIFT_HORIZON;
  }

  advance(years: number): void {
    for (let i = 0; i < years && !this.finished; i++) this.history.push(stepDrift(this.state, this.forces));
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
}
