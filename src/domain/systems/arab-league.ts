import { link, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in millions (approx., 2023), Gulf Cooperation Council member, note] */
const STATES: Array<[string, string, number, boolean, string]> = [
  ["EG", "Egypt", 112, false, "Hosts the League in Cairo and usually provides its Secretary-General. Suspended 1979–89 after its peace treaty with Israel, when the League moved to Tunis."],
  ["SD", "Sudan", 48, false, "At war since April 2023 between the army and the Rapid Support Forces. Also an African Union member, currently suspended there."],
  ["DZ", "Algeria", 45, false, "The largest country by area. A long rival of Morocco over Western Sahara."],
  ["IQ", "Iraq", 45, false, "Iran-aligned militias are part of its security forces."],
  ["MA", "Morocco", 37, false, "A monarchy. Normalised relations with Israel in 2020."],
  ["YE", "Yemen", 34, false, "Split since 2014. The Iran-aligned Houthis hold the capital, Sanaa; a Saudi-led coalition has fought them since 2015."],
  ["SA", "Saudi Arabia", 33, true, "The largest economy and the leading Gulf power. Its money and diplomacy steer much of the League's agenda."],
  ["SY", "Syria", 23, false, "Suspended in 2011 over the crackdown on protests, readmitted in 2023. Assad's government fell in December 2024."],
  ["SO", "Somalia", 18, false, "A federal government still fighting al-Shabaab, with African Union troops on its soil."],
  ["TN", "Tunisia", 12, false, "Where the 2011 Arab uprisings began."],
  ["JO", "Jordan", 11, false, "A monarchy with peace with Israel since 1994 and a large Palestinian-origin population."],
  ["AE", "UAE", 10, true, "A federation of seven emirates. Normalised relations with Israel in 2020 and plays a large military role in Yemen, Libya and Sudan."],
  ["LY", "Libya", 7, false, "The League suspended Gaddafi's government in 2011 and asked the UN for a no-fly zone. Split between rival governments since 2014."],
  ["LB", "Lebanon", 5.5, false, "Power shared by religious community. Hezbollah, backed by Iran, is both a party and an armed force."],
  ["PS", "Palestine", 5.4, false, "A member since 1976, through the Palestine Liberation Organization. The League's founding cause."],
  ["MR", "Mauritania", 4.9, false, "Bridges the Arab world and West Africa."],
  ["OM", "Oman", 4.6, true, "A neutral mediator, including between Iran and the United States."],
  ["KW", "Kuwait", 4.3, true, "Invaded by Iraq in 1990, which split the League over whether to back the US-led coalition."],
  ["QA", "Qatar", 2.7, true, "Blockaded by Saudi Arabia, the UAE, Bahrain and Egypt from 2017 to 2021. A major mediator, including over Gaza."],
  ["BH", "Bahrain", 1.5, true, "A Sunni monarchy over a Shia majority. Saudi-led troops helped end its 2011 protests. Normalised relations with Israel in 2020."],
  ["DJ", "Djibouti", 1.1, false, "Hosts US, French, Chinese and other military bases on the Bab el-Mandeb strait."],
  ["KM", "Comoros", 0.85, false, "Island state, the League's smallest member by population."],
];
const CODES = STATES.map(([c]) => c);
const PER_ROW = 11;
const share = 1.5 / STATES.length;

const stateNodes: PowerNode[] = STATES.map(([code, name, pop, gcc, note], i) => ({
  id: code,
  label: code,
  name,
  x: 75 + (i % PER_ROW) * 65,
  y: 340 + Math.floor(i / PER_ROW) * 75,
  radius: Math.round(5 + 10 * Math.sqrt(pop / 112)),
  independence: 0.7,
  autonomous: true,
  description: `${note} About ${pop} million people.${gcc ? " A Gulf Cooperation Council member." : ""}`,
}));

const names = (view: HealthView, ids: string[]) => {
  const n = ids.map((id) => view.node(id).name ?? id);
  return n.length > 4 ? `${n.slice(0, 4).join(", ")} and ${n.length - 4} more` : n.join(", ");
};

export const arabLeague: PowerSystem = {
  key: "al",
  name: "Arab League",
  shortName: "Arab League",
  rows: [[340, "Member states, by population"]],
  height: 500,
  nodes: [
    { id: "summit", label: "Summit", x: 400, y: 55, independence: 0.3, core: true, description: "Heads of state and government, meeting yearly since 2000. Sets the League's political line, such as the 2002 Arab Peace Initiative." },
    { id: "council", label: "League Council", x: 220, y: 150, independence: 0.3, core: true, description: "One vote per state. Unanimous decisions bind every member; majority decisions bind only the states that voted for them (Article 7 of the 1945 Pact)." },
    { id: "secretariat", label: "Secretariat", x: 400, y: 150, independence: 0.3, description: "Based in Cairo and led by a Secretary-General, traditionally Egyptian. Coordinates but has no power to enforce." },
    { id: "jdc", label: "Joint Defence Council", x: 580, y: 150, independence: 0.3, description: "Created by the 1950 Joint Defence Treaty. A joint Arab force agreed in principle in 2015 was never formed." },
    { id: "parliament", label: "Arab Parliament", x: 740, y: 150, independence: 0.3, description: "Made permanent in 2012, with members drawn from national parliaments. Advisory only." },
    { id: "gcc", label: "Gulf Cooperation Council", x: 220, y: 250, independence: 0.4, description: "Saudi Arabia, the UAE, Kuwait, Qatar, Bahrain and Oman, a tighter and richer bloc inside the League since 1981." },
    ...stateNodes,
    { id: "iran", label: "Iran-aligned groups", x: 580, y: 250, independence: 0.5, autonomous: true, informal: true, description: "Hezbollah in Lebanon, the Houthis in Yemen and militias in Iraq, backed by Iran, which is not a member. They hold power inside member states that the League can't reach." },
  ],
  edges: [
    ...CODES.map((c) => link(c, "council", "mandate", share)),
    ...CODES.map((c) => link(c, "summit", "mandate", share)),
    ...CODES.map((c) => link(c, "parliament", "mandate", share / 2)),
    link("council", "secretariat", "mandate", 0.5),
    link("summit", "secretariat", "mandate", 0.2),
    link("summit", "jdc", "mandate", 0.3),
    link("council", "jdc", "mandate", 0.2),
    link("parliament", "council", "check", 0.05),
    ...STATES.filter(([, , , gcc]) => gcc).map(([c]) => link(c, "gcc", "mandate", 0.25)),
    link("iran", "LB", "command", 0.5, true),
    link("iran", "YE", "command", 0.5, true),
    link("iran", "IQ", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const out_ = CODES.filter((c) => view.health(c) !== "ok");
    if (view.health("council") !== "ok" && view.health("summit") !== "ok") out.push({ level: "bad", title: "Blocked", why: "Neither the Council nor the Summit can meet." });
    else if (out_.length) out.push({ level: "warn", title: "Majority only", why: `${names(view, out_)} can refuse. Majority decisions bind only the states that vote for them, so the League speaks for fewer members.` });
    else out.push({ level: "ok", title: "Unanimous", why: "All 22 members agree, so the decision binds every one of them." });
    out.push(
      view.health("jdc") === "ok"
        ? { level: "warn", title: "Defence on paper", why: "The 1950 treaty promises joint defence, but no joint Arab force has ever been formed." }
        : { level: "bad", title: "No joint defence", why: "Even the paper commitment to joint defence is gone." },
    );
    out.push(
      view.health("gcc") === "ok"
        ? { level: "ok", title: "Gulf bloc acting", why: "The six Gulf monarchies coordinate more tightly inside the League." }
        : { level: "warn", title: "Gulf bloc split", why: "Without the Gulf Cooperation Council, the richest members act alone, as during the 2017–21 blockade of Qatar." },
    );
    return out;
  },
  record: {
    Topology: "A loose club of 22 members from Mauritania to Oman, with one vote each. A Summit and a ministerial Council sit over a small secretariat in Cairo, and a tighter Gulf bloc works inside it.",
    "Source of legitimacy": "The 1945 Pact of the League of Arab States, older than the UN Charter, and the idea of a shared Arab nation.",
    "Flow of authority": "Almost none flows down. Unanimous decisions bind everyone, but majority decisions bind only those who vote for them, and the League has no means to enforce either.",
    "Veto points": "Every member, whenever unanimity is needed. In practice states simply ignore decisions they dislike.",
    "Correction loop": "Suspension, used politically: Egypt in 1979 for making peace with Israel, Libya and Syria in 2011 over crackdowns. Syria was readmitted in 2023.",
    "Single points of failure": "Rivalries among its strongest members (Saudi Arabia, Egypt, the UAE, Qatar, Algeria) and outside powers working through armed groups inside member states, notably Iran.",
    Strengths: "A forum that has survived wars between its own members and keeps a common position on Palestine. Its 2011 call for a no-fly zone over Libya led directly to UN action.",
    "Drift tendency": "Power shifting from Cairo toward the Gulf states and their money, with the Gulf Cooperation Council and bilateral deals doing more than the League itself.",
  },
  lesson: "A union whose decisions bind only those who agree can't be captured, but it can't act either. Consent without obligation keeps members in and power out.",
};
