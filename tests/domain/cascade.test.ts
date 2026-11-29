import { describe, expect, test } from "bun:test";
import { SYSTEMS, activeNetwork, displayName, propagate, verdicts } from "@domain";

const run = (key: keyof typeof SYSTEMS, captured: string[], offline: string[] = [], norm = 1, informal = false) => {
  const sys = SYSTEMS[key];
  const net = activeNetwork(sys, informal);
  const outcome = propagate(net, { captured, offline }, norm);
  return { net, outcome, verdicts: verdicts(sys, net, outcome) };
};

describe("cascade", () => {
  test("capturing North Korea's apex captures every node", () => {
    const { net, outcome } = run("nk", ["leader"]);
    expect(outcome.captured.size).toBe(net.nodes.length);
    expect(outcome.working.size).toBe(0);
  });

  test("capturing one North Korean pillar is contained by the parallel chains", () => {
    const { outcome } = run("nk", ["party"]);
    expect(outcome.captured.size).toBe(1);
  });

  test("a captured US President takes the military but not the agencies while checks are used", () => {
    const { outcome } = run("us", ["pres"]);
    expect(outcome.captured.has("mil")).toBe(true);
    expect(outcome.captured.has("agencies")).toBe(false);
  });

  test("the same capture reaches the agencies once checks go unused", () => {
    const { outcome } = run("us", ["pres"], [], 0.3);
    expect(outcome.captured.has("agencies")).toBe(true);
  });

  test("one UN permanent member vetoes binding action without corrupting anything", () => {
    const { outcome, verdicts: v } = run("un", ["ru"]);
    expect(outcome.captured.size).toBe(1);
    expect(v[0]?.title).toBe("Vetoed");
  });

  test("knocking out Rojava's General Council leaves every commune working", () => {
    const { outcome, verdicts: v } = run("rj", [], ["gc"]);
    expect(v[0]?.level).toBe("bad");
    for (let i = 1; i <= 12; i++) expect(outcome.working.has(`c${i}`)).toBe(true);
  });

  test("Rojava's informal party can take the top only when checks weaken", () => {
    expect(run("rj", ["pyd"], [], 1, true).outcome.captured.has("ex")).toBe(false);
    const weak = run("rj", ["pyd"], [], 0.4, true).outcome;
    expect(weak.captured.has("gc")).toBe(true);
    expect(weak.captured.has("c1")).toBe(false);
  });
});

test("every system starts with every node working", () => {
  for (const key of Object.keys(SYSTEMS) as Array<keyof typeof SYSTEMS>) {
    for (const informal of [false, true]) {
      const net = activeNetwork(SYSTEMS[key], informal);
      const outcome = propagate(net, { captured: [], offline: [] }, 1);
      expect(net.nodes.filter((n) => !outcome.working.has(n.id)).map((n) => `${key}:${n.id}`)).toEqual([]);
    }
  }
});

test("every node has a real name, not a numbered placeholder", () => {
  for (const key of Object.keys(SYSTEMS) as Array<keyof typeof SYSTEMS>) {
    const sys = SYSTEMS[key];
    const bad = sys.nodes.filter((n) => /\b\d+$/.test(displayName(sys, n))).map((n) => `${key}:${displayName(sys, n)}`);
    expect(bad).toEqual([]);
  }
});
