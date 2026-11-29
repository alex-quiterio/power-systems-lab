#!/usr/bin/env bun
/**
 * Rank the weakest nodes of a system from the terminal.
 *   bun run cli:weak -- us --mode capture --norm 0.4 --informal
 */
import { SYSTEMS, SYSTEM_ORDER, isSystemKey } from "@domain";
import { rankWeakPoints, type StrikeMode } from "@application";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const keys = args.filter((a) => isSystemKey(a));
const mode: StrikeMode = flag("mode") === "knockout" ? "knockout" : "capture";
const norm = Number(flag("norm") ?? 1);
const informal = args.includes("--informal");

for (const key of keys.length ? keys : SYSTEM_ORDER) {
  if (!isSystemKey(key)) continue;
  console.log(`\n${SYSTEMS[key].name} · ${mode} · checks used ${Math.round(norm * 100)}%${informal ? " · informal power on" : ""}`);
  for (const w of rankWeakPoints(key, mode, norm, informal).slice(0, 5)) {
    const bar = "█".repeat(Math.round(w.lost * 20)).padEnd(20, "·");
    console.log(`  ${w.name.padEnd(22)} ${bar} ${String(Math.round(w.lost * 100)).padStart(3)}%${w.decisionLost ? "  stops decisions" : ""}`);
  }
}
