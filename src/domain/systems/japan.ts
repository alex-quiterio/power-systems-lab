import { link, type PowerSystem, type Verdict } from "@domain/network";

/** [id, region, population in millions (approx.), note] */
const REGIONS: Array<[string, string, number, string]> = [
  ["hokkaido", "Hokkaido", 5.1, "The northern island. Shrinking and ageing fast."],
  ["tohoku", "Tohoku", 8.6, "Hit by the 2011 earthquake, tsunami and Fukushima nuclear disaster."],
  ["kanto", "Kanto", 43.5, "Tokyo and its surroundings, about a third of all Japanese."],
  ["chubu", "Chubu", 20.9, "Nagoya and the industrial heartland, home of Toyota."],
  ["kansai", "Kansai", 22.3, "Osaka, Kyoto and Kobe. Base of the Ishin party."],
  ["chugoku", "Chugoku", 7.2, "Hiroshima and the western mainland."],
  ["shikoku", "Shikoku", 3.7, "The smallest main island."],
  ["kyushu", "Kyushu-Okinawa", 14.2, "Includes Okinawa, which hosts about 70% of the land used by US bases in Japan."],
];
const TOTAL_POP = REGIONS.reduce((s, [, , p]) => s + p, 0);

export const japan: PowerSystem = {
  key: "jp",
  name: "Japan",
  shortName: "Japan",
  rows: [[300, "Regions, by population"]],
  nodes: [
    { id: "emperor", label: "Emperor", x: 100, y: 60, independence: 0.5, autonomous: true, description: "'Symbol of the State' under the 1947 constitution, with no political power. Formally appoints the Prime Minister the Diet chooses." },
    { id: "pm", label: "PM & Cabinet", x: 290, y: 60, independence: 0.3, core: true, description: "Chosen by the Diet. Japan changed Prime Minister six times between 2006 and 2012." },
    { id: "hor", label: "House of Reps", x: 470, y: 60, independence: 0.3, core: true, description: "465 members. Picks the Prime Minister and can override the upper house with a two-thirds vote." },
    { id: "hoc", label: "House of Councillors", x: 650, y: 60, independence: 0.4, core: true, description: "248 members with fixed 6-year terms, half elected every 3 years. Cannot be dissolved." },
    { id: "court", label: "Supreme Court", x: 90, y: 180, independence: 0.4, description: "Has struck down only about a dozen laws since 1947, among the most restrained top courts in any democracy." },
    { id: "min", label: "Ministries", x: 250, y: 180, independence: 0.5, description: "The elite bureaucracy of Kasumigaseki. Drafts most legislation and outlasts every Cabinet." },
    { id: "sdf", label: "Self-Defense Forces", x: 410, y: 180, independence: 0.5, description: "About 250,000 personnel. Article 9 renounces war; their role has been reinterpreted, notably in 2015." },
    { id: "boj", label: "Bank of Japan", x: 570, y: 180, independence: 0.7, autonomous: true, description: "Independent central bank. Kept rates at or below zero from 2016 until 2024." },
    { id: "press", label: "Press", x: 720, y: 180, independence: 0.4, autonomous: true, description: "Large newspapers with huge circulations. Exclusive 'press clubs' give reporters access but encourage restraint." },
    ...REGIONS.map(([id, label, pop, note], i) => ({
      id,
      label,
      x: 75 + i * 93,
      y: 300,
      radius: Math.round(8 + 10 * Math.sqrt(pop / 43.5)),
      independence: 0.4,
      autonomous: true,
      description: `${note} About ${pop} million people across its prefectures, each with an elected governor and assembly. Its voters elect members of both houses of the Diet; rural seats carry more weight per vote than urban ones.`,
    })),
    { id: "ldp", label: "LDP machine", x: 680, y: 420, independence: 0.5, autonomous: true, informal: true, description: "The Liberal Democratic Party has governed for all but about four years since 1955. Its factions picked leaders until most dissolved after a 2023–24 slush-fund scandal." },
    { id: "keidanren", label: "Big business", x: 760, y: 360, independence: 0.5, autonomous: true, informal: true, description: "Keidanren and large firms. Retired bureaucrats often move into the industries they regulated ('amakudari')." },
  ],
  edges: [
    ...REGIONS.map(([id, , pop]) => link(id, "hor", "mandate", (1.8 * pop) / TOTAL_POP)),
    ...REGIONS.map(([id, , pop]) => link(id, "hoc", "mandate", (1.5 * pop) / TOTAL_POP)),
    link("hor", "pm", "mandate", 0.8),
    link("hor", "pm", "check", 0.5),
    link("hoc", "pm", "check", 0.2),
    link("hoc", "hor", "check", 0.2),
    link("emperor", "pm", "mandate", 0.05),
    link("pm", "court", "mandate", 0.3),
    link("court", "pm", "check", 0.3),
    link("court", "hor", "check", 0.2),
    link("pm", "min", "command", 0.7),
    link("pm", "sdf", "command", 1),
    link("pm", "boj", "mandate", 0.2),
    link("press", "pm", "check", 0.2),
    ...REGIONS.map(([id]) => link("min", id, "command", 0.3)),
    ...REGIONS.map(([id]) => link(id, "min", "check", 0.1)),
    link("ldp", "hor", "command", 0.7, true),
    link("ldp", "hoc", "command", 0.5, true),
    link("ldp", "pm", "command", 0.6, true),
    link("keidanren", "ldp", "command", 0.3, true),
    link("keidanren", "min", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const hor = view.health("hor");
    if (hor !== "ok") out.push({ level: "bad", title: "Blocked", why: `The House of Representatives is ${hor === "captured" ? "captured" : "down"}. No laws, no budget, no Prime Minister.` });
    else if (view.health("pm") !== "ok") out.push({ level: "warn", title: "New PM", why: "The lower house picks a new Prime Minister, as it has many times." });
    else if (view.health("hoc") !== "ok") out.push({ level: "warn", title: "Override only", why: "Without the upper house, bills need two-thirds of the House of Representatives." });
    else out.push({ level: "ok", title: "Working", why: "Laws pass through both houses of the Diet." });
    out.push(
      view.health("min") === "ok"
        ? { level: "ok", title: "Ministries running", why: "The bureaucracy keeps the state going whoever is Prime Minister." }
        : { level: "warn", title: "Ministries down", why: "Most laws are drafted by ministries. Without them, politicians have little capacity of their own." },
    );
    return out;
  },
  record: {
    Topology: "A parliamentary system under a symbolic monarchy. A strong central bureaucracy sits under the Cabinet, and 47 prefectures in 8 regions have elected governors but depend on Tokyo's money.",
    "Source of legitimacy": "The 1947 constitution, written under US occupation and never amended, and free elections to both houses of the Diet.",
    "Flow of authority": "Voters elect the Diet, the lower house chooses the Prime Minister, and ministries draft most laws and run the state. Real bargaining long happened inside the ruling party.",
    "Veto points": "The two houses, which can be held by different parties (a 'twisted Diet'). Courts rarely intervene.",
    "Correction loop": "Elections, though the LDP has governed for all but about 4 years since 1955 (1993–94 and 2009–12). Change usually comes from leadership contests inside the party.",
    "Single points of failure": "One-party dominance with weak turnover, and a bureaucracy that answers to no voter. Political money scandals recur, from Lockheed in 1976 to the 2023–24 slush funds.",
    Strengths: "Stability and continuity. Peaceful politics for nearly 80 years, a highly capable civil service, and low corruption at street level.",
    "Drift tendency": "More power to the Prime Minister's office since the 2014 civil service reforms. The LDP lost its majorities in both houses in 2024–25, so coalitions now matter more.",
  },
  lesson: "Free elections don't guarantee turnover. When one party dominates for decades, the real checks move inside it.",
};
