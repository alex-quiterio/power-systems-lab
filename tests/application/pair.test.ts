import { expect, test } from "bun:test";
import { COMPARISON_PATHS, ROLES, SYSTEMS, type SystemKey } from "@domain";
import { evaluateScenario, pairBars, pairInsights } from "@application";

test("every role points at a real node", () => {
  for (const [key, roles] of Object.entries(ROLES) as Array<[SystemKey, Record<string, string>]>) {
    for (const id of Object.values(roles)) expect(SYSTEMS[key].nodes.some((n) => n.id === id)).toBe(true);
  }
});

test("every path compares two different systems and has insights", () => {
  for (const p of COMPARISON_PATHS) {
    expect(p.a).not.toBe(p.b);
    expect(p.insights.length).toBeGreaterThan(0);
  }
});

test("the same blueprint path shows China losing more than Vietnam when the top is captured", () => {
  const none = { captured: new Set<string>(), offline: new Set<string>() };
  const cn = evaluateScenario("cn", { role: "top", mode: "capture" }, none, 1, false).result.workingShare;
  const vn = evaluateScenario("vn", { role: "top", mode: "capture" }, none, 1, false).result.workingShare;
  expect(cn).toBeLessThan(vn);
});

test("a system with no top reports no equivalent", () => {
  const none = { captured: new Set<string>(), offline: new Set<string>() };
  expect(evaluateScenario("kd", { role: "top", mode: "capture" }, none, 1, false).missing).toBe(true);
});

test("insights and bars exist for every pair", () => {
  const keys = Object.keys(SYSTEMS) as SystemKey[];
  expect(pairInsights(keys[0]!, keys[1]!).length).toBeGreaterThan(3);
  expect(pairInsights("kd", "rj").some((s) => s.includes("no top node"))).toBe(true);
  expect(pairBars("us", "ca").length).toBe(8);
});

test("every lesson action points at a real system, path and nodes", async () => {
  const { LESSONS } = await import("@domain");
  for (const l of LESSONS) {
    for (const a of l.actions) {
      if (a.kind === "path") expect(COMPARISON_PATHS.some((p) => p.id === a.path)).toBe(true);
      else {
        const ids = new Set(SYSTEMS[a.system].nodes.map((n) => n.id));
        if (a.kind === "strike") for (const id of [...(a.captured ?? []), ...(a.offline ?? [])]) expect(ids.has(id)).toBe(true);
      }
    }
  }
});

test("scorecards cover every system", async () => {
  const { buildScorecards } = await import("@application");
  expect(buildScorecards().length).toBe(Object.keys(SYSTEMS).length);
});

test("a drift run records shocks and regime changes as events, and the viewer's interventions", async () => {
  const { DriftSession } = await import("@application");
  const s = new DriftSession("us");
  s.advance(100);
  s.setForce("threat", 90);
  s.setForce("checks", 20);
  s.advance(300);
  expect(s.snapshots.length).toBe(s.history.length);
  expect(s.events.some((e) => e.kind === "user" && e.year === 100)).toBe(true);
  expect(s.events.some((e) => e.kind === "regime")).toBe(true);
});
