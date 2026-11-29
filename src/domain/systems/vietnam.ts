import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** The 34 provincial-level units since the July 2025 merger: [name, municipality]. Grouped by region. */
const REGIONS: Array<[string, Array<[string, boolean]>]> = [
  ["North", [["Hanoi", true], ["Hai Phong", true], ["Quang Ninh", false], ["Bac Ninh", false], ["Hung Yen", false], ["Ninh Binh", false], ["Phu Tho", false], ["Thai Nguyen", false],
    ["Tuyen Quang", false], ["Lao Cai", false], ["Lang Son", false], ["Cao Bang", false], ["Son La", false], ["Dien Bien", false], ["Lai Chau", false]]],
  ["Central", [["Da Nang", true], ["Hue", true], ["Thanh Hoa", false], ["Nghe An", false], ["Ha Tinh", false], ["Quang Tri", false],
    ["Quang Ngai", false], ["Gia Lai", false], ["Khanh Hoa", false], ["Dak Lak", false], ["Lam Dong", false]]],
  ["South", [["Ho Chi Minh City", true], ["Can Tho", true], ["Dong Nai", false], ["Tay Ninh", false], ["Vinh Long", false], ["Dong Thap", false], ["An Giang", false], ["Ca Mau", false]]],
];
const PER_ROW = 8;
const provinceNodes: PowerNode[] = [];
let row = 0;
for (const [region, units] of REGIONS) {
  units.forEach(([name, city], i) => {
    if (i > 0 && i % PER_ROW === 0) row++;
    provinceNodes.push({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      label: name === "Ho Chi Minh City" ? "HCMC" : name,
      name,
      x: 110 + (i % PER_ROW) * 88,
      y: 325 + row * 58,
      radius: city ? 10 : 7,
      independence: 0.3,
      description: `${city ? "A centrally run municipality" : "A province"} in the ${region.toLowerCase()}, one of 34 provincial units since 63 were merged in July 2025. Run by a party secretary.`,
    });
  });
  row++;
}
const PROVINCES = provinceNodes.map((n) => n.id);
const REGION_ROWS: Array<[number, string]> = [
  [325, "North"],
  [441, "Central"],
  [557, "South"],
];

export const vietnam: PowerSystem = {
  key: "vn",
  name: "Vietnam",
  shortName: "Vietnam",
  rows: REGION_ROWS,
  height: 665,
  nodes: [
    { id: "gs", label: "General Secretary", x: 400, y: 55, independence: 0.2, core: true, description: "Tô Lâm, a former Minister of Public Security, elected by the Central Committee in August 2024 after Nguyễn Phú Trọng died in office." },
    { id: "politburo", label: "Politburo", x: 230, y: 150, independence: 0.3, core: true, description: "About 16 members. Leadership is collective, with the top jobs split among the 'four pillars': party chief, President, Prime Minister and Assembly chair." },
    { id: "president", label: "State President", x: 400, y: 150, independence: 0.2, description: "Head of state and formally commander-in-chief. Two Presidents resigned in 2023 and 2024 during the anti-corruption campaign." },
    { id: "cmc", label: "Military Commission", x: 570, y: 150, independence: 0.1, description: "The party's Central Military Commission, led by the General Secretary." },
    { id: "army", label: "People's Army", x: 730, y: 150, independence: 0.2, description: "About 450,000 active troops. Also runs large businesses." },
    { id: "cc", label: "Central Committee", x: 80, y: 245, independence: 0.3, autonomous: true, description: "About 180 members. Elects the Politburo and the General Secretary, and has overruled the Politburo before (in 2001)." },
    { id: "insp", label: "Inspection Comm.", x: 230, y: 245, independence: 0.1, description: "The party's discipline body. Drove the 'blazing furnace' anti-corruption campaign that removed dozens of senior officials from 2016." },
    { id: "mps", label: "Public Security", x: 380, y: 245, independence: 0.2, description: "The police and intelligence ministry. Its former head now leads the party." },
    { id: "gov", label: "Government", x: 530, y: 245, independence: 0.2, description: "The Prime Minister and ministries. Runs the economy, one of Asia's fastest-growing." },
    { id: "na", label: "National Assembly", x: 680, y: 245, independence: 0.25, description: "About 500 deputies. Holds confidence votes on officials and questions ministers on TV, more than China's congress does." },
    { id: "front", label: "Fatherland Front", x: 400, y: 620, independence: 0.1, description: "The umbrella of party-led mass organisations. Vets every election candidate." },
    ...provinceNodes,
    { id: "soe", label: "State firms", x: 730, y: 620, independence: 0.2, description: "State-owned groups in energy, banking and telecoms, alongside a fast-growing private sector and foreign investors." },
    { id: "citizens", label: "Citizens", x: 80, y: 620, independence: 0.3, autonomous: true, description: "About 100 million people. They elect the National Assembly from candidates vetted by the Fatherland Front." },
  ],
  edges: [
    link("cc", "gs", "mandate", 0.5),
    link("cc", "politburo", "mandate", 0.5),
    link("gs", "politburo", "command", 0.5),
    link("politburo", "gs", "check", 0.4),
    link("politburo", "gov", "command", 0.7),
    link("politburo", "na", "command", 0.6),
    link("politburo", "president", "command", 0.5),
    link("politburo", "mps", "command", 0.7),
    link("politburo", "front", "command", 0.6),
    link("gs", "cmc", "command", 0.8),
    link("cmc", "army", "command", 1),
    link("president", "army", "command", 0.2),
    link("gs", "insp", "command", 0.7),
    link("insp", "cc", "check", 0.5),
    link("insp", "gov", "check", 0.4),
    link("insp", "na", "check", 0.3),
    link("insp", "soe", "check", 0.4),
    ...PROVINCES.map((id) => link("insp", id, "check", 0.5)),
    link("na", "president", "mandate", 0.4),
    link("na", "gov", "mandate", 0.4),
    link("na", "gov", "check", 0.3),
    link("front", "na", "mandate", 0.2),
    ...PROVINCES.map((id) => link("politburo", id, "command", 0.5)),
    ...PROVINCES.map((id) => link("gov", id, "command", 0.5)),
    link("gov", "soe", "command", 0.7),
    link("citizens", "na", "mandate", 0.3),
    link("gs", "mps", "command", 0.5, true),
    link("mps", "gov", "command", 0.3, true),
    link("mps", "insp", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const gs = view.health("gs");
    const pb = view.health("politburo");
    if (pb === "captured") out.push({ level: "bad", title: "Captured", why: "The Politburo itself now serves someone else. Collective leadership is gone." });
    else if (pb === "down") out.push({ level: "bad", title: "Blocked", why: "Without the Politburo no major decision can be made." });
    else if (gs === "captured") out.push({ level: "warn", title: "Contested", why: "The General Secretary is captured but the Politburo resists, and the Central Committee can remove him." });
    else if (gs === "down") out.push({ level: "warn", title: "Succession", why: "The Central Committee elects a new party chief, as it did within weeks in August 2024." });
    else out.push({ level: "ok", title: "Working", why: "The Politburo decides collectively, with the top posts shared among the 'four pillars'." });
    const gun = ["cmc", "army"].filter((id) => view.health(id) === "captured");
    out.push(
      gun.length
        ? { level: "bad", title: "Gun split", why: `The ${gun.map((id) => view.node(id).label).join(" and ")} answer${gun.length > 1 ? "" : "s"} to someone other than the party.` }
        : { level: "ok", title: "Party commands the gun", why: "The army answers to the party through its military commission." },
    );
    return out;
  },
  record: {
    Topology: "A party-state on the Chinese model, with power spread more widely at the top. The party chief, President, Prime Minister and Assembly chair have traditionally been four different people.",
    "Source of legitimacy": "Victory in the wars of independence and reunification (1945–75), and growth since the 1986 Đổi Mới reforms that opened the economy.",
    "Flow of authority": "Top-down through party and state, but the Central Committee elects and can overrule the leadership. The 34 provinces have real room on economic policy.",
    "Veto points": "Collective: the Politburo, the Central Committee, and the balance among the four pillars. No legal opposition.",
    "Correction loop": "Internal. Party congresses every 5 years, confidence votes in the National Assembly, and anti-corruption purges, which also remove rivals.",
    "Single points of failure": "The security apparatus. The current party chief rose from the police ministry, and the anti-corruption machine can be turned on anyone.",
    Strengths: "Stable succession by committee, fast decisions on growth, and a record of balancing between China and the United States.",
    "Drift tendency": "Toward more concentrated power since 2024, as one leader briefly held both the party and state presidency and the police ministry gained weight.",
  },
  lesson: "The same blueprint can be wired differently. Vietnam shares China's party-state model but spreads the top jobs, so no single capture takes it all.",
};
