import { link, type PowerSystem, type Verdict } from "@domain/network";

/** [id, label, full name, population in millions (2021 census, approx.), note] */
const DISTRICTS: Array<[string, string, string, number, string]> = [
  ["central", "Central", "Central Federal District", 40.3, "Moscow and 17 surrounding regions. The richest district by far."],
  ["northwest", "Northwest", "Northwestern Federal District", 13.9, "St Petersburg, Kaliningrad and the Arctic northwest."],
  ["south", "South", "Southern Federal District", 16.6, "Rostov, Krasnodar and Volgograd. Russia also counts annexed Crimea here, and since 2022 the occupied parts of four Ukrainian regions, which most states recognise as Ukraine."],
  ["caucasus", "N. Caucasus", "North Caucasian Federal District", 10.2, "Chechnya, Dagestan and five other republics. Chechnya's leader runs it as a personal fief, loyal to the President."],
  ["volga", "Volga", "Volga Federal District", 28.9, "Tatarstan, Bashkortostan, Nizhny Novgorod. Ethnic republics with oil and industry."],
  ["ural", "Ural", "Ural Federal District", 12.3, "Yekaterinburg and the West Siberian oil and gas fields."],
  ["siberia", "Siberia", "Siberian Federal District", 16.8, "Novosibirsk, Krasnoyarsk, Irkutsk. Mining and energy."],
  ["fareast", "Far East", "Far Eastern Federal District", 7.9, "Over a third of Russia's land and a shrinking population. Vladivostok is the hub."],
];
const REGIONS = DISTRICTS.map(([id]) => id);
const SILOVIKI = ["fsb", "army", "guard"];

export const russia: PowerSystem = {
  key: "ru",
  name: "Russia",
  shortName: "Russia",
  rows: [
    [170, "Power ministries"],
    [380, "Federal districts"],
  ],
  nodes: [
    { id: "pres", label: "President", x: 400, y: 60, independence: 0.2, autonomous: true, core: true, description: "Vladimir Putin, in power as President or Prime Minister since 1999. The 2020 amendments allow him to serve until 2036." },
    { id: "fsb", label: "FSB", x: 90, y: 170, independence: 0.2, description: "The main security service, successor to the KGB. Watches the army, the elite and the regions." },
    { id: "army", label: "Armed forces", x: 210, y: 170, independence: 0.2, description: "The Defence Ministry and General Staff, about 1.3 million troops." },
    { id: "guard", label: "National Guard", x: 330, y: 170, independence: 0.1, description: "Rosgvardia, created in 2016. About 340,000 troops reporting directly to the President." },
    { id: "admin", label: "Presidential Admin.", x: 480, y: 170, independence: 0.1, description: "The Kremlin staff that runs domestic politics: parties, elections, media and the Duma's agenda." },
    { id: "gov", label: "Government", x: 620, y: 170, independence: 0.2, description: "The Prime Minister and ministries. Appointed by the President, who can dismiss them at will." },
    { id: "duma", label: "State Duma", x: 150, y: 290, independence: 0.3, description: "450 deputies. Dominated by United Russia, with a 'systemic opposition' that rarely opposes." },
    { id: "fed", label: "Federation Council", x: 320, y: 290, independence: 0.2, description: "The upper house: two members per region, plus up to 30 appointed by the President." },
    { id: "court", label: "Constitutional Court", x: 490, y: 290, independence: 0.4, description: "Approved the 2020 amendments that reset the President's term count." },
    { id: "tv", label: "State TV", x: 650, y: 290, independence: 0.1, description: "Channel One, Rossiya and NTV. The main source of news for most Russians." },
    ...DISTRICTS.map(([id, label, name, pop, note], i) => ({
      id,
      label,
      name,
      x: 75 + i * 93,
      y: 380,
      radius: Math.round(7 + 9 * Math.sqrt(pop / 40.3)),
      independence: 0.3,
      description: `${note} About ${pop} million people. A presidential envoy oversees its governors, who are formally elected but pass a filter and can be dismissed by the President.`,
    })),
    { id: "voters", label: "Voters", x: 400, y: 465, independence: 0.3, autonomous: true, description: "About 110 million registered voters. Elections are held, but rivals are barred, media are controlled and results are managed." },
    { id: "oligarchs", label: "Oligarchs", x: 740, y: 120, independence: 0.3, autonomous: true, informal: true, description: "Owners of energy, metals and banks. Since Khodorkovsky's arrest in 2003 they keep their wealth by staying loyal." },
    { id: "pmc", label: "Private armies", x: 740, y: 230, independence: 0.5, autonomous: true, informal: true, description: "Wagner and its successors. Wagner's mutiny in June 2023 marched to within about 200 km of Moscow." },
  ],
  edges: [
    ...SILOVIKI.map((s) => link("pres", s, "command", 1)),
    link("pres", "admin", "command", 1),
    link("pres", "gov", "command", 1),
    ...REGIONS.map((g) => link("pres", g, "command", 0.6)),
    link("pres", "fed", "command", 0.3),
    link("voters", "pres", "mandate", 0.9),
    link("voters", "duma", "mandate", 0.45),
    ...REGIONS.map((g) => link("voters", g, "mandate", 0.3)),
    ...REGIONS.map((g) => link(g, "fed", "mandate", 0.9 / REGIONS.length)),
    link("duma", "gov", "check", 0.4),
    link("fed", "pres", "check", 0.2),
    link("duma", "pres", "check", 0.2),
    link("court", "pres", "check", 0.4),
    link("court", "duma", "check", 0.3),
    link("fsb", "army", "check", 0.4),
    link("pres", "court", "mandate", 0.2),
    link("fed", "court", "mandate", 0.3),
    link("gov", "tv", "command", 0.5),
    ...REGIONS.map((g) => link("gov", g, "command", 0.2)),
    // informal: the power vertical
    link("admin", "duma", "command", 0.9, true),
    link("admin", "fed", "command", 0.6, true),
    link("admin", "court", "command", 0.7, true),
    link("admin", "tv", "command", 1, true),
    ...REGIONS.map((g) => link("fsb", g, "command", 0.3, true)),
    link("pres", "oligarchs", "command", 0.8, true),
    link("fsb", "oligarchs", "command", 0.5, true),
    link("pres", "pmc", "command", 0.6, true),
    link("tv", "voters", "command", 0.2, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const pres = view.health("pres");
    if (pres === "captured") out.push({ level: "bad", title: "Captured", why: "The whole vertical now serves whoever controls the President." });
    else if (pres === "down") out.push({ level: "bad", title: "Succession crisis", why: "The constitution names the Prime Minister as acting President, but real power runs through people, not offices." });
    else out.push({ level: "ok", title: "Working", why: "Decisions run down the power vertical from the President." });
    const split = SILOVIKI.filter((id) => view.health(id) === "captured");
    out.push(
      split.length
        ? { level: "bad", title: "Armed split", why: `${split.map((id) => view.node(id).label).join(", ")} answer to someone else. An armed body can turn on the centre, as Wagner did in June 2023.` }
        : { level: "ok", title: "Forces loyal", why: "The security services and the army still answer to the centre." },
    );
    return out;
  },
  record: {
    Topology: "A federation of 89 regions (by Russia's own count) in 8 federal districts on paper, with a single vertical in practice. The President sits over the security services, the government, the governors and, through his administration, parliament, courts and TV.",
    "Source of legitimacy": "Managed elections, the 1993 constitution as amended in 2020, the promise of order after the 1990s, and nationalism. Coercion backs it up.",
    "Flow of authority": "Top-down. Formal checks exist (Duma, Federation Council, Constitutional Court), but the Presidential Administration steers them.",
    "Veto points": "Formally several, in practice one. The Duma has not rejected a major Kremlin bill in two decades.",
    "Correction loop": "Weak. Elections don't change who rules, independent media were closed or exiled after 2022, and protest is criminalised. Mistakes, like the slow start of the 2022 invasion, are corrected only from the top.",
    "Single points of failure": "The President, and the loyalty of the armed bodies. Wagner's 2023 mutiny showed that a force built outside the chain of command can turn on the centre.",
    Strengths: "Fast decisions, long campaigns, and resistance to outside pressure: the economy adapted to sanctions after 2022. The FSB watching the army makes a classic coup hard.",
    "Drift tendency": "Further concentration and personalisation. The main risk is the succession, since no institution holds power on its own.",
  },
  lesson: "Checks without an independent source of power are decoration. Follow the wiring, not the constitution.",
};
