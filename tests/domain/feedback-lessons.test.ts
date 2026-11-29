import { describe, expect, test } from "bun:test";
import { LESSONS, type LessonAction } from "@domain";
import { FeedbackSession } from "@application";

/** Runs a lesson's feedback experiment exactly as the "Try it" button does. */
const play = (lesson: string, index: number) => {
  const action = LESSONS.find((l) => l.id === lesson)!.actions[index] as Extract<LessonAction, { kind: "feedback" }>;
  const s = new FeedbackSession(action.system, action.crisis);
  Object.assign(s.loop, action.loop ?? {});
  s.recompute();
  return s.metrics;
};

describe("feedback lessons say what the model shows", () => {
  test("filter: honest reports make North Korea faster but overshoot by almost double; calming fixes most of it", () => {
    expect(play("filter", 1).closed!).toBeLessThan(play("filter", 0).closed!);
    expect(play("filter", 1).overshoot).toBeGreaterThan(0.8);
    expect(play("filter", 2).overshoot).toBeLessThan(0.25);
  });

  test("overshoot: the US overshoots and never settles; a gentle hand is steady but slow; one approval point fixes both", () => {
    const base = play("overshoot", 0);
    expect(base.outcome).toBe("late-and-overshoots");
    expect(base.letGo).toBeNull();
    const gentle = play("overshoot", 1);
    expect(gentle.overshoot).toBeLessThan(0.1);
    expect(gentle.closed!).toBeGreaterThan(base.closed!);
    expect(play("overshoot", 2).outcome).toBe("on-time");
  });

  test("stopping: the EU takes over two years to let go, the US with one approval point under one", () => {
    expect(play("stopping", 0).letGo!).toBeGreaterThan(24);
    expect(play("stopping", 2).letGo!).toBeLessThanOrEqual(12);
  });

  test("edges: without local discretion Switzerland takes half again as long", () => {
    expect(play("edges", 1).closed!).toBeGreaterThanOrEqual(1.5 * play("edges", 0).closed!);
  });

  test("outrun: the EU meets a bank run only as it ends; with a central bank, in five months, and stops in time", () => {
    expect(6 + play("outrun", 0).closed!).toBeGreaterThanOrEqual(20);
    const cb = play("outrun", 1);
    expect(cb.closed!).toBeLessThanOrEqual(5);
    expect(cb.letGo!).toBeLessThanOrEqual(12);
  });
});
