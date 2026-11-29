import { link, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in millions (2011 census, the latest held), Lok Sabha seats, Rajya Sabha seats, union territory] */
const UNITS: Array<[string, string, number, number, number, boolean]> = [
  ["UP", "Uttar Pradesh", 199.8, 80, 31, false], ["MH", "Maharashtra", 112.4, 48, 19, false], ["BR", "Bihar", 104.1, 40, 16, false],
  ["WB", "West Bengal", 91.3, 42, 16, false], ["MP", "Madhya Pradesh", 72.6, 29, 11, false], ["TN", "Tamil Nadu", 72.1, 39, 18, false],
  ["RJ", "Rajasthan", 68.5, 25, 10, false], ["KA", "Karnataka", 61.1, 28, 12, false], ["GJ", "Gujarat", 60.4, 26, 11, false],
  ["AP", "Andhra Pradesh", 49.4, 25, 11, false], ["OD", "Odisha", 42.0, 21, 10, false], ["TG", "Telangana", 35.2, 17, 7, false],
  ["KL", "Kerala", 33.4, 20, 9, false], ["JH", "Jharkhand", 33.0, 14, 6, false], ["AS", "Assam", 31.2, 14, 7, false],
  ["PB", "Punjab", 27.7, 13, 7, false], ["CG", "Chhattisgarh", 25.5, 11, 5, false], ["HR", "Haryana", 25.4, 10, 5, false],
  ["DL", "Delhi", 16.8, 7, 3, true], ["JK", "Jammu & Kashmir", 12.3, 5, 4, true], ["UK", "Uttarakhand", 10.1, 5, 3, false],
  ["HP", "Himachal Pradesh", 6.9, 4, 3, false], ["TR", "Tripura", 3.7, 2, 1, false], ["ML", "Meghalaya", 3.0, 2, 1, false],
  ["MN", "Manipur", 2.9, 2, 1, false], ["NL", "Nagaland", 2.0, 1, 1, false], ["GA", "Goa", 1.5, 2, 1, false],
  ["AR", "Arunachal Pradesh", 1.4, 2, 1, false], ["PY", "Puducherry", 1.2, 1, 1, true], ["MZ", "Mizoram", 1.1, 1, 1, false],
  ["CH", "Chandigarh", 1.05, 1, 0, true], ["SK", "Sikkim", 0.6, 1, 1, false], ["DN", "Dadra, Nagar Haveli, Daman & Diu", 0.59, 2, 0, true],
  ["AN", "Andaman & Nicobar", 0.38, 1, 0, true], ["LA", "Ladakh", 0.27, 1, 0, true], ["LD", "Lakshadweep", 0.06, 1, 0, true],
];
const STATES = UNITS.filter(([, , , , , ut]) => !ut).map(([c]) => c);
const LS_SEATS = new Map(UNITS.map(([c, , , ls]) => [c, ls]));
const RS_SEATS = new Map(UNITS.map(([c, , , , rs]) => [c, rs]));
const PER_ROW = 12;

const unitNodes: PowerNode[] = UNITS.map(([code, name, pop, ls, rs, ut], i) => ({
  id: code,
  label: code,
  name,
  x: 75 + (i % PER_ROW) * 57,
  y: 295 + Math.floor(i / PER_ROW) * 55,
  radius: Math.round(5 + 10 * Math.sqrt(pop / 199.8)),
  independence: ut ? 0.2 : 0.5,
  autonomous: true,
  description: ut
    ? `A union territory, run largely by a Lieutenant Governor or Administrator appointed by the centre. About ${pop} million people, ${ls} Lok Sabha seat${ls === 1 ? "" : "s"}${rs ? ` and ${rs} in the Rajya Sabha` : ""}.`
    : `A state with its own elected legislature and Chief Minister, running police, health and land. About ${pop} million people (2011), ${ls} Lok Sabha seat${ls === 1 ? "" : "s"} and ${rs} in the Rajya Sabha.`,
}));

const healthy = (view: HealthView, ids: string[]) => ids.filter((id) => view.health(id) === "ok");

export const india: PowerSystem = {
  key: "in",
  name: "India",
  shortName: "India",
  rows: [[295, "States & union territories, by population"]],
  nodes: [
    { id: "president", label: "President", x: 110, y: 60, independence: 0.3, description: "Head of state, elected by MPs and state legislators. Acts on the Cabinet's advice, with a few reserve powers." },
    { id: "pm", label: "PM & Cabinet", x: 300, y: 60, independence: 0.3, core: true, description: "Governs as long as it keeps a majority (272 of 543) in the Lok Sabha." },
    { id: "ls", label: "Lok Sabha", x: 480, y: 60, independence: 0.3, core: true, description: "543 members elected every 5 years by first-past-the-post. Makes and unmakes governments." },
    { id: "rs", label: "Rajya Sabha", x: 650, y: 60, independence: 0.4, core: true, description: "The Council of States: 233 members elected by state legislatures plus 12 nominated. Can delay laws but not money bills." },
    { id: "ec", label: "Election Comm.", x: 90, y: 180, independence: 0.5, description: "Runs elections. Since 2023 the government holds a majority on the panel that picks its members." },
    { id: "civil", label: "Civil service", x: 250, y: 180, independence: 0.3, description: "The IAS and central ministries." },
    { id: "army", label: "Armed forces", x: 400, y: 180, independence: 0.5, description: "About 1.4 million troops with a strong tradition of staying out of politics." },
    { id: "agencies", label: "Investigators", x: 550, y: 180, independence: 0.2, description: "The CBI and the Enforcement Directorate. The Supreme Court called the CBI a 'caged parrot' in 2013." },
    { id: "court", label: "Supreme Court", x: 710, y: 180, independence: 0.6, description: "Since 1973 it can strike down even constitutional amendments that break the constitution's 'basic structure'." },
    ...unitNodes,
    { id: "press", label: "Press", x: 150, y: 460, independence: 0.3, autonomous: true, description: "Large and varied, but under pressure: India ranked 159th of 180 on press freedom in 2024." },
    { id: "party", label: "Ruling party", x: 650, y: 460, independence: 0.5, autonomous: true, informal: true, description: "A dominant party and its allied organisations. Party discipline (anti-defection law, 1985) binds MPs to the leadership." },
  ],
  edges: [
    ...UNITS.map(([c, , , ls]) => link(c, "ls", "mandate", (1.8 * ls) / 543)),
    ...UNITS.filter(([, , , , rs]) => rs > 0).map(([c, , , , rs]) => link(c, "rs", "mandate", (1.2 * rs) / 233)),
    link("ls", "pm", "mandate", 0.8),
    link("ls", "pm", "check", 0.5),
    link("rs", "pm", "check", 0.3),
    link("ls", "president", "mandate", 0.3),
    link("rs", "president", "mandate", 0.2),
    link("president", "pm", "check", 0.2),
    link("president", "ec", "mandate", 0.4),
    link("president", "court", "mandate", 0.3),
    link("court", "pm", "check", 0.5),
    link("court", "ls", "check", 0.4),
    link("court", "agencies", "check", 0.4),
    link("ec", "pm", "check", 0.3),
    link("press", "pm", "check", 0.3),
    link("press", "ls", "check", 0.2),
    link("pm", "civil", "command", 1),
    link("pm", "army", "command", 1),
    link("pm", "agencies", "command", 0.8),
    ...UNITS.map(([c, , , , , ut]) => link("pm", c, "command", ut ? 0.7 : 0.2)),
    link("party", "ls", "command", 0.7, true),
    link("party", "pm", "command", 0.5, true),
    ...STATES.map((c) => link("agencies", c, "command", 0.3, true)),
    link("pm", "ec", "command", 0.4, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const okUnits = healthy(view, UNITS.map(([c]) => c));
    const ls = okUnits.reduce((s, c) => s + LS_SEATS.get(c)!, 0);
    const rs = okUnits.reduce((s, c) => s + RS_SEATS.get(c)!, 0);
    if (view.health("ls") !== "ok") out.push({ level: "bad", title: "Blocked", why: `The Lok Sabha is ${view.health("ls") === "captured" ? "captured" : "down"}. No laws, and no government can be formed or removed.` });
    else if (ls < 272) out.push({ level: "bad", title: "No majority", why: `Healthy constituencies hold only ${ls} of 543 seats. A government needs 272.` });
    else if (view.health("pm") !== "ok") out.push({ level: "warn", title: "New government", why: "The Lok Sabha can back a new Prime Minister or the country goes to elections." });
    else if (view.health("rs") !== "ok" || rs < 117) out.push({ level: "warn", title: "Money bills only", why: "Without a working Rajya Sabha only money bills pass. Other laws need a joint sitting." });
    else out.push({ level: "ok", title: "Working", why: `${ls} of 543 Lok Sabha seats available (272 for a majority). Laws pass through both houses.` });
    const okStates = healthy(view, STATES).length;
    out.push(
      okStates >= 14
        ? { level: "ok", title: `${okStates} of 28 states`, why: "Amendments touching the federal structure need two-thirds of Parliament and ratification by half the states (14)." }
        : { level: "bad", title: "Amendments locked", why: `Only ${okStates} states are healthy, and federal amendments need 14 to ratify.` },
    );
    out.push(
      view.health("ec") === "ok"
        ? { level: "ok", title: "Free elections", why: "An independent Election Commission keeps the main correction loop open." }
        : { level: "bad", title: "Elections compromised", why: "If the referee is captured, voters can no longer correct the government." },
    );
    return out;
  },
  record: {
    Topology: "A parliamentary federation. A Cabinet answerable to the Lok Sabha sits over a strong central government, with 28 states and 8 union territories below. The centre runs the territories almost directly.",
    "Source of legitimacy": "The 1950 constitution and elections at enormous scale: about 970 million eligible voters in 2024.",
    "Flow of authority": "Voters in 543 constituencies elect the Lok Sabha, which sustains the Cabinet. The centre is strong: it controls most taxes, appoints state governors, and can impose direct rule on a state (Article 356).",
    "Veto points": "The Lok Sabha's confidence (272 of 543), the Rajya Sabha on ordinary bills, the Supreme Court's 'basic structure' review, and half the states for federal amendments.",
    "Correction loop": "Regular elections that change governments (power changed hands in 1977, 1989, 2004 and 2014), courts, and coalition politics. In 2024 the ruling party lost its single-party majority.",
    "Single points of failure": "The referees. Elections, courts and investigators depend on appointments the government influences. Union territories have little protection: Jammu & Kashmir was turned from a state into one in 2019.",
    Strengths: "Democracy at a scale no one else runs, absorbing huge linguistic and religious diversity. The military has never taken power.",
    "Drift tendency": "Centralisation in the Prime Minister's office, pressure on press and opposition through investigating agencies, and tension between majority politics and minority rights.",
  },
  lesson: "Size isn't the weak point; the referees are. Elections, courts and investigators must stay independent of the government they judge.",
};
