import { link, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in thousands (approx., 2023), National Council seats (2023), half-canton] */
const CANTONS: Array<[string, string, number, number, boolean]> = [
  ["ZH", "Zurich", 1580, 36, false], ["BE", "Bern", 1060, 24, false], ["VD", "Vaud", 830, 19, false], ["AG", "Aargau", 710, 16, false],
  ["SG", "St. Gallen", 530, 12, false], ["GE", "Geneva", 510, 12, false], ["LU", "Lucerne", 420, 9, false], ["TI", "Ticino", 360, 8, false],
  ["VS", "Valais", 360, 8, false], ["FR", "Fribourg", 330, 7, false], ["BL", "Basel-Landschaft", 290, 7, true], ["TG", "Thurgau", 290, 6, false],
  ["SO", "Solothurn", 280, 6, false], ["GR", "Graubünden", 200, 5, false], ["BS", "Basel-Stadt", 200, 4, true], ["NE", "Neuchâtel", 180, 4, false],
  ["SZ", "Schwyz", 160, 4, false], ["ZG", "Zug", 130, 3, false], ["SH", "Schaffhausen", 80, 2, false], ["JU", "Jura", 70, 2, false],
  ["AR", "Appenzell Ausserrhoden", 56, 1, true], ["NW", "Nidwalden", 44, 1, true], ["GL", "Glarus", 41, 1, false], ["OW", "Obwalden", 38, 1, true],
  ["UR", "Uri", 37, 1, false], ["AI", "Appenzell Innerrhoden", 16, 1, true],
];
/** The seven Federal Councillors, each heading a department. */
const COUNCILLORS: Array<[string, string, string]> = [
  ["ddps", "DDPS", "Defence, Civil Protection and Sport"],
  ["fdfa", "FDFA", "Foreign Affairs"],
  ["fdf", "FDF", "Finance"],
  ["fdha", "FDHA", "Home Affairs (health, social insurance, culture)"],
  ["fdjp", "FDJP", "Justice and Police"],
  ["detec", "DETEC", "Environment, Transport, Energy and Communications"],
  ["eaer", "EAER", "Economic Affairs, Education and Research"],
];
const CODES = CANTONS.map(([c]) => c);
const NC = new Map(CANTONS.map(([c, , , s]) => [c, s]));
const CS = new Map(CANTONS.map(([c, , , , half]) => [c, half ? 1 : 2]));
const COUNCIL_IDS = COUNCILLORS.map(([id]) => id);
const PER_ROW = 13;

const cantonNodes: PowerNode[] = CANTONS.map(([code, name, pop, seats, half], i) => ({
  id: code,
  label: code,
  name,
  x: 70 + (i % PER_ROW) * 55,
  y: 345 + Math.floor(i / PER_ROW) * 72,
  radius: Math.round(5 + 10 * Math.sqrt(pop / 1580)),
  independence: 0.6,
  autonomous: true,
  description: `A canton with its own constitution, parliament, government, courts and taxes. About ${pop >= 1000 ? `${(pop / 1000).toFixed(2)} million` : `${pop} thousand`} people, ${seats} National Council seat${seats === 1 ? "" : "s"} and ${half ? "1 seat as a half-canton" : "2 seats"} in the Council of States.`,
}));

const healthy = (view: HealthView, ids: string[]) => ids.filter((id) => view.health(id) === "ok");

export const switzerland: PowerSystem = {
  key: "ch",
  name: "Switzerland",
  shortName: "Switzerland",
  rows: [
    [145, "Federal Council, by department"],
    [345, "Cantons, by population"],
  ],
  height: 540,
  nodes: [
    { id: "council", label: "Federal Council", x: 400, y: 55, independence: 0.1, core: true, description: "Seven equal members who decide together by majority and defend decisions as one. The presidency rotates every year and carries no extra power." },
    ...COUNCILLORS.map(([id, label, dept], i) => ({ id, label, name: `Federal Councillor (${dept})`, x: 100 + i * 100, y: 145, independence: 0.4, description: `One of seven Federal Councillors, elected by Parliament for 4 years and heading ${dept}. Since 1959 the seats have been shared among the largest parties by an informal 'magic formula'.` })),
    { id: "nc", label: "National Council", x: 110, y: 245, independence: 0.3, core: true, description: "200 seats shared among the cantons by population. Most members also hold outside jobs: a 'militia parliament'." },
    { id: "cs", label: "Council of States", x: 250, y: 245, independence: 0.4, core: true, description: "46 seats: 2 per canton, 1 per half-canton, whatever their size. Equal in power to the National Council." },
    { id: "admin", label: "Federal administration", x: 390, y: 245, independence: 0.3, description: "About 40,000 staff. Much of public life is run by cantons and some 2,100 communes instead." },
    { id: "army", label: "Militia army", x: 530, y: 245, independence: 0.5, description: "A citizen army. A commander-in-chief, the General, is elected by Parliament only in wartime." },
    { id: "court", label: "Federal Supreme Court", x: 670, y: 245, independence: 0.6, description: "In Lausanne. It must apply federal laws even if they break the constitution (Article 190): the people, not judges, are the final check on Parliament." },
    { id: "snb", label: "National Bank", x: 740, y: 55, independence: 0.8, autonomous: true, description: "The independent Swiss National Bank." },
    ...cantonNodes,
    { id: "voters", label: "Swiss voters", x: 400, y: 505, independence: 0.6, autonomous: true, description: "About 5.5 million voters, who vote on national questions several times a year. 50,000 signatures force a referendum on any new law; 100,000 put a constitutional amendment to the vote." },
    { id: "lobby", label: "Business lobbies", x: 70, y: 55, independence: 0.5, autonomous: true, informal: true, description: "Business and farm associations, banks and insurers. In a part-time parliament, many members sit on company boards or association committees." },
  ],
  edges: [
    ...CANTONS.map(([c, , , seats]) => link(c, "nc", "mandate", (1.5 * seats) / 200)),
    ...CANTONS.map(([c, , , , half]) => link(c, "cs", "mandate", (1.5 * (half ? 1 : 2)) / 46)),
    ...COUNCIL_IDS.flatMap((id) => [link("nc", id, "mandate", 0.1), link("cs", id, "mandate", 0.1)]),
    ...COUNCIL_IDS.map((id) => link(id, "council", "command", 0.2)),
    link("council", "admin", "command", 0.8),
    link("ddps", "army", "command", 0.6),
    link("council", "army", "command", 0.2),
    link("nc", "cs", "check", 0.3),
    link("cs", "nc", "check", 0.3),
    link("nc", "court", "mandate", 0.3),
    link("cs", "court", "mandate", 0.3),
    link("court", "admin", "check", 0.4),
    link("council", "snb", "mandate", 0.2),
    link("voters", "nc", "check", 0.4),
    link("voters", "cs", "check", 0.4),
    link("voters", "council", "check", 0.05),
    link("lobby", "nc", "command", 0.3, true),
    link("lobby", "cs", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const okCantons = healthy(view, CODES);
    const nc = okCantons.reduce((s, c) => s + NC.get(c)!, 0);
    const cs = okCantons.reduce((s, c) => s + CS.get(c)!, 0);
    const chambers = ["nc", "cs"].filter((id) => view.health(id) !== "ok");
    if (chambers.length) out.push({ level: "bad", title: "Blocked", why: `Laws need both chambers. The ${chambers.map((id) => view.node(id).label).join(" and ")} ${chambers.length > 1 ? "are" : "is"} not working.` });
    else if (nc < 101 || cs < 24) out.push({ level: "bad", title: "No majority", why: `Healthy cantons hold ${nc} of 200 National Council seats and ${cs} of 46 in the Council of States. A law needs 101 and 24.` });
    else if (view.health("voters") === "ok") out.push({ level: "ok", title: "Working, under referendum", why: "Both chambers can pass laws, and 50,000 voters can force any new law to a national vote." });
    else out.push({ level: "warn", title: "Unchecked laws", why: "Parliament can legislate, but with voters gone no referendum can stop a law, and no court can either (Article 190)." });
    const councillors = healthy(view, COUNCIL_IDS).length;
    const councilOk = view.health("council") === "ok";
    out.push(
      councilOk && councillors >= 4
        ? { level: "ok", title: `${councillors} of 7 councillors`, why: "The Federal Council decides by majority, so capturing one or two members does not capture the government." }
        : { level: "bad", title: councilOk ? "No majority in Council" : "Executive captured", why: councilOk ? "Fewer than 4 councillors are healthy, so the collegial executive can't decide." : "A majority of councillors now serves someone else, so the whole collegial executive does too." },
    );
    const cantonVotes = okCantons.reduce((s, c) => s + CS.get(c)! / 2, 0);
    out.push(
      view.health("voters") === "ok" && cantonVotes > 11.5
        ? { level: "ok", title: "Double majority possible", why: `Constitutional change needs a majority of voters and of cantons (${cantonVotes} of 23 cantonal votes healthy).` }
        : { level: "bad", title: "Constitution locked", why: "Constitutional change needs a majority of the people and of the 23 cantonal votes, which can't be reached." },
    );
    return out;
  },
  record: {
    Topology: "A federation of 26 cantons, run by a seven-member collegial executive with no head of government, a two-chamber parliament, and voters who can overrule both.",
    "Source of legitimacy": "The Federal Constitution (1848, revised 1874 and 1999), and direct democracy: voters decide national questions several times a year.",
    "Flow of authority": "Cantons and communes run most of public life. Parliament elects the Federal Council, which governs collegially. Voters can force a referendum on any law and amend the constitution by initiative.",
    "Veto points": "Both chambers; the voters, through referendums; and the cantons, whose majority is needed for any constitutional change (the 'double majority'). Courts cannot strike down federal laws.",
    "Correction loop": "Frequent votes let the people reverse Parliament directly. The executive is a fixed coalition of the main parties, so policy changes come from referendums rather than changes of government.",
    "Single points of failure": "Few. No single office holds power. The risks are slowness, and the influence of organised interests on a part-time parliament. Women only gained the federal vote in 1971.",
    Strengths: "Very hard to capture: power is split among seven councillors, two chambers, 26 cantons and the voters. Stable governing coalition since 1959.",
    "Drift tendency": "Toward consensus and status quo. Referendums can stall reforms for years, and the people can also adopt measures that clash with international law.",
  },
  lesson: "Split the executive among seven equals and give voters a veto, and there is no single node worth capturing.",
};
