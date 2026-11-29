import { describe, expect, test } from "bun:test";
import { COMPARISON_PATHS, LEARNING_PATHS, QUEST_CHAPTERS, type LessonAction } from "@domain";
import { DRIFT_HORIZON, DriftSession, FeedbackSession, OUTCOME_LABELS, evaluateScenario, evaluateStrike, rankWeakPoints } from "@application";

type Of<K extends LessonAction["kind"]> = Extract<LessonAction, { kind: K }>;

const strike = (a: Of<"strike">) =>
  evaluateStrike({ system: a.system, captured: a.captured ?? [], offline: a.offline ?? [], normStrength: a.norm ?? 1, includeInformal: !!a.informal });
const feedback = (a: Of<"feedback">) => {
  const s = new FeedbackSession(a.system, a.crisis);
  Object.assign(s.loop, a.loop ?? {});
  s.recompute();
  return s.metrics;
};
const drift = (a: Of<"drift">) => {
  const s = new DriftSession(a.system);
  Object.assign(s.forces, a.forces ?? {});
  s.restart();
  s.advance(DRIFT_HORIZON);
  return s;
};
const step = (path: string, i: number) => LEARNING_PATHS.find((p) => p.id === path)!.steps[i]!;
const chosen = (path: string, i: number) => step(path, i).options[step(path, i).answer];

describe("learning paths", () => {
  test("every path is complete and every answer points at an option", () => {
    expect(LEARNING_PATHS.length).toBeGreaterThanOrEqual(4);
    for (const p of LEARNING_PATHS) {
      expect(p.steps.length).toBeGreaterThanOrEqual(4);
      expect(p.takeaways.length).toBeGreaterThan(0);
      for (const s of p.steps) expect(s.options[s.answer]).toBeDefined();
    }
  });

  test("feedback steps whose options are outcomes give the model's outcome", () => {
    const labels = Object.values(OUTCOME_LABELS);
    for (const p of LEARNING_PATHS)
      for (const s of p.steps) {
        if (s.action.kind !== "feedback" || !s.options.every((o) => labels.includes(o))) continue;
        expect(chosen(p.id, p.steps.indexOf(s))).toBe(OUTCOME_LABELS[feedback(s.action).outcome]);
      }
  });

  test("top: capture the leader", () => {
    expect(strike(step("top", 0).action as Of<"strike">).workingShare).toBe(0);
    expect(strike(step("top", 1).action as Of<"strike">).workingShare).toBeGreaterThan(0.9);
    expect(strike(step("top", 2).action as Of<"strike">).workingShare).toBeLessThan(0.2);
    const path = COMPARISON_PATHS.find((p) => p.id === (step("top", 3).action as Of<"path">).path)!;
    const none = { captured: new Set<string>(), offline: new Set<string>() };
    expect(evaluateScenario(path.a, path.try, none, 1, false).result.workingShare).toBe(0);
    expect(evaluateScenario(path.b, path.try, none, 1, false).result.workingShare).toBeGreaterThan(0.9);
    expect(feedback(step("top", 4).action as Of<"feedback">).closed!).toBeGreaterThan(24);
  });

  test("slow: approval points cut both ways", () => {
    const one = feedback(step("slow", 1).action as Of<"feedback">);
    expect(one.outcome).toBe("on-time");
    expect(one.overshoot).toBeLessThan(0.1);
    expect([...strike(step("slow", 2).action as Of<"strike">).outcome.captured].sort()).toEqual(["mil", "pres"]);
    expect([...strike(step("slow", 3).action as Of<"strike">).outcome.captured].sort()).toEqual(["agencies", "mil", "pres"]);
    expect(feedback(step("slow", 4).action as Of<"feedback">).letGo!).toBeGreaterThan(24);
  });

  test("nocentre: damage stays local, except where only a centre will do", () => {
    const rj = strike(step("nocentre", 0).action as Of<"strike">);
    expect(rj.workingShare).toBeGreaterThan(0.9);
    expect(rj.decisionLost).toBe(true);
    const zp = strike(step("nocentre", 1).action as Of<"strike">);
    expect(zp.verdicts[0]!.title).toBe("5 of 5 caracoles");
    expect(drift(step("nocentre", 4).action as Of<"drift">).regime).not.toMatch(/Concentrating|Captured/);
  });

  test("slide: participation goes first, then checks, then capture", () => {
    expect(drift(step("slide", 0).action as Of<"drift">).regime).toBe("Plural");
    const s = drift(step("slide", 1).action as Of<"drift">);
    const year = (kind: string) => s.events.find((e) => e.kind === kind)!.year;
    expect(year("apathy")).toBeLessThan(year("erosion"));
    expect(s.regime).toBe("Captured");
    expect([...strike(step("slide", 2).action as Of<"strike">).outcome.captured]).toContain("agencies");
    expect(feedback(step("slide", 3).action as Of<"feedback">).letGo).toBeNull();
    expect(strike(step("slide", 4).action as Of<"strike">).workingShare).toBeLessThan(0.1);
  });
});

describe("spot the weak point", () => {
  test("each answer is the node the lab ranks worst, in the step's own mode", () => {
    const p = LEARNING_PATHS.find((x) => x.id === "weak")!;
    for (const s of p.steps) {
      const a = s.action as Of<"strike">;
      const mode = a.offline?.length ? "knockout" : "capture";
      const target = (a.offline ?? a.captured)![0];
      expect(rankWeakPoints(a.system, mode, a.norm ?? 1, !!a.informal)[0]!.id).toBe(target!);
    }
  });

  test("China: knocking out the leader does little, capturing him does the most", () => {
    const ko = rankWeakPoints("cn", "knockout", 1, false);
    expect(ko.find((w) => w.id === "gs")!.lost).toBeLessThan(0.15);
    expect(ko[0]!.lost).toBeGreaterThan(0.8);
    expect(rankWeakPoints("cn", "capture", 1, false)[0]!.lost).toBeGreaterThan(0.9);
  });
});

describe("unions, hidden power and the world", () => {
  test("unions: unanimity, population majorities, vetoes, and a slow crisis response", () => {
    const hu = strike(step("unions", 0).action as Of<"strike">);
    expect(hu.verdicts.map((v) => v.title)).toEqual(["Qualified majority", "Vetoed"]);
    const big = strike(step("unions", 1).action as Of<"strike">);
    expect(big.verdicts[0]!.title).toBe("Blocking minority");
    expect(big.workingShare).toBeGreaterThan(0.85);
    const un = strike(step("unions", 2).action as Of<"strike">);
    expect(un.verdicts[0]!.title).toBe("Vetoed");
    expect(un.workingShare).toBeGreaterThan(0.9);
    const au = strike(step("unions", 3).action as Of<"strike">);
    expect(au.verdicts.map((v) => v.level)).toEqual(["bad", "ok", "ok"]);
  });

  test("hidden: elections without power, one vertical against many centres, informal reach", () => {
    const ir = strike(step("hidden", 0).action as Of<"strike">);
    expect(ir.verdicts[0]!.title).toBe("Captured");
    expect(ir.verdicts[1]!.level).toBe("ok");
    const path = COMPARISON_PATHS.find((p) => p.id === (step("hidden", 1).action as Of<"path">).path)!;
    const none = { captured: new Set<string>(), offline: new Set<string>() };
    expect(evaluateScenario(path.a, path.try, none, 1, false).result.workingShare).toBeLessThan(0.15);
    expect(evaluateScenario(path.b, path.try, none, 1, false).result.workingShare).toBeGreaterThan(0.8);
    const ru = strike(step("hidden", 2).action as Of<"strike">).outcome.captured;
    for (const id of ["oligarchs", "pmc", "court", "duma"]) expect(ru.has(id)).toBe(true);
    expect(strike(step("hidden", 3).action as Of<"strike">).verdicts[0]!.level).toBe("ok");
    const weak = strike(step("hidden", 4).action as Of<"strike">);
    expect(weak.verdicts[0]!.title).toBe("Captured");
    expect([...weak.outcome.captured].sort()).toEqual(["ex", "gc", "pyd", "r2", "r3", "sdf"]);
  });

  test("world: five vetoes, one friend inside, clubs, borders, pandemics and war", () => {
    const ranked = rankWeakPoints("un", "capture", 1, false);
    const p5 = ["cn", "fr", "ru", "uk", "usa"];
    for (const id of p5) expect(ranked.find((w) => w.id === id)!.decisionLost).toBe(true);
    expect(strike(step("world", 0).action as Of<"strike">).verdicts[0]!.title).toBe("Vetoed");
    expect(strike(step("world", 2).action as Of<"strike">).verdicts[0]!.title).toBe("Majority only");
    const kd = strike(step("world", 3).action as Of<"strike">);
    expect([...kd.outcome.captured].sort()).toEqual(["ir", "irprov"]);
    expect(kd.verdicts[0]!.title).toBe("2 self-ruled");
    expect(feedback(step("world", 4).action as Of<"feedback">).closed!).toBeGreaterThan(36);
    expect(drift(step("world", 5).action as Of<"drift">).regime).toBe("Captured");
    expect(drift({ kind: "drift", label: "", system: "un" }).regime).toBe("Plural");
  });
});

test("the quest map holds every path exactly once", () => {
  const ids = QUEST_CHAPTERS.flatMap((c) => c.paths);
  expect([...ids].sort()).toEqual(LEARNING_PATHS.map((p) => p.id).sort());
});
