import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [name, population in millions (2020 census), kind] — kind: p province, m municipality, a autonomous region, s special administrative region */
const UNITS: Array<[string, number, "p" | "m" | "a" | "s"]> = [
  ["Guangdong", 126.0, "p"], ["Shandong", 101.5, "p"], ["Henan", 99.4, "p"], ["Jiangsu", 84.7, "p"], ["Sichuan", 83.7, "p"],
  ["Hebei", 74.6, "p"], ["Hunan", 66.4, "p"], ["Zhejiang", 64.6, "p"], ["Anhui", 61.0, "p"], ["Hubei", 57.8, "p"],
  ["Guangxi", 50.1, "a"], ["Yunnan", 47.2, "p"], ["Jiangxi", 45.2, "p"], ["Liaoning", 42.6, "p"], ["Fujian", 41.5, "p"],
  ["Shaanxi", 39.5, "p"], ["Guizhou", 38.6, "p"], ["Shanxi", 34.9, "p"], ["Chongqing", 32.1, "m"], ["Heilongjiang", 31.9, "p"],
  ["Xinjiang", 25.9, "a"], ["Gansu", 25.0, "p"], ["Shanghai", 24.9, "m"], ["Jilin", 24.1, "p"], ["Inner Mongolia", 24.0, "a"],
  ["Beijing", 21.9, "m"], ["Tianjin", 13.9, "m"], ["Hainan", 10.1, "p"], ["Hong Kong", 7.5, "s"], ["Ningxia", 7.2, "a"],
  ["Qinghai", 5.9, "p"], ["Tibet", 3.6, "a"], ["Macau", 0.7, "s"],
];
const KIND: Record<string, string> = {
  p: "A province run by a party secretary appointed from Beijing. Provinces compete hard on economic growth.",
  m: "A municipality directly under the central government, with provincial rank.",
  a: "An autonomous region for an ethnic minority. Autonomy is nominal: the party secretary, usually Han Chinese, holds power.",
  s: "A special administrative region under 'one country, two systems', with its own laws and currency. Beijing's 2020 National Security Law cut Hong Kong's autonomy sharply.",
};
const PER_ROW = 9;
const provinceNodes: PowerNode[] = UNITS.map(([name, pop, kind], i) => ({
  id: name.toLowerCase().replace(/\s+/g, "-"),
  label: name,
  x: 75 + (i % PER_ROW) * 81,
  y: 350 + Math.floor(i / PER_ROW) * 62,
  radius: Math.round(5 + 9 * Math.sqrt(pop / 126)),
  independence: kind === "s" ? 0.4 : 0.3,
  description: `${KIND[kind]} About ${pop} million people (2020).`,
}));
const PROVINCES = provinceNodes.map((n) => n.id);

export const china: PowerSystem = {
  key: "cn",
  name: "China",
  shortName: "China",
  rows: [[350, "Provinces, regions & cities, by population"]],
  height: 640,
  nodes: [
    { id: "gs", label: "General Secretary", x: 400, y: 55, independence: 0.2, autonomous: true, core: true, description: "Xi Jinping since 2012. Also President and chair of the military commission. Term limits on the presidency were removed in 2018." },
    { id: "psc", label: "Standing Committee", x: 250, y: 150, independence: 0.3, core: true, description: "The Politburo Standing Committee, 7 members. Collective leadership was the norm from the 1990s to 2012." },
    { id: "cmc", label: "Military Commission", x: 560, y: 150, independence: 0.1, description: "The Central Military Commission. 'The party commands the gun.'" },
    { id: "patron", label: "Patronage networks", x: 720, y: 120, independence: 0.4, autonomous: true, informal: true, description: "Loyalists who rose with the leader through his provincial posts. Promotions follow personal trust." },
    { id: "cc", label: "Central Committee", x: 90, y: 245, independence: 0.3, autonomous: true, description: "About 200 senior officials. Formally elects the Politburo and the General Secretary." },
    { id: "ccdi", label: "Discipline Commission", x: 250, y: 245, independence: 0.1, description: "The CCDI. Investigates party members. Its anti-corruption campaign since 2012 has punished millions, including rivals at the top." },
    { id: "sc", label: "State Council", x: 410, y: 245, independence: 0.2, description: "The government: Premier and ministries. Runs the economy under party direction." },
    { id: "npc", label: "People's Congress", x: 560, y: 245, independence: 0.1, description: "About 3,000 delegates. Passes nearly everything put before it." },
    { id: "pla", label: "PLA", x: 720, y: 245, independence: 0.2, description: "The People's Liberation Army, about 2 million troops, loyal to the party rather than the state." },
    ...provinceNodes,
    { id: "soe", label: "State firms", x: 720, y: 600, independence: 0.2, description: "State-owned enterprises in energy, banking, telecoms and steel. Each has a party committee inside." },
    { id: "citizens", label: "Citizens", x: 80, y: 600, independence: 0.3, autonomous: true, description: "About 1.4 billion people. They vote only for local people's congresses, with candidates vetted by the party." },
  ],
  edges: [
    link("gs", "psc", "command", 0.8),
    link("gs", "cmc", "command", 1),
    link("cmc", "pla", "command", 1),
    link("gs", "ccdi", "command", 0.8),
    link("cc", "psc", "mandate", 0.4),
    link("cc", "gs", "mandate", 0.3),
    link("psc", "gs", "check", 0.3),
    link("psc", "sc", "command", 0.8),
    link("psc", "npc", "command", 0.8),
    link("npc", "sc", "check", 0.1),
    ...PROVINCES.map((p) => link("psc", p, "command", 0.6)),
    ...PROVINCES.map((p) => link("sc", p, "command", 0.4)),
    link("sc", "soe", "command", 0.7),
    link("ccdi", "cc", "check", 0.5),
    link("ccdi", "sc", "check", 0.4),
    link("ccdi", "soe", "check", 0.4),
    ...PROVINCES.map((p) => link("ccdi", p, "check", 0.5)),
    link("citizens", "npc", "mandate", 0.1),
    link("gs", "patron", "command", 0.6, true),
    link("patron", "psc", "command", 0.3, true),
    link("patron", "soe", "command", 0.3, true),
    ...PROVINCES.map((p) => link("patron", p, "command", 0.3, true)),
    link("ccdi", "pla", "command", 0.4, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const gs = view.health("gs");
    const psc = view.health("psc");
    if (gs === "captured") out.push({ level: "bad", title: "Captured", why: "With the General Secretary dominant, a captured top steers the whole party-state." });
    else if (gs === "down" && psc === "ok") out.push({ level: "warn", title: "Succession", why: "The Standing Committee can name a new General Secretary, as it did in 1989 and 2012. That is the gap between China and North Korea." });
    else if (gs === "down" || psc !== "ok") out.push({ level: "bad", title: "Blocked", why: "Neither the leader nor the Standing Committee can decide." });
    else out.push({ level: "ok", title: "Working", why: "The Standing Committee decides, with the General Secretary dominant since 2012." });
    const gun = ["cmc", "pla"].filter((id) => view.health(id) === "captured");
    out.push(
      gun.length
        ? { level: "bad", title: "Gun split", why: `The ${gun.map((id) => view.node(id).label).join(" and ")} answer${gun.length > 1 ? "" : "s"} to someone other than the party.` }
        : { level: "ok", title: "Party commands the gun", why: "The army answers to the party through the military commission." },
    );
    return out;
  },
  record: {
    Topology: "A party-state. Party bodies sit above and inside every state organ, from the Standing Committee to the party committee in each ministry, state firm and each of 31 provinces, regions and municipalities.",
    "Source of legitimacy": "Economic growth (about 800 million people lifted out of extreme poverty since 1980), national revival, and the party's claim to history. Censorship and coercion back it up.",
    "Flow of authority": "Top-down through two parallel ladders, party and state, with the party in charge. Provinces get room to experiment on the economy, not on politics.",
    "Veto points": "Formally the Standing Committee decides collectively. Since 2012 power has concentrated in one leader.",
    "Correction loop": "Internal. Policy experiments in provinces get scaled up or dropped, and anti-corruption campaigns discipline officials. There is no public way to remove the leadership. The two-term norm for leaders held from 2002 to 2018.",
    "Single points of failure": "The leader, once collective leadership weakens, and the information reaching the top. Zero-COVID ran until mass protests in late 2022, then ended abruptly.",
    Strengths: "Long-term planning and execution at huge scale, such as high-speed rail and renewables. Unlike North Korea, succession can be handled by the party's own institutions.",
    "Drift tendency": "From collective leadership toward personal rule since 2012, with term limits removed and loyalty valued over competence.",
  },
  lesson: "Institutions can make even a one-party state predictable, and one leader can unmake them.",
};
