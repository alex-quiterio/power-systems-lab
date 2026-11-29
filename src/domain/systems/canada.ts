import { link, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in millions (approx., 2024), Commons seats (2023 redistribution), senators, is a territory, note] */
const UNITS: Array<[string, string, number, number, number, boolean, string]> = [
  ["ON", "Ontario", 16.1, 122, 24, false, "The largest province, about 39% of Canadians."],
  ["QC", "Quebec", 9.0, 78, 24, false, "French-speaking, with its own civil law. Voted on leaving Canada in 1980 and 1995; the second vote failed by 50.6% to 49.4%."],
  ["BC", "British Columbia", 5.7, 43, 6, false, "The Pacific province. Under-represented in the Senate relative to its population."],
  ["AB", "Alberta", 4.9, 37, 6, false, "Oil and gas. A long grievance about distant Ottawa, and its own pension and policing debates."],
  ["MB", "Manitoba", 1.5, 14, 6, false, "Joined in 1870 after the Red River Resistance led by Louis Riel."],
  ["SK", "Saskatchewan", 1.2, 14, 6, false, "Birthplace of Canada's public health care, introduced provincially in 1962."],
  ["NS", "Nova Scotia", 1.1, 11, 10, false, "A founding province of 1867."],
  ["NB", "New Brunswick", 0.85, 10, 10, false, "A founding province, and the only officially bilingual one."],
  ["NL", "Newfoundland & Labrador", 0.54, 7, 6, false, "Joined last, in 1949, after a narrow referendum."],
  ["PE", "Prince Edward Island", 0.18, 4, 4, false, "The smallest province, guaranteed at least 4 MPs."],
  ["NT", "Northwest Territories", 0.045, 1, 1, true, "A territory: its powers are delegated by Ottawa, not guaranteed by the constitution."],
  ["YT", "Yukon", 0.046, 1, 1, true, "A territory: its powers are delegated by Ottawa, not guaranteed by the constitution."],
  ["NU", "Nunavut", 0.04, 1, 1, true, "A territory created in 1999 from an Inuit land claim. About 85% of residents are Inuit."],
];
const PROVINCES = UNITS.filter(([, , , , , terr]) => !terr).map(([c]) => c);
const POP = new Map(UNITS.map(([c, , p]) => [c, p]));
const SEATS = new Map(UNITS.map(([c, , , s]) => [c, s]));
const PROVINCE_POP = PROVINCES.reduce((s, c) => s + POP.get(c)!, 0);
const MANDATE = 1.8;

const unitNodes: PowerNode[] = UNITS.map(([code, name, pop, seats, senators, terr, note], i) => ({
  id: code,
  label: code,
  name,
  x: 60 + i * 56,
  y: 320,
  radius: Math.round(6 + 10 * Math.sqrt(pop / 16.1)),
  independence: terr ? 0.4 : 0.6,
  autonomous: true,
  description: `${note} About ${pop < 0.1 ? Math.round(pop * 1000) + " thousand" : pop + " million"} people, ${seats} MP${seats === 1 ? "" : "s"} and ${senators} senator${senators === 1 ? "" : "s"}.`,
}));

const healthy = (view: HealthView, ids: string[]) => ids.filter((id) => view.health(id) === "ok");

export const canada: PowerSystem = {
  key: "ca",
  name: "Canada",
  shortName: "Canada",
  rows: [[320, "Provinces & territories, by population"]],
  nodes: [
    { id: "gg", label: "Governor General", x: 110, y: 60, independence: 0.3, description: "Represents the King. Acts on the Prime Minister's advice, with rarely used reserve powers." },
    { id: "pm", label: "PM & Cabinet", x: 290, y: 60, independence: 0.3, core: true, description: "Governs while it holds the confidence of the House of Commons." },
    { id: "commons", label: "House of Commons", x: 460, y: 60, independence: 0.3, core: true, description: "343 MPs, seats shared out by province. A majority needs 172. A majority government controls it through tight party discipline." },
    { id: "senate", label: "Senate", x: 620, y: 60, independence: 0.5, core: true, description: "105 senators appointed by region, not population: Ontario and Quebec 24 each, New Brunswick and Nova Scotia 10 each. Since 2016 most sit as independents." },
    { id: "pmo", label: "PMO & whips", x: 760, y: 60, independence: 0.3, autonomous: true, informal: true, description: "The Prime Minister's Office and party whips. MPs who defy the party line can be expelled from caucus." },
    { id: "press", label: "Press", x: 90, y: 185, independence: 0.5, autonomous: true, description: "Free press, including the public broadcaster CBC/Radio-Canada." },
    { id: "ps", label: "Public service", x: 240, y: 185, independence: 0.3, description: "About 360,000 federal public servants." },
    { id: "army", label: "Armed forces", x: 390, y: 185, independence: 0.5, description: "About 68,000 regular members, under civilian control." },
    { id: "court", label: "Supreme Court", x: 540, y: 185, independence: 0.6, description: "Strikes down laws under the 1982 Charter of Rights. Provinces can override some rulings for 5 years with the 'notwithstanding clause'." },
    { id: "officers", label: "Auditor & watchdogs", x: 700, y: 185, independence: 0.5, description: "Officers of Parliament: the Auditor General, the Ethics Commissioner, the Parliamentary Budget Officer." },
    ...unitNodes,
    { id: "fn", label: "First Nations, Inuit & Métis", x: 400, y: 440, independence: 0.5, autonomous: true, description: "Over 600 First Nations, plus Inuit and Métis. Treaty and constitutional rights (section 35) give a duty to consult." },
  ],
  edges: [
    ...UNITS.map(([c, , , seats]) => link(c, "commons", "mandate", (MANDATE * seats) / 343)),
    link("commons", "pm", "mandate", 0.8),
    link("commons", "pm", "check", 0.5),
    link("pm", "gg", "mandate", 0.3),
    link("gg", "pm", "check", 0.1),
    link("pm", "senate", "mandate", 0.2),
    link("pm", "court", "mandate", 0.3),
    link("senate", "commons", "check", 0.3),
    link("senate", "pm", "check", 0.2),
    link("commons", "officers", "mandate", 0.4),
    link("officers", "pm", "check", 0.3),
    link("officers", "ps", "check", 0.3),
    link("court", "pm", "check", 0.5),
    link("court", "commons", "check", 0.4),
    link("court", "ps", "check", 0.4),
    link("press", "pm", "check", 0.3),
    link("press", "commons", "check", 0.2),
    link("pm", "ps", "command", 1),
    link("pm", "army", "command", 1),
    link("fn", "pm", "check", 0.2),
    link("pm", "pmo", "command", 0.8, true),
    link("pmo", "commons", "command", 0.9, true),
    link("pmo", "ps", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const seats = healthy(view, UNITS.map(([c]) => c)).reduce((s, c) => s + SEATS.get(c)!, 0);
    const commons = view.health("commons");
    if (commons !== "ok") out.push({ level: "bad", title: "Blocked", why: `The House of Commons is ${commons === "captured" ? "captured" : "down"}. No laws and no government.` });
    else if (seats < 172) out.push({ level: "bad", title: "No majority", why: `Healthy ridings hold only ${seats} of 343 seats. A government needs 172.` });
    else if (view.health("pm") !== "ok") out.push({ level: "warn", title: "New government", why: "The Commons can back a new Prime Minister, or the Governor General calls an election." });
    else if (view.health("senate") !== "ok") out.push({ level: "bad", title: "Blocked", why: "Bills need the Senate too. It rarely blocks, but it can." });
    else out.push({ level: "ok", title: "Working", why: `${seats} of 343 seats available. A government with the Commons' confidence (172) passes laws through both houses.` });
    const okProv = healthy(view, PROVINCES);
    const share = (okProv.reduce((s, c) => s + POP.get(c)!, 0) / PROVINCE_POP) * 100;
    out.push(
      okProv.length >= 7 && share >= 50
        ? { level: "ok", title: `${okProv.length} of 10 provinces`, why: `Holding ${share.toFixed(0)}% of the provinces' population. Most amendments need 7 provinces with 50%.` }
        : { level: "bad", title: "Amendments locked", why: `Only ${okProv.length} provinces with ${share.toFixed(0)}% of the population are healthy. Most amendments need 7 with 50%.` },
    );
    return out;
  },
  record: {
    Topology: "A parliamentary federation under a constitutional monarchy. The Cabinet sits inside the Commons, and 10 provinces hold powers the constitution guarantees. The 3 territories hold powers Ottawa delegates.",
    "Source of legitimacy": "The Constitution Acts of 1867 and 1982 (with the Charter of Rights), the confidence of the Commons, and treaties with Indigenous peoples.",
    "Flow of authority": "Voters in 343 ridings elect the Commons, the Commons sustains the Cabinet, and the Cabinet runs the federal government. Provinces govern health, education and natural resources directly.",
    "Veto points": "Few inside Ottawa: a majority government controls the Commons (172 of 343). The real counterweights are the courts, the provinces, and an appointed Senate that has grown more independent.",
    "Correction loop": "Confidence votes, elections at least every 5 years, Charter review by the courts, and federal-provincial bargaining. Most amendments need 7 provinces with half the population; some need all 10.",
    "Single points of failure": "The Prime Minister in a majority government, who controls the Commons through party discipline. Prorogation, as used in 2008 to avoid a confidence vote, shows how much rests on convention.",
    Strengths: "Stable, and one of the most decentralised federations: provinces absorb regional and linguistic conflict. Quebec's two independence referendums were held peacefully.",
    "Drift tendency": "Power concentrates in the Prime Minister's Office, while provinces push back. Pressure points are regional alienation in the West and tension between Quebec's notwithstanding-clause laws and the Charter.",
  },
  lesson: "When the government sits inside the legislature, the counterweights have to come from outside it: courts, provinces, the Senate.",
};
