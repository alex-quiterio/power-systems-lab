import { link, type PowerSystem, type Verdict } from "@domain/network";

const FACTIONS = ["kdp", "puk", "pkk", "sdf", "dem"];

export const kurds: PowerSystem = {
  key: "kd",
  name: "Kurds across four states",
  shortName: "Kurds",
  rows: [
    [60, "States"],
    [290, "Kurdish parties"],
    [430, "Kurdish people"],
  ],
  nodes: [
    { id: "tr", label: "Turkey", x: 130, y: 60, independence: 0.7, autonomous: true, description: "About 15–20 million Kurds, the largest share. Fought the PKK insurgency from 1984; about 40,000 died." },
    { id: "ir", label: "Iran", x: 310, y: 60, independence: 0.7, autonomous: true, description: "About 8–10 million Kurds. No autonomy. Strikes Kurdish exile parties in Iraq, as in 2022." },
    { id: "iq", label: "Iraq (Baghdad)", x: 490, y: 60, independence: 0.6, autonomous: true, description: "Recognises the Kurdistan Region in its 2005 constitution, but controls budgets and disputes oil revenue." },
    { id: "sy", label: "Syria (Damascus)", x: 670, y: 60, independence: 0.5, autonomous: true, description: "After Assad fell in 2024, the new government began folding the Kurdish-led administration into the state." },
    { id: "muni", label: "Kurdish towns", x: 130, y: 170, independence: 0.2, description: "Municipalities in Turkey's southeast. Since 2016 the state has replaced many elected Kurdish mayors with appointed trustees." },
    { id: "irprov", label: "Kurdish provinces", x: 310, y: 170, independence: 0.1, description: "Run directly by Tehran. Jina (Mahsa) Amini, whose death in 2022 sparked the 'Woman, Life, Freedom' protests, was from here." },
    { id: "krg", label: "Kurdistan Region", x: 490, y: 170, independence: 0.4, core: true, description: "Self-governing since 1992, with its own parliament and forces. 93% voted for independence in 2017; Baghdad retook Kirkuk weeks later." },
    { id: "aanes", label: "Rojava (AANES)", x: 670, y: 170, independence: 0.3, core: true, description: "The commune-based administration in northeast Syria, now being integrated into the Syrian state." },
    { id: "dem", label: "DEM Party", x: 70, y: 290, independence: 0.4, autonomous: true, description: "The legal pro-Kurdish party in Turkey, successor to HDP. Several of its predecessors were banned by courts." },
    { id: "pkk", label: "PKK", x: 200, y: 290, independence: 0.5, autonomous: true, description: "Armed movement founded by Öcalan. After his call in February 2025, it announced its dissolution in May 2025." },
    { id: "exile", label: "Iranian Kurdish parties", x: 340, y: 290, independence: 0.5, autonomous: true, description: "KDPI, Komala, PJAK. Mostly operate from exile in Iraqi Kurdistan." },
    { id: "kdp", label: "KDP", x: 470, y: 290, independence: 0.4, autonomous: true, description: "The Barzani family's party, strongest around Erbil and Duhok, with its own Peshmerga. Close economic ties to Turkey." },
    { id: "puk", label: "PUK", x: 580, y: 290, independence: 0.4, autonomous: true, description: "The Talabani family's party, strongest around Sulaymaniyah, with its own Peshmerga. Closer to Iran. Fought the KDP in a 1994–98 civil war." },
    { id: "sdf", label: "SDF", x: 710, y: 290, independence: 0.4, autonomous: true, description: "The Kurdish-led Syrian Democratic Forces, which defeated ISIS on the ground with US support." },
    { id: "k_tr", label: "In Turkey", x: 130, y: 430, independence: 0.5, autonomous: true, description: "About 15–20 million people. Kurdish language teaching and broadcasting were restricted for decades." },
    { id: "k_ir", label: "In Iran", x: 310, y: 430, independence: 0.5, autonomous: true, description: "About 8–10 million people, mostly Sunni in a Shia state." },
    { id: "k_iq", label: "In Iraq", x: 490, y: 430, independence: 0.5, autonomous: true, description: "About 6–8 million people. Survived the Anfal campaign of 1986–89, including the Halabja gas attack." },
    { id: "k_sy", label: "In Syria", x: 670, y: 430, independence: 0.5, autonomous: true, description: "About 2–3 million people. Many were denied citizenship after a 1962 census." },
  ],
  edges: [
    link("tr", "muni", "command", 0.8),
    link("k_tr", "muni", "mandate", 0.5),
    link("dem", "muni", "mandate", 0.4),
    link("k_tr", "dem", "mandate", 0.4),
    link("tr", "pkk", "check", 0.6),
    link("tr", "dem", "check", 0.4),
    link("ir", "irprov", "command", 1),
    link("ir", "exile", "check", 0.4),
    link("exile", "ir", "check", 0.1),
    link("k_ir", "exile", "mandate", 0.2),
    link("iq", "krg", "command", 0.4),
    link("kdp", "krg", "command", 0.5),
    link("puk", "krg", "command", 0.4),
    link("k_iq", "krg", "mandate", 0.5),
    link("k_iq", "kdp", "mandate", 0.4),
    link("k_iq", "puk", "mandate", 0.4),
    link("krg", "iq", "check", 0.3),
    link("kdp", "pkk", "check", 0.3),
    link("sy", "aanes", "command", 0.5),
    link("sdf", "aanes", "command", 0.4),
    link("k_sy", "aanes", "mandate", 0.5),
    link("k_sy", "sdf", "mandate", 0.3),
    link("tr", "sdf", "check", 0.5),
    link("tr", "kdp", "command", 0.4, true),
    link("ir", "puk", "command", 0.4, true),
    link("pkk", "sdf", "command", 0.4, true),
    link("tr", "krg", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const regions = ["krg", "aanes"].filter((id) => view.health(id) === "ok");
    out.push(
      regions.length === 2
        ? { level: "ok", title: "2 self-ruled", why: "Kurds govern themselves in Iraq's Kurdistan Region and in northeast Syria. In Turkey and Iran they have no autonomy." }
        : regions.length === 1
          ? { level: "warn", title: "1 self-ruled", why: `Only ${view.node(regions[0]!).label} still governs itself.` }
          : { level: "bad", title: "None self-ruled", why: "No Kurdish-run government is left in any of the four states." },
    );
    const turned = FACTIONS.filter((id) => view.health(id) === "captured");
    out.push(
      turned.length
        ? { level: "bad", title: "Divided", why: `${turned.map((id) => view.node(id).label).join(", ")} now serve${turned.length > 1 ? "" : "s"} an outside interest. Factions in one country can be used against Kurds in another.` }
        : { level: "warn", title: "No shared voice", why: "There is no common institution. Kurdish politics runs through four states and rival parties." },
    );
    return out;
  },
  record: {
    Topology: "A nation split across four states with no common centre. Each state controls its Kurdish areas differently, and rival Kurdish parties sit in between, each tied to a different outside power.",
    "Source of legitimacy": "Shared language, culture and history, and a claim to self-determination. The 1920 Treaty of Sèvres promised a Kurdish state; the 1923 Treaty of Lausanne drew the borders without one.",
    "Flow of authority": "Mostly from the four capitals downward. Only in Iraq (since 1992) and northeast Syria (since 2012) did Kurdish bodies govern themselves.",
    "Veto points": "None shared. Each state holds a veto over its own Kurds, and Iraq's Kurdistan Region depends on Baghdad's budget and on oil routes through Turkey.",
    "Correction loop": "Fragmented. Gains in one country, like Iraq's 2017 independence vote, can be reversed by neighbouring states acting together, as when Baghdad retook Kirkuk with Iran's and Turkey's backing.",
    "Single points of failure": "Outside dependence and internal rivalry. The KDP and PUK fought a civil war in 1994–98, and outside powers back one Kurdish faction against another.",
    Strengths: "No centre to decapitate: the movement survived a century of repression and the Anfal campaign. Kurdish forces became key partners against ISIS from 2014.",
    "Drift tendency": "Toward accommodation within each state rather than one Kurdistan: the PKK disbanded in 2025, Syria's administration is being integrated, and Iraq's region bargains with Baghdad.",
  },
  lesson: "With no centre, a nation can't be decapitated, but outside states can play its factions against each other.",
};
