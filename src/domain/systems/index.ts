import type { PowerSystem, SystemKey } from "@domain/network";
import { northKorea } from "./north-korea.ts";
import { unitedStates } from "./united-states.ts";
import { unCharter } from "./un-charter.ts";
import { rojava } from "./rojava.ts";
import { russia } from "./russia.ts";
import { europeanUnion } from "./european-union.ts";
import { china } from "./china.ts";
import { india } from "./india.ts";
import { canada } from "./canada.ts";
import { kurds } from "./kurds.ts";
import { japan } from "./japan.ts";
import { vietnam } from "./vietnam.ts";
import { iran } from "./iran.ts";
import { myanmar } from "./myanmar.ts";
import { africanUnion } from "./african-union.ts";
import { arabLeague } from "./arab-league.ts";
import { switzerland } from "./switzerland.ts";
import { zapatistas } from "./zapatistas.ts";

export { JUDGMENTS } from "./judgments.ts";
export { ROLES, ROLE_LABELS, type Role } from "./roles.ts";
export { COMPARISON_PATHS, type ComparisonPath } from "./paths.ts";
export { LESSONS, type Lesson, type LessonAction } from "./lessons.ts";
export { POWER_FAMILIES, POWER_QUIZ, type PowerFamily, type PowerForm, type PowerQuizItem } from "./forms.ts";
export { REFERENCES, type RefKey } from "./references.ts";
export { TERMS, SYSTEM_TYPES, type TermKey } from "./glossary.ts";

export interface SystemGroup {
  title: string;
  blurb: string;
  /** What defines the group. */
  definition: string;
  /** Observable signs that place a system in this group. */
  signs: string[];
  keys: SystemKey[];
}

/** Systems grouped by kind, roughly from most to least centralised. */
export const SYSTEM_GROUPS: SystemGroup[] = [
  {
    title: "Autocracies",
    blurb: "One party or one leader holds power, and there is no legal way to vote them out.",
    definition: "Power is held by one leader, family or party, and the people governed can't remove them through free and fair elections.",
    signs: [
      "No legal opposition, or one that is never allowed to win",
      "Courts, media and elections answer to the rulers",
      "Succession is decided inside the elite",
      "Dissent is punished",
    ],
    keys: ["nk", "cn", "vn", "mm", "ru", "ir"],
  },
  {
    title: "Democracies",
    blurb: "Power changes hands through competitive elections, checked by courts and a free press.",
    definition: "The people governed choose their rulers, and can remove them, through free, fair and regular elections. The law limits what rulers can do.",
    signs: [
      "Elections the government can actually lose",
      "Courts independent of the government",
      "A free press and freedom to organise",
      "Losers hand over power peacefully",
    ],
    keys: ["jp", "in", "ca", "us", "ch"],
  },
  {
    title: "Unions of states",
    blurb: "Sovereign states pool some decisions and keep the rest.",
    definition: "Sovereign states set up shared institutions by treaty. Members stay states, and the union has only the powers they give it.",
    signs: [
      "Membership by treaty, and members can leave (the UK left the EU in 2020)",
      "Decisions taken by the members' representatives",
      "Majority voting where powers are pooled, consent or veto everywhere else",
      "No army or tax of its own, or only a small one",
    ],
    keys: ["eu", "au", "al", "un"],
  },
  {
    title: "Beyond the state",
    blurb: "Self-government without a state of its own, or across several.",
    definition: "Political communities that govern themselves without a recognised state of their own, or across the borders of several states.",
    signs: [
      "Authority comes from assemblies, movements or a shared identity, not a state",
      "No seat at the United Nations",
      "Survival depends on neighbouring states and outside allies",
    ],
    keys: ["rj", "zp", "kd"],
  },
];

export const SYSTEM_ORDER: SystemKey[] = SYSTEM_GROUPS.flatMap((g) => g.keys);
export const groupOf = (key: SystemKey): SystemGroup => SYSTEM_GROUPS.find((g) => g.keys.includes(key))!;
export const SYSTEMS: Record<SystemKey, PowerSystem> = { nk: northKorea, vn: vietnam, jp: japan, cn: china, ru: russia, in: india, ca: canada, us: unitedStates, eu: europeanUnion, un: unCharter, rj: rojava, kd: kurds, ir: iran, zp: zapatistas, mm: myanmar, au: africanUnion, al: arabLeague, ch: switzerland };
export const isSystemKey = (v: unknown): v is SystemKey => typeof v === "string" && (SYSTEM_ORDER as string[]).includes(v);
