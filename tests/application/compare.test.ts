import { expect, test } from "bun:test";
import { compareSystems, rankWeakPoints } from "@application";

test("the leader is North Korea's weakest point", () => {
  expect(rankWeakPoints("nk", "capture", 1, false)[0]?.id).toBe("leader");
});

test("the UN has six nodes whose capture stops binding decisions", () => {
  const un = compareSystems().measured.find((r) => r.system === "un");
  expect(un?.decisionBlockers).toBe(6);
});
