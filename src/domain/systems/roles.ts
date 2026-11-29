import type { SystemKey } from "@domain/network";

/** Equivalent positions across systems, so the same strike can be applied to two of them. */
export type Role = "top" | "legislature" | "army" | "courts" | "security" | "largest";

export const ROLE_LABELS: Record<Role, string> = {
  top: "the top",
  legislature: "the legislature",
  army: "the army",
  courts: "the courts",
  security: "the security service",
  largest: "the largest region",
};

/** Node id playing each role. A missing role means the system has no equivalent. */
export const ROLES: Record<SystemKey, Partial<Record<Role, string>>> = {
  nk: { top: "leader", army: "kpa", security: "mss", largest: "south-pyongan" },
  cn: { top: "gs", legislature: "npc", army: "pla", security: "ccdi", largest: "guangdong" },
  vn: { top: "gs", legislature: "na", army: "army", security: "mps", largest: "ho-chi-minh-city" },
  mm: { top: "cinc", legislature: "parliament", army: "army", courts: "courts", security: "ministries", largest: "yangon" },
  ru: { top: "pres", legislature: "duma", army: "army", courts: "court", security: "fsb", largest: "central" },
  ir: { top: "leader", legislature: "majlis", army: "irgc", courts: "judiciary", security: "basij", largest: "tehran" },
  jp: { top: "pm", legislature: "hor", army: "sdf", courts: "court", largest: "kanto" },
  in: { top: "pm", legislature: "ls", army: "army", courts: "court", security: "agencies", largest: "UP" },
  ch: { top: "council", legislature: "nc", army: "army", courts: "court", largest: "ZH" },
  ca: { top: "pm", legislature: "commons", army: "army", courts: "court", largest: "ON" },
  us: { top: "pres", legislature: "house", army: "mil", courts: "court", largest: "CA" },
  eu: { top: "comm", legislature: "ep", courts: "cjeu", largest: "DE" },
  au: { top: "commission", legislature: "assembly", courts: "court", security: "psc" },
  al: { top: "summit", legislature: "parliament", army: "jdc", largest: "EG" },
  un: { top: "sg", legislature: "ga", courts: "icj", largest: "m2" },
  rj: { top: "gc", legislature: "gc", army: "sdf", largest: "r1" },
  zp: { top: "ccri", army: "ezln", largest: "realidad" },
  kd: { army: "pkk", largest: "krg" },
};
