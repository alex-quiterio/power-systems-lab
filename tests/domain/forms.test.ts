import { describe, expect, test } from "bun:test";
import { POWER_FAMILIES, POWER_QUIZ, REFERENCES, SYSTEMS, activeNetwork } from "@domain";

describe("kinds of power", () => {
  test("every example experiment points at nodes that exist", () => {
    for (const f of POWER_FAMILIES)
      for (const form of f.forms) {
        const a = form.action;
        if (!a || a.kind !== "strike") continue;
        const ids = new Set(activeNetwork(SYSTEMS[a.system], !!a.informal).nodes.map((n) => n.id));
        for (const id of [...(a.captured ?? []), ...(a.offline ?? [])]) expect(ids.has(id)).toBe(true);
      }
  });

  test("every quiz answer is a form in its family, and every family is quizzed", () => {
    for (const q of POWER_QUIZ) {
      const fam = POWER_FAMILIES.find((f) => f.id === q.family);
      expect(fam?.forms.some((f) => f.id === q.answer)).toBe(true);
    }
    for (const f of POWER_FAMILIES) expect(POWER_QUIZ.some((q) => q.family === f.id)).toBe(true);
  });

  test("every family cites the literature", () => {
    for (const f of POWER_FAMILIES) for (const r of f.refs) expect(REFERENCES[r]).toBeDefined();
  });
});
