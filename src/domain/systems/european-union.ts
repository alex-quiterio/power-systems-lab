import { link, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in millions (approx., 1 Jan 2024), uses the euro, note] */
const STATES: Array<[string, string, number, boolean, string]> = [
  ["DE", "Germany", 83.4, true, "The largest state and economy. Its population alone is 18.6% of the EU."],
  ["FR", "France", 68.4, true, "A founding member. With Germany, the traditional engine of integration. The EU's only nuclear power."],
  ["IT", "Italy", 59.0, true, "A founding member, and the third-largest economy."],
  ["ES", "Spain", 48.6, true, "Joined in 1986, after the end of Franco's dictatorship."],
  ["PL", "Poland", 36.6, false, "The largest of the 2004 entrants. The Commission froze some of its funds over rule-of-law concerns in 2021–24."],
  ["RO", "Romania", 19.1, false, "Joined in 2007. Fully in the Schengen area since 2025."],
  ["NL", "Netherlands", 17.9, true, "A founding member. Voted down the EU Constitution in 2005, together with France."],
  ["BE", "Belgium", 11.8, true, "A founding member. Hosts the Commission and the Council in Brussels."],
  ["CZ", "Czechia", 10.9, false, "Joined in 2004. Keeps the koruna."],
  ["SE", "Sweden", 10.6, false, "Joined in 1995. Voted against the euro in 2003."],
  ["PT", "Portugal", 10.6, true, "Joined in 1986. Took an EU–IMF bailout in 2011."],
  ["GR", "Greece", 10.4, true, "Joined in 1981. Took three bailouts in 2010–18 and nearly left the euro in 2015."],
  ["HU", "Hungary", 9.6, false, "Has repeatedly used its veto on sanctions and aid to Ukraine. Under Article 7 review for rule-of-law concerns since 2018."],
  ["AT", "Austria", 9.2, true, "Joined in 1995. Militarily neutral."],
  ["BG", "Bulgaria", 6.4, true, "Joined in 2007. Adopted the euro on 1 January 2026."],
  ["DK", "Denmark", 6.0, false, "Has an opt-out from the euro, which it rejected in 2000."],
  ["FI", "Finland", 5.6, true, "Joined in 1995. Joined NATO in 2023."],
  ["SK", "Slovakia", 5.4, true, "Joined in 2004."],
  ["IE", "Ireland", 5.3, true, "Joined in 1973. Ratifies treaty changes by referendum, and rejected two before approving them."],
  ["HR", "Croatia", 3.9, true, "The newest member, joined in 2013."],
  ["LT", "Lithuania", 2.9, true, "Joined in 2004. Borders Russia's Kaliningrad and Belarus."],
  ["SI", "Slovenia", 2.1, true, "Joined in 2004. The first 2004 entrant to adopt the euro."],
  ["LV", "Latvia", 1.9, true, "Joined in 2004."],
  ["EE", "Estonia", 1.4, true, "Joined in 2004. Known for its digital government."],
  ["CY", "Cyprus", 0.9, true, "Joined in 2004 as a divided island. EU law is suspended in the Turkish Cypriot north."],
  ["LU", "Luxembourg", 0.7, true, "A founding member. Hosts the Court of Justice."],
  ["MT", "Malta", 0.6, true, "The smallest member, joined in 2004."],
];
const TOTAL_POP = STATES.reduce((s, [, , p]) => s + p, 0);
const POP = new Map(STATES.map(([code, , p]) => [code, p]));
const MEMBERS = STATES.map(([code]) => code);
const MEPS: Record<string, number> = {"DE": 96, "FR": 81, "IT": 76, "ES": 61, "PL": 53, "RO": 33, "NL": 31, "BE": 22, "CZ": 21, "SE": 21, "PT": 21, "GR": 21, "HU": 21, "AT": 20, "BG": 17, "DK": 15, "FI": 15, "SK": 15, "IE": 14, "HR": 12, "LT": 11, "SI": 9, "LV": 9, "EE": 7, "CY": 6, "LU": 6, "MT": 6};

const memberNodes: PowerNode[] = STATES.map(([code, name, pop, , note], i) => {
  const firstRow = i < 14;
  return {
    id: code,
    label: code,
    name,
    x: firstRow ? 82 + i * 52 : 108 + (i - 14) * 52,
    y: firstRow ? 290 : 360,
    radius: Math.round(7 + 11 * Math.sqrt(pop / 83.4)),
    independence: 0.6,
    autonomous: true,
    description: `${note} Population about ${pop} million (${((pop / TOTAL_POP) * 100).toFixed(1)}% of the EU), electing ${MEPS[code]} of the Parliament's 720 members.`,
  };
});

const listNames = (view: HealthView, ids: string[], max = 4) => {
  const names = ids.map((id) => view.node(id).name ?? view.node(id).label);
  return names.length > max ? `${names.slice(0, max).join(", ")} and ${names.length - max} more` : names.join(", ");
};

export const europeanUnion: PowerSystem = {
  key: "eu",
  name: "European Union",
  shortName: "European Union",
  rows: [[300, "Member states, by population"]],
  nodes: [
    { id: "euco", label: "European Council", x: 150, y: 60, independence: 0.3, core: true, description: "The 27 heads of state or government. Sets direction and decides by consensus." },
    { id: "council", label: "Council of the EU", x: 330, y: 60, independence: 0.3, core: true, description: "National ministers. Most laws pass by qualified majority: 55% of states (15 of 27) holding 65% of the population. Foreign policy and tax need unanimity." },
    { id: "ep", label: "Parliament", x: 510, y: 60, independence: 0.4, core: true, description: "720 members elected every 5 years. Co-legislator with the Council, approves and can censure the Commission." },
    { id: "comm", label: "Commission", x: 420, y: 180, independence: 0.4, core: true, description: "One commissioner per state. The only body that can propose laws. Enforces them and negotiates trade." },
    { id: "cjeu", label: "Court of Justice", x: 660, y: 180, independence: 0.7, description: "Rules on EU law. Its judgments override national law, as established in 1964. One judge per state." },
    { id: "ecb", label: "Central Bank", x: 80, y: 170, independence: 0.8, autonomous: true, description: "Sets monetary policy for the 21 euro countries. Independent by treaty." },
    ...memberNodes,
    { id: "lobby", label: "Lobbies", x: 690, y: 90, independence: 0.5, autonomous: true, informal: true, description: "Over 12,000 registered interest groups in Brussels. The 2022 'Qatargate' bribery case reached the Parliament." },
  ],
  edges: [
    ...STATES.map(([code, , pop]) => link(code, "council", "command", pop / TOTAL_POP)),
    ...MEMBERS.map((m) => link(m, "euco", "mandate", 0.05)),
    ...STATES.filter(([, , , euro]) => euro).map(([code]) => link("ecb", code, "command", 0.3)),
    link("euco", "comm", "mandate", 0.4),
    link("euco", "cjeu", "mandate", 0.4),
    link("euco", "ecb", "mandate", 0.2),
    link("ep", "comm", "mandate", 0.3),
    link("ep", "comm", "check", 0.5),
    link("council", "comm", "check", 0.3),
    link("cjeu", "comm", "check", 0.5),
    link("cjeu", "council", "check", 0.3),
    link("cjeu", "ep", "check", 0.3),
    ...MEMBERS.map((m) => link(m, "ep", "mandate", (1.2 * MEPS[m]!) / 720)),
    link("DE", "euco", "command", 0.4, true),
    link("FR", "euco", "command", 0.4, true),
    link("lobby", "comm", "command", 0.4, true),
    link("lobby", "ep", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const institutions = ["comm", "council", "ep"].filter((id) => view.health(id) !== "ok");
    const against = MEMBERS.filter((id) => view.health(id) !== "ok");
    const forStates = MEMBERS.length - against.length;
    const forPop = (MEMBERS.filter((id) => view.health(id) === "ok").reduce((s, id) => s + POP.get(id)!, 0) / TOTAL_POP) * 100;
    if (institutions.length) {
      out.push({ level: "bad", title: "Blocked", why: `Ordinary laws need a Commission proposal, a Council majority and a Parliament majority. The ${listNames(view, institutions)} ${institutions.length > 1 ? "are" : "is"} not working.` });
    } else if (forStates < 15 || forPop < 65) {
      out.push({ level: "bad", title: "Blocking minority", why: `Only ${forStates} states with ${forPop.toFixed(0)}% of the population are left to vote yes. A qualified majority needs 15 states and 65%.` });
    } else {
      out.push({ level: "ok", title: "Qualified majority", why: `${forStates} states with ${forPop.toFixed(0)}% of the population can pass a law (needs 15 and 65%). No single state can block it.` });
    }
    out.push(
      against.length
        ? { level: "bad", title: "Vetoed", why: `${listNames(view, against)} can block anything that needs unanimity: sanctions, foreign policy, enlargement, treaty changes.` }
        : { level: "ok", title: "Unanimous", why: "Sanctions and foreign policy need all 27 states to agree." },
    );
    return out;
  },
  record: {
    Topology: "Layers of pooled sovereignty. 27 states share EU institutions but keep their own governments, armies and taxes. No single node sits at the top.",
    "Source of legitimacy": "Treaties ratified by every state (Rome 1957 to Lisbon 2009), direct elections to the Parliament, and the democratic mandates of national governments.",
    "Flow of authority": "Sideways and both ways. The Commission proposes, the Council and Parliament decide, the Court interprets, and states implement. EU law overrides national law in the areas the treaties cover.",
    "Veto points": "Two rulebooks. Ordinary laws need 15 of 27 states holding 65% of the population, and a blocking minority needs at least 4 states with 35%. Unanimity areas give every state a veto.",
    "Correction loop": "Elections every 5 years, Court rulings, the Parliament's power to censure the Commission, and treaty change. Slow, but nothing escapes review.",
    "Single points of failure": "Any one government in unanimity areas, as with Hungary's vetoes on Ukraine aid. The Commission's monopoly on proposing laws means nothing moves without it.",
    Strengths: "No one can capture the whole by capturing one part: even Germany, at 18.6% of the population, can't block a law alone. It runs the world's largest single market and creates law across 27 countries peacefully.",
    "Drift tendency": "Slow centralisation toward Brussels in a crisis (the euro, COVID recovery bonds, defence), pushback from national populists, and paralysis where unanimity rules.",
  },
  lesson: "One system can run on two rulebooks. Majority rule resists capture, and unanimity hands every member a veto.",
};
