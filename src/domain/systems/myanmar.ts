import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [id, name, population in millions (2014 census), kind, note] — r: Bamar-majority region, s: ethnic state, t: union territory */
const UNITS: Array<[string, string, number, "r" | "s" | "t", string]> = [
  ["yangon", "Yangon", 7.36, "r", "The largest city and commercial capital. Centre of the 2021 street protests."],
  ["ayeyarwady", "Ayeyarwady", 6.18, "r", "The rice-growing delta."],
  ["mandalay", "Mandalay", 6.17, "r", "The second city. Near the epicentre of the March 2025 earthquake, which killed several thousand people."],
  ["sagaing", "Sagaing", 5.33, "r", "A Bamar heartland that became a stronghold of the armed resistance after 2021, and a target of airstrikes."],
  ["bago", "Bago", 4.87, "r", "Central lowlands."],
  ["magway", "Magway", 3.92, "r", "The dry zone, with oil fields and strong resistance forces."],
  ["tanintharyi", "Tanintharyi", 1.41, "r", "The long southern coast toward Thailand."],
  ["naypyidaw", "Naypyidaw", 1.16, "t", "The capital the military built and moved to in 2005-06, administered directly from the centre."],
  ["shan", "Shan", 5.82, "s", "The largest state, home to many armed groups, militias and the drug and scam economies along the Chinese border."],
  ["rakhine", "Rakhine", 3.19, "s", "Site of the 2017 campaign that drove over 700,000 Rohingya into Bangladesh. The Arakan Army now holds most of it."],
  ["mon", "Mon", 2.05, "s", "Southeast coast."],
  ["kachin", "Kachin", 1.69, "s", "Jade and rare-earth mines on the Chinese border. The Kachin Independence Army has fought since 1961."],
  ["kayin", "Kayin", 1.57, "s", "Karen State on the Thai border, where the Karen National Union has fought since 1949, one of the world's longest insurgencies."],
  ["chin", "Chin", 0.48, "s", "Mountainous and mostly Christian, on the Indian border. Largely under resistance control."],
  ["kayah", "Kayah", 0.29, "s", "Karenni State, the smallest. Mostly held by Karenni resistance forces."],
];
const unitNodes: PowerNode[] = UNITS.map(([id, name, pop, kind, note], i) => {
  const firstRow = i < 8;
  return {
    id,
    label: name,
    x: firstRow ? 70 + i * 94 : 117 + (i - 8) * 94,
    y: firstRow ? 330 : 400,
    radius: Math.round(6 + 9 * Math.sqrt(pop / 7.36)),
    independence: kind === "s" ? 0.5 : 0.3,
    description: `${note} About ${pop} million people (2014 census). ${kind === "s" ? "An ethnic state." : kind === "r" ? "A Bamar-majority region." : "A union territory."}`,
  };
});

/** [id, label, description, territory it fights for: [unit, weight][]] */
const RESISTANCE: Array<[string, string, string, Array<[string, number]>]> = [
  ["pdf", "People's Defence Forces", "Armed units formed after the 2021 coup, many under the National Unity Government.", [["sagaing", 0.6], ["magway", 0.4], ["mandalay", 0.3], ["tanintharyi", 0.3], ["bago", 0.2]]],
  ["aa", "Arakan Army", "Took most of Rakhine's townships in 2024-25, including the Western Command headquarters.", [["rakhine", 0.8], ["chin", 0.2]]],
  ["kia", "Kachin Ind. Army", "The Kachin Independence Army, fighting since 1961. Took key jade-mining areas in 2024.", [["kachin", 0.7], ["shan", 0.2]]],
  ["knu", "Karen (KNU)", "The Karen National Union and its army, fighting since 1949.", [["kayin", 0.6], ["mon", 0.3], ["tanintharyi", 0.2]]],
  ["karenni", "Karenni forces", "Karenni resistance forces holding most of Kayah State.", [["kayah", 0.7]]],
  ["tnla", "TNLA & MNDAA", "Two members of the Three Brotherhood Alliance, whose Operation 1027 from October 2023 broke the army's hold on northern Shan.", [["shan", 0.5]]],
  ["chinres", "Chin forces", "Chin resistance groups controlling most of Chin State.", [["chin", 0.6]]],
];

export const myanmar: PowerSystem = {
  key: "mm",
  name: "Myanmar",
  shortName: "Myanmar",
  rows: [
    [150, "Junta"],
    [245, "Formal state"],
    [330, "Regions & states, by population"],
    [490, "Resistance"],
  ],
  height: 540,
  nodes: [
    { id: "cinc", label: "Commander-in-Chief", x: 400, y: 55, independence: 0.2, autonomous: true, core: true, description: "Min Aung Hlaing, army chief since 2011, who led the February 2021 coup. Under the 2008 constitution the army chief answers to no civilian." },
    { id: "council", label: "Junta council", x: 220, y: 150, independence: 0.2, core: true, description: "The State Administration Council that ruled after the coup, restyled in 2025 as the military prepared elections. Run by generals." },
    { id: "army", label: "Tatmadaw", x: 400, y: 150, independence: 0.2, description: "The armed forces. Hit by defections, losses and forced conscription since 2024." },
    { id: "ministries", label: "Defence, Home, Border", x: 580, y: 150, independence: 0.1, description: "The three ministries the 2008 constitution reserves for the army chief's appointees, including the police and local administration." },
    { id: "parliament", label: "Parliament", x: 120, y: 245, independence: 0.2, description: "A quarter of seats are reserved for serving officers, and amendments need over 75%, so the army holds a permanent veto. The 2025-26 elections, held without the main opposition, returned a pro-military majority." },
    { id: "usdp", label: "USDP", x: 280, y: 245, independence: 0.2, description: "The Union Solidarity and Development Party, founded by the military. Won the 2025-26 elections after the National League for Democracy was dissolved in 2023." },
    { id: "courts", label: "Courts & election body", x: 440, y: 245, independence: 0.1, description: "Appointed by the junta. Courts sentenced Aung San Suu Kyi to decades in prison." },
    { id: "media", label: "State media", x: 600, y: 245, independence: 0.1, description: "The junta controls broadcast media and has banned independent outlets." },
    ...unitNodes,
    { id: "nug", label: "Nat. Unity Gov't", x: 70, y: 490, independence: 0.5, autonomous: true, core: true, description: "The National Unity Government, formed in 2021 by lawmakers elected in 2020, ethnic leaders and protest figures. A parallel government in exile and in liberated areas." },
    ...RESISTANCE.map(([id, label, description], i) => ({ id, label, x: 170 + i * 92, y: 490, independence: 0.5, autonomous: true, description })),
    { id: "china", label: "China", x: 750, y: 55, independence: 0.8, autonomous: true, informal: true, description: "The largest outside power. Protects pipelines and border trade, and pressed northern Shan groups into ceasefires, including handing back the city of Lashio in 2025." },
    { id: "firms", label: "Military firms", x: 750, y: 245, independence: 0.3, informal: true, description: "MEHL and MEC, military conglomerates in jade, beer, banking, telecoms and land." },
  ],
  edges: [
    link("cinc", "council", "command", 1),
    link("cinc", "army", "command", 1),
    link("council", "ministries", "command", 0.9),
    link("cinc", "ministries", "command", 0.5),
    link("army", "usdp", "command", 0.6),
    link("army", "parliament", "command", 0.5),
    link("usdp", "parliament", "command", 0.5),
    link("council", "courts", "command", 0.8),
    link("council", "media", "command", 0.8),
    link("council", "parliament", "mandate", 0.3),
    ...UNITS.map(([id]) => link("council", id, "command", 0.5)),
    ...UNITS.map(([id]) => link("army", id, "command", 0.4)),
    link("nug", "pdf", "command", 0.6),
    link("nug", "council", "check", 0.2),
    ...RESISTANCE.flatMap(([rid, , , turf]) => turf.map(([unit, w]) => link(rid, unit, "command", w))),
    link("china", "council", "command", 0.3, true),
    link("china", "army", "command", 0.3, true),
    link("china", "tnla", "command", 0.5, true),
    link("china", "aa", "command", 0.2, true),
    link("army", "firms", "command", 0.8, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const cinc = view.health("cinc");
    if (cinc === "captured") out.push({ level: "bad", title: "Captured", why: "Whoever controls the army chief controls the junta, the army and the key ministries." });
    else if (cinc === "down")
      out.push(
        view.health("council") === "ok"
          ? { level: "warn", title: "Generals choose", why: "The junta council names a new chief from inside the army. No civilian has a say." }
          : { level: "bad", title: "Blocked", why: "No army chief and no junta council: the military state has no head." },
      );
    else out.push({ level: "ok", title: "Military rule", why: "The army chief commands the junta, the armed forces and the ministries that run the police and local government." });
    const contested = UNITS.filter(([unit]) => RESISTANCE.some(([rid, , , turf]) => view.health(rid) === "ok" && turf.some(([u]) => u === unit))).length;
    out.push({ level: contested > 7 ? "bad" : contested > 0 ? "warn" : "ok", title: `${contested} of 15 contested`, why: "Regions and states where armed resistance forces fight the junta for control." });
    out.push(
      view.health("nug") === "ok"
        ? { level: "warn", title: "Rival government", why: "The National Unity Government claims the mandate of the 2020 election, which the opposition won in a landslide." }
        : { level: "ok", title: "No rival government", why: "The parallel government is gone. Resistance continues group by group." },
    );
    return out;
  },
  record: {
    Topology: "A military state inside a civilian shell. The army chief sits above a junta council, the armed forces and the security ministries, over 7 regions, 7 ethnic states and the capital. Around it, armed resistance groups hold much of the borderlands.",
    "Source of legitimacy": "The army's claim to hold the nation together, written into the 2008 constitution, and since 2021 force. Its opponents claim the mandate of the 2020 election, which the National League for Democracy won in a landslide.",
    "Flow of authority": "Top-down from the army chief. The 2008 constitution reserved 25% of parliament and the defence, home and border ministries for the military, so even under the 2016–21 civilian government the army kept the guns and the police.",
    "Veto points": "Built for the army: amendments need over 75% of parliament, and the military holds 25% of seats. Since 2021, no civilian veto at all.",
    "Correction loop": "None peaceful. The civilian government elected in 2015 and 2020 was removed by the coup on 1 February 2021, and the elections of 2025-26 were held without the main opposition and in a fraction of the country.",
    "Single points of failure": "The army chief, and the army's manpower: defeats since Operation 1027 (October 2023) forced conscription in 2024. Outside, China's support or pressure can tip whole fronts.",
    Strengths: "A cohesive officer corps with its own businesses, and the backing of China and Russia, has let the junta survive losses that would topple a weaker regime.",
    "Drift tendency": "Fragmentation. The country has split into junta-held cities and a patchwork of territories held by ethnic armies and resistance forces, each with its own administration.",
  },
  lesson: "A captured node can be built into a constitution. The army's reserved seats and ministries gave it a veto, and in 2021 the means to take everything.",
};
