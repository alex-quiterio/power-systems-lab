import type { SystemKey } from "@domain/network";

/** Qualitative 1–5 scores. Judgment calls, meant to be argued with. */
export const JUDGMENTS: Array<[string, Record<SystemKey, number>]> = [
  ["Decision speed", { ch: 2, al: 2, au: 2, mm: 3, ir: 3, zp: 2, vn: 4, jp: 2, cn: 4, in: 2, ca: 3, nk: 5, ru: 4, us: 2, eu: 2, un: 1, rj: 3, kd: 2 }],
  ["Error correction", { ch: 5, al: 1, au: 2, mm: 1, ir: 2, zp: 4, vn: 2, jp: 3, cn: 2, in: 3, ca: 4, nk: 1, ru: 1, us: 4, eu: 3, un: 2, rj: 4, kd: 2 }],
  ["Inclusion", { ch: 4, al: 2, au: 3, mm: 1, ir: 2, zp: 5, vn: 1, jp: 3, cn: 1, in: 4, ca: 4, nk: 1, ru: 1, us: 3, eu: 4, un: 3, rj: 5, kd: 3 }],
  ["Acts at scale", { ch: 3, al: 1, au: 2, mm: 2, ir: 3, zp: 1, vn: 4, jp: 4, cn: 5, in: 3, ca: 3, nk: 4, ru: 4, us: 5, eu: 4, un: 2, rj: 2, kd: 1 }],
  ["Resists outside pressure", { ch: 4, al: 2, au: 2, mm: 2, ir: 4, zp: 2, vn: 3, jp: 3, cn: 4, in: 3, ca: 3, nk: 4, ru: 4, us: 4, eu: 3, un: 2, rj: 1, kd: 1 }],
];
