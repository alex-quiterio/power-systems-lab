import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [label, full name, population in millions (2016 census, approx.), note] */
const PROVINCES: Array<[string, string, number, string]> = [
  ["Tehran", "Tehran", 13.27, "The capital region, about a sixth of all Iranians."],
  ["Razavi Kh.", "Razavi Khorasan", 6.43, "Home of Mashhad and the Imam Reza shrine, a major religious and economic power."],
  ["Isfahan", "Isfahan", 5.12, "Industry, and the Natanz enrichment site."],
  ["Fars", "Fars", 4.85, "Shiraz and the heartland of ancient Persia."],
  ["Khuzestan", "Khuzestan", 4.71, "Most of Iran's oil, and a large Arab minority."],
  ["E. Azerbaijan", "East Azerbaijan", 3.91, "Tabriz. Azeri Turks are Iran's largest minority."],
  ["Mazandaran", "Mazandaran", 3.28, "The Caspian coast."],
  ["W. Azerbaijan", "West Azerbaijan", 3.27, "Mixed Azeri and Kurdish, bordering Turkey and Iraq."],
  ["Kerman", "Kerman", 3.16, "Copper mining and the desert southeast."],
  ["Sistan-Baluch.", "Sistan and Baluchestan", 2.78, "The poorest province, mostly Sunni Baluch. Security forces killed dozens of protesters in Zahedan in September 2022."],
  ["Alborz", "Alborz", 2.71, "Karaj and the western suburbs of Tehran."],
  ["Gilan", "Gilan", 2.53, "The Caspian rice and tea region."],
  ["Kermanshah", "Kermanshah", 1.95, "Largely Kurdish, in the west."],
  ["Golestan", "Golestan", 1.87, "Home to a Turkmen minority."],
  ["Hormozgan", "Hormozgan", 1.78, "Bandar Abbas and the Strait of Hormuz, where about a fifth of the world's oil passes."],
  ["Lorestan", "Lorestan", 1.76, "Mountainous west, home of the Lurs."],
  ["Hamadan", "Hamadan", 1.74, "One of the oldest cities in the world."],
  ["Kurdistan", "Kurdistan", 1.6, "Mostly Kurdish. Jina (Mahsa) Amini, whose death in custody sparked the 2022 protests, was from Saqqez here."],
  ["Markazi", "Markazi", 1.43, "Arak, heavy industry and the Arak reactor."],
  ["Qom", "Qom", 1.29, "The centre of Shia clerical learning, where many of the ruling clerics trained."],
  ["Qazvin", "Qazvin", 1.27, "West of Tehran."],
  ["Ardabil", "Ardabil", 1.27, "Azeri northwest, on the Azerbaijan border."],
  ["Bushehr", "Bushehr", 1.16, "Iran's only nuclear power plant, on the Gulf."],
  ["Yazd", "Yazd", 1.14, "Desert city with a Zoroastrian community."],
  ["Zanjan", "Zanjan", 1.06, "Azeri northwest."],
  ["Chaharmahal", "Chaharmahal and Bakhtiari", 0.95, "Zagros mountains, Bakhtiari tribal land."],
  ["N. Khorasan", "North Khorasan", 0.86, "Northeast, on the Turkmenistan border."],
  ["S. Khorasan", "South Khorasan", 0.77, "Eastern desert, on the Afghan border."],
  ["Kohgiluyeh", "Kohgiluyeh and Boyer-Ahmad", 0.71, "Oil and mountains in the southwest."],
  ["Semnan", "Semnan", 0.7, "Home of a space and missile launch site."],
  ["Ilam", "Ilam", 0.58, "Kurdish and Lur, on the Iraqi border."],
];
const TOTAL_POP = PROVINCES.reduce((s, [, , p]) => s + p, 0);
const PER_ROW = 9;
const provinceNodes: PowerNode[] = PROVINCES.map(([label, name, pop, note], i) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
  label,
  name,
  x: 75 + (i % PER_ROW) * 81,
  y: 350 + Math.floor(i / PER_ROW) * 62,
  radius: Math.round(5 + 9 * Math.sqrt(pop / 13.27)),
  independence: 0.4,
  autonomous: true,
  description: `${note} About ${pop} million people (2016). Its governor is appointed through the Interior Ministry, and its voters elect members of parliament from vetted candidates.`,
}));
const IDS = provinceNodes.map((n) => n.id);
const share = (pop: number, total: number) => (total * pop) / TOTAL_POP;

export const iran: PowerSystem = {
  key: "ir",
  name: "Iran",
  shortName: "Iran",
  rows: [
    [145, "Unelected"],
    [240, "Elected & enforcers"],
    [350, "Provinces, by population"],
  ],
  height: 590,
  nodes: [
    { id: "leader", label: "Supreme Leader", x: 400, y: 55, independence: 0.2, autonomous: true, core: true, description: "Head of state for life, with the final word on war, the nuclear programme, the judiciary and the armed forces. Held by Ali Khamenei since 1989." },
    { id: "aoe", label: "Assembly of Experts", x: 90, y: 145, independence: 0.3, description: "88 clerics elected every 8 years from vetted candidates. Chooses the Supreme Leader and can in theory remove him; it never has." },
    { id: "gc", label: "Guardian Council", x: 240, y: 145, independence: 0.3, description: "12 members: 6 clerics appointed by the Leader and 6 jurists. Vetoes laws and vets every candidate for president, parliament and the Assembly of Experts." },
    { id: "judiciary", label: "Judiciary", x: 400, y: 145, independence: 0.2, description: "Its chief is appointed by the Leader. Runs the Revolutionary Courts that try political cases." },
    { id: "irgc", label: "Revolutionary Guards", x: 560, y: 145, independence: 0.3, description: "The IRGC, about 190,000 strong, answers to the Leader. Runs missiles, the Quds Force abroad, and much of the economy." },
    { id: "artesh", label: "Regular army", x: 710, y: 145, independence: 0.4, description: "The Artesh, the conventional military, kept separate from and weaker than the Guards." },
    { id: "irib", label: "State broadcaster", x: 90, y: 240, independence: 0.1, description: "IRIB holds the monopoly on TV and radio. Its head is appointed by the Leader." },
    { id: "president", label: "President", x: 240, y: 240, independence: 0.3, core: true, description: "Elected every 4 years from candidates the Guardian Council approves. Runs the government and economy, not foreign or security policy. Masoud Pezeshkian since 2024." },
    { id: "majlis", label: "Parliament", x: 400, y: 240, independence: 0.3, core: true, description: "The Majlis, 290 members. Its laws need the Guardian Council's approval." },
    { id: "basij", label: "Basij", x: 560, y: 240, independence: 0.2, description: "A volunteer militia under the Guards, present in every province. Used to put down protests in 2009, 2019 and 2022." },
    ...provinceNodes,
    { id: "irgcbiz", label: "Guards' businesses", x: 710, y: 240, independence: 0.4, informal: true, description: "Construction, energy, telecoms and smuggling networks controlled by the Guards and affiliated foundations." },
  ],
  edges: [
    link("aoe", "leader", "mandate", 0.3),
    link("aoe", "leader", "check", 0.1),
    link("leader", "gc", "mandate", 0.6),
    link("judiciary", "gc", "mandate", 0.3),
    link("majlis", "gc", "mandate", 0.2),
    link("leader", "judiciary", "command", 0.9),
    link("leader", "irgc", "command", 0.9),
    link("leader", "artesh", "command", 0.8),
    link("leader", "irib", "command", 0.8),
    link("leader", "president", "command", 0.4),
    link("irgc", "basij", "command", 0.8),
    link("gc", "majlis", "check", 0.6),
    link("gc", "president", "check", 0.3),
    link("gc", "aoe", "check", 0.3),
    link("majlis", "president", "check", 0.4),
    link("judiciary", "president", "check", 0.3),
    ...PROVINCES.map(([, , pop], i) => link(IDS[i]!, "majlis", "mandate", share(pop, 1.5))),
    ...PROVINCES.map(([, , pop], i) => link(IDS[i]!, "president", "mandate", share(pop, 1.5))),
    ...PROVINCES.map(([, , pop], i) => link(IDS[i]!, "aoe", "mandate", share(pop, 1))),
    ...IDS.map((id) => link("president", id, "command", 0.3)),
    ...IDS.map((id) => link("basij", id, "command", 0.2)),
    link("irgc", "irgcbiz", "command", 0.8, true),
    link("irgc", "majlis", "command", 0.3, true),
    link("irgc", "president", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const leader = view.health("leader");
    if (leader === "captured") out.push({ level: "bad", title: "Captured", why: "The Leader's final word, over courts, Guards and broadcaster, now serves someone else." });
    else if (leader === "down")
      out.push(
        view.health("aoe") === "ok"
          ? { level: "warn", title: "Succession", why: "The Assembly of Experts picks a new Supreme Leader, as it did within a day in 1989." }
          : { level: "bad", title: "Blocked", why: "No Leader and no Assembly of Experts to choose one." },
      );
    else out.push({ level: "ok", title: "Working", why: "The Supreme Leader has the final word on everything that matters." });
    const elected = ["president", "majlis"].filter((id) => view.health(id) !== "ok");
    out.push(
      elected.length
        ? { level: "warn", title: "Elected side down", why: `The ${elected.map((id) => view.node(id).label).join(" and ")} ${elected.length > 1 ? "are" : "is"} not working. The unelected side keeps ruling.` }
        : { level: "ok", title: "Elected side working", why: "The President and parliament run day-to-day policy, within limits the unelected bodies set." },
    );
    out.push(
      view.health("gc") === "ok"
        ? { level: "warn", title: "Candidates vetted", why: "The Guardian Council approves every candidate, so voters choose only among options it allows. It barred most reformists in 2020 and 2024." }
        : { level: "ok", title: "Open ballot", why: "Without the Guardian Council, voters could elect candidates the rulers didn't approve." },
    );
    return out;
  },
  record: {
    Topology: "Two states in one. An unelected chain (Supreme Leader, Guardian Council, judiciary, Revolutionary Guards) sits above an elected one (President, parliament), over 31 provinces.",
    "Source of legitimacy": "The 1979 revolution and Shia doctrine of rule by a senior jurist (velayat-e faqih), plus elections that are real contests among approved candidates.",
    "Flow of authority": "The Leader commands the courts, the armed forces and the broadcaster directly. Voters elect the President, parliament and the Assembly of Experts, but only from candidates the Guardian Council vets.",
    "Veto points": "The Leader on everything, the Guardian Council on every law and every candidate, and the Expediency Council between them and parliament.",
    "Correction loop": "Narrow. Elections change the President's style (reformist Khatami in 1997, hardliner Ahmadinejad in 2005), not who rules. Mass protests in 2009, 2019 and 2022 were put down.",
    "Single points of failure": "The Supreme Leader and his succession, and the loyalty of the Revolutionary Guards, which have become the strongest economic and military power in the country.",
    Strengths: "Resilient under decades of sanctions and war. Elections let the system release pressure and absorb some dissent without risking control.",
    "Drift tendency": "From clerical rule toward rule by the Guards, as the clergy ages and the IRGC's military and economic weight grows.",
  },
  lesson: "Elections can be real and still not decide who rules. Iran's voters choose among candidates an unelected council approved, under a leader they never choose.",
};
