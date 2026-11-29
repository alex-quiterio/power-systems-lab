import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

const DISTRICT_NAMES = ["Qamishli", "Hasakah", "Kobani", "Raqqa", "Busayrah", "Hajin"];
const districts: PowerNode[] = DISTRICT_NAMES.map((name, i) => ({
  id: `d${i + 1}`,
  label: name,
  x: 70 + i * 132,
  y: 290,
  independence: 0.3,
  description: `The district council of ${name}: delegates from its communes.`,
}));
/** Two communes per district stand in for the thousands that exist. */
const communes: PowerNode[] = Array.from({ length: 12 }, (_, i) => {
  const place = DISTRICT_NAMES[Math.floor(i / 2)]!;
  return {
    id: `c${i + 1}`,
    label: "",
    name: `A commune in ${place}${i % 2 ? " (rural)" : " (town)"}`,
    x: 50 + i * 63.6,
    y: 420,
    independence: 0.5,
    autonomous: true,
    description: `One of the many communes around ${place}: a neighbourhood or village assembly of a few hundred households. Handles local needs and disputes.`,
  };
});
const districtOf = (commune: number) => `d${Math.floor(commune / 2) + 1}`;
const REGIONS: Array<[string, string[]]> = [
  ["r1", ["d1", "d2"]],
  ["r2", ["d3", "d4"]],
  ["r3", ["d5", "d6"]],
];

export const rojava: PowerSystem = {
  key: "rj",
  name: "Rojava (AANES)",
  shortName: "Rojava",
  rows: [
    [170, "Regions"],
    [290, "District councils"],
    [420, "Communes (2 shown per district)"],
  ],
  nodes: [
    { id: "gc", label: "General Council", x: 320, y: 60, independence: 0.3, core: true, description: "The legislature of the whole administration, made of delegates from the regions. Co-chaired by a woman and a man." },
    { id: "ex", label: "Executive Council", x: 500, y: 60, independence: 0.2, description: "Runs day-to-day administration under the General Council's mandate." },
    { id: "ks", label: "Women's movement", x: 680, y: 60, independence: 0.5, autonomous: true, description: "Kongra Star and the women's councils. A parallel structure at every level, with a veto on women's issues." },
    { id: "r1", label: "Jazira", x: 180, y: 170, independence: 0.3, description: "Regional council." },
    { id: "r2", label: "Euphrates", x: 400, y: 170, independence: 0.3, description: "Regional council." },
    { id: "r3", label: "Deir ez-Zor", x: 620, y: 170, independence: 0.3, description: "Regional council. Arab-majority, where Kurdish-led rule was contested." },
    ...districts,
    ...communes,
    { id: "pyd", label: "PYD (party)", x: 110, y: 60, independence: 0.5, autonomous: true, informal: true, description: "The dominant party. Critics say its cadres steer the councils from behind." },
    { id: "sdf", label: "SDF (army)", x: 760, y: 250, independence: 0.3, autonomous: true, informal: true, description: "The Syrian Democratic Forces. Formally under civil authority, in practice a power of its own." },
  ],
  edges: [
    ...communes.map((c, i) => link(c.id, districtOf(i), "mandate", 0.6)),
    ...communes.map((c, i) => link(districtOf(i), c.id, "command", 0.2)),
    ...REGIONS.flatMap(([r, ds]) => ds.map((d) => link(d, r, "mandate", 0.6))),
    ...REGIONS.flatMap(([r, ds]) => ds.map((d) => link(r, d, "command", 0.3))),
    ...REGIONS.map(([r]) => link(r, "gc", "mandate", 0.5)),
    link("gc", "ex", "mandate", 0.6),
    ...REGIONS.map(([r]) => link("ex", r, "command", 0.4)),
    link("ks", "gc", "check", 0.5),
    link("ks", "ex", "check", 0.5),
    ...REGIONS.map(([r]) => link("ks", r, "check", 0.4)),
    link("pyd", "gc", "command", 1, true),
    link("pyd", "ex", "command", 1, true),
    ...REGIONS.map(([r]) => link("pyd", r, "command", 0.4, true)),
    link("pyd", "sdf", "command", 0.6, true),
    link("sdf", "r3", "command", 0.3, true),
    link("sdf", "r2", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const gc = view.health("gc");
    const ex = view.health("ex");
    if (gc === "captured" || ex === "captured") out.push({ level: "bad", title: "Captured", why: "Region-wide decisions now serve whoever holds the top councils." });
    else if (gc === "down" || ex === "down") out.push({ level: "bad", title: "Blocked", why: "No region-wide decisions while the top councils are down." });
    else out.push({ level: "ok", title: "Working", why: "Region-wide decisions come from delegates mandated from below." });
    const n = communes.filter((c) => view.working(c.id)).length;
    out.push({ level: n >= 10 ? "ok" : n >= 6 ? "warn" : "bad", title: `${n} of 12 local`, why: "Communes that can still decide for themselves." });
    return out;
  },
  record: {
    Topology: "A confederation. Communes elect district councils, districts elect regional councils, regions send delegates to a General Council. A parallel women's structure sits at every level.",
    "Source of legitimacy": "A Social Contract (2014, revised 2023), assemblies, and co-chairs (one woman, one man) on every post.",
    "Flow of authority": "Formally bottom-up mandates with coordination flowing down. Informally, party cadres and the military command from the top.",
    "Veto points": "Women's councils on women's issues, consensus in communes, and quotas for Arab, Syriac and other communities.",
    "Correction loop": "Delegates can be recalled, and assemblies meet often. Mistakes can be fixed locally without waiting for the top.",
    "Single points of failure": "The informal party and military network that sits outside the formal chain. Also outside dependence: US military support and oil revenue.",
    Strengths: "Local failure stays local, many people take part, and it survives decapitation because the communes keep running.",
    "Drift tendency": "War pulls decisions toward the military, people tire of meetings, and the party becomes the state. After Assad fell in 2024, much of it was folded into Damascus.",
  },
  lesson: "A decentralised formal design can hide a centralised informal one. Map both.",
};
