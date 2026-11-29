import { describe, expect, test } from "bun:test";
import { CRISES, FEEDBACK_PRESETS, simulateFeedback, totalDelay, type Loop } from "@domain";
import { FeedbackSession, measure } from "@application";

const base: Loop = { layers: 2, filtering: 0, vetoes: 1, gain: 40, local: 0 };
const run = (loop: Loop, crisis = CRISES.drought) => measure(simulateFeedback(loop, crisis), crisis);

describe("feedback", () => {
  test("the centre cannot act before the news and the approvals arrive", () => {
    const m = run({ ...base, layers: 4, vetoes: 3 });
    expect(m.reportArrives).toBe(4);
    expect(m.firstAction).toBeGreaterThanOrEqual(totalDelay({ ...base, layers: 4, vetoes: 3 }));
  });

  test("more delay with the same reaction strength means more overshoot", () => {
    const short = run({ ...base, gain: 70 });
    const long = run({ ...base, gain: 70, layers: 4, vetoes: 4 });
    expect(long.overshoot).toBeGreaterThan(short.overshoot);
  });

  test("filtered reports make the first response weaker and later", () => {
    const honest = run({ ...base, layers: 5 });
    const fearful = run({ ...base, layers: 5, filtering: 90 });
    expect(fearful.closed ?? 999).toBeGreaterThan(honest.closed ?? 999);
  });

  test("local discretion closes the gap faster in a drought, but barely helps in a bank run", () => {
    expect(run({ ...base, local: 90 }).closed!).toBeLessThan(run(base).closed!);
    const panic = CRISES.panic;
    const localGain = run(base, panic).unmet - run({ ...base, local: 90 }, panic).unmet;
    const droughtGain = run(base).unmet - run({ ...base, local: 90 }).unmet;
    expect(localGain).toBeLessThan(droughtGain);
  });

  test("an unanswered epidemic grows", () => {
    const h = simulateFeedback({ ...base, layers: 8, vetoes: 6, gain: 5 }, CRISES.epidemic);
    expect(h[40]!.need).toBeGreaterThan(CRISES.epidemic.baseNeed(40));
  });

  test("runs are deterministic and every preset settles to a finite response", () => {
    for (const loop of Object.values(FEEDBACK_PRESETS)) {
      const a = simulateFeedback(loop, CRISES.drought);
      expect(a).toEqual(simulateFeedback(loop, CRISES.drought));
      expect(a.every((s) => Number.isFinite(s.central))).toBe(true);
    }
  });

  test("the session narrates the crisis and its end", () => {
    const s = new FeedbackSession("nk", "drought");
    expect(s.events[0]!.kind).toBe("crisis");
    expect(s.events.some((e) => e.kind === "eases")).toBe(true);
    expect(s.reasons.length).toBeGreaterThan(0);
  });
});
