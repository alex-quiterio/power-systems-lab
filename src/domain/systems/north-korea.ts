import { link, type PowerNode, type PowerSystem } from "@domain/network";

/** [name, population in millions (2008 census, the latest published), kind, borders China or the DMZ] */
const UNITS: Array<[string, number, string, boolean]> = [
  ["Pyongyang", 3.26, "the capital, where the elite live by permission", false],
  ["South Pyongan", 4.05, "a province", false],
  ["North Pyongan", 2.73, "a province", true],
  ["South Hamgyong", 3.07, "a province", false],
  ["North Hamgyong", 2.33, "a province, home to several political prison camps", true],
  ["South Hwanghae", 2.31, "a province", true],
  ["North Hwanghae", 2.11, "a province", false],
  ["Kangwon", 1.48, "a province on the DMZ", true],
  ["Chagang", 1.3, "a province with much of the arms industry", true],
  ["Ryanggang", 0.72, "a province on the Chinese border, a smuggling route", true],
  ["Nampo", 0.98, "a special city and the main port", false],
  ["Kaesong", 0.31, "a special city near the DMZ", true],
  ["Rason", 0.2, "a special economic zone bordering China and Russia", true],
];
const ids = UNITS.map(([name]) => name.toLowerCase().replace(/\s+/g, "-"));

const units: PowerNode[] = UNITS.map(([name, pop, kind, border], i) => ({
  id: ids[i]!,
  label: name,
  x: i < 7 ? 75 + i * 108 : 129 + (i - 7) * 108,
  y: i < 7 ? 320 : 400,
  radius: Math.round(7 + 8 * Math.sqrt(pop / 4.05)),
  independence: 0.1,
  description: `${name[0]!.toUpperCase()}${name.slice(1)}: ${kind}. About ${pop} million people. Run by a party committee appointed from Pyongyang${border ? "; the army is also present in force" : ""}.`,
}));
const BORDER = ids.filter((_, i) => UNITS[i]![3]);

export const northKorea: PowerSystem = {
  key: "nk",
  name: "North Korea",
  shortName: "North Korea",
  rows: [
    [190, "Pillars"],
    [320, "Provinces & special cities"],
  ],
  nodes: [
    { id: "leader", label: "Supreme Leader", x: 400, y: 60, independence: 0, autonomous: true, core: true, description: "Kim Jong Un. Heads the party, the state and the army at once." },
    { id: "party", label: "Workers' Party", x: 130, y: 190, independence: 0.1, description: "Its Organisation and Guidance Department vets and places every official." },
    { id: "sac", label: "State Affairs Comm.", x: 310, y: 190, independence: 0.1, description: "The state's top body since 2016, chaired by the leader." },
    { id: "kpa", label: "People's Army", x: 490, y: 190, independence: 0.1, description: "About 1.2 million troops, watched by political officers." },
    { id: "mss", label: "State Security", x: 670, y: 190, independence: 0.1, description: "Secret police. Watches the party and the army and reports only upward." },
    ...units,
    { id: "inminban", label: "Inminban", x: 400, y: 470, independence: 0, description: "Neighbourhood units of 20–40 households in every province. Members report on each other to the party and the police." },
  ],
  edges: [
    ...["party", "sac", "kpa", "mss"].map((to) => link("leader", to, "command", 1)),
    ...ids.map((to) => link("party", to, "command", 0.8)),
    ...ids.map((to) => link("sac", to, "command", 0.5)),
    ...ids.map((to) => link("mss", to, "command", 0.4)),
    ...BORDER.map((to) => link("kpa", to, "command", 0.3)),
    link("mss", "party", "check", 0.4),
    link("mss", "kpa", "check", 0.4),
    link("party", "inminban", "command", 0.8),
    link("mss", "inminban", "command", 0.8),
  ],
  decide(view) {
    const leader = view.health("leader");
    if (leader === "down") return [{ level: "bad", title: "Blocked", why: "Nothing moves without the leader. No one else is allowed to decide." }];
    if (leader === "captured") return [{ level: "bad", title: "Captured", why: "Decisions still flow, at full speed, for whoever holds the apex." }];
    return [{ level: "ok", title: "Working", why: "One node decides everything, fast." }];
  },
  record: {
    Topology: "A star with parallel spokes. Party, state, army and secret police each run their own chain down to 9 provinces and 4 special cities, and the chains meet only at the top.",
    "Source of legitimacy": "A hereditary leader cult (three Kims since 1948) and Juche ideology, backed by surveillance and coercion.",
    "Flow of authority": "Strictly top-down. Information flows up, filtered by fear. Bad news is risky to report.",
    "Veto points": "One. Only the Supreme Leader can say no.",
    "Correction loop": "None in the institutions. A mistake is fixed only if the apex notices and chooses to. Successions in 1994 and 2011 were dynastic.",
    "Single points of failure": "The leader, and the information reaching the leader. The 1990s famine, worst in the northeast, killed hundreds of thousands while reports up the chain understated it.",
    Strengths: "Very fast decisions and long commitments, such as the nuclear programme. Chains that watch each other make a coup from inside very hard.",
    "Drift tendency": "Already at the end point of concentration. The risks are succession crises, information decay, and markets and smuggling along the Chinese border that the centre doesn't fully control.",
  },
  lesson: "When every chain meets at one node, capturing that node captures the state.",
};
