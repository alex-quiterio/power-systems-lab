import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** The AU's five regions, used to share out seats. [id, label, Peace and Security Council seats, note] */
const REGIONS: Array<[string, string, number, string]> = [
  ["north", "North", 2, "Algeria, Egypt, Libya, Mauritania, Tunisia and the Sahrawi Republic. Morocco rejoined in 2017 after leaving in 1984 over Western Sahara."],
  ["west", "West", 4, "15 states, including Nigeria, Ghana and Senegal. Mali, Burkina Faso and Niger are suspended after coups."],
  ["central", "Central", 3, "Includes the DR Congo, Cameroon, Chad and the Central African Republic. Gabon was suspended after its 2023 coup."],
  ["east", "East", 3, "Includes Ethiopia, Kenya, Tanzania, Somalia and Sudan, which is suspended. The AU is headquartered in Addis Ababa."],
  ["southern", "Southern", 3, "Includes South Africa, Angola, Mozambique and Zimbabwe."],
];
/** The eight regional economic communities the AU recognises as its building blocks. [id, label, members by region (weights), note] */
const RECS: Array<[string, string, Array<[string, number]>, string]> = [
  ["ecowas", "ECOWAS", [["west", 0.8]], "Economic Community of West African States. Has sent troops into member states and sanctioned coup leaders. Mali, Burkina Faso and Niger left in 2025."],
  ["sadc", "SADC", [["southern", 0.8]], "Southern African Development Community. Sent forces to Mozambique's Cabo Delgado from 2021."],
  ["eac", "EAC", [["east", 0.5], ["central", 0.2]], "East African Community, the most integrated, with a common market. The DR Congo joined in 2022."],
  ["igad", "IGAD", [["east", 0.5]], "Intergovernmental Authority on Development, the Horn of Africa body that mediated in South Sudan and Sudan."],
  ["eccas", "ECCAS", [["central", 0.7]], "Economic Community of Central African States."],
  ["amu", "AMU", [["north", 0.5]], "Arab Maghreb Union, largely dormant because of the Algeria–Morocco rivalry."],
  ["comesa", "COMESA", [["east", 0.3], ["southern", 0.3]], "Common Market for Eastern and Southern Africa, a trade bloc of over 20 states."],
  ["censad", "CEN-SAD", [["north", 0.3], ["west", 0.3]], "Community of Sahel-Saharan States, created by Libya's Gaddafi in 1998."],
];
const REGION_IDS = REGIONS.map(([id]) => id);
const REC_IDS = RECS.map(([id]) => id);

const regionNodes: PowerNode[] = REGIONS.map(([id, label, , note], i) => ({
  id,
  label,
  name: `${label} Africa member states`,
  x: 120 + i * 140,
  y: 340,
  independence: 0.7,
  autonomous: true,
  description: `${note} Member states keep full sovereignty and implement AU decisions themselves.`,
}));
const recNodes: PowerNode[] = RECS.map(([id, label, , note], i) => ({ id, label, x: 70 + i * 94, y: 450, independence: 0.4, description: note }));

export const africanUnion: PowerSystem = {
  key: "au",
  name: "African Union",
  shortName: "African Union",
  rows: [
    [340, "Member states by AU region"],
    [450, "Regional communities"],
  ],
  nodes: [
    { id: "assembly", label: "Assembly", x: 400, y: 55, independence: 0.3, core: true, description: "The heads of state and government of the 55 member states. Decides by consensus, or two-thirds when consensus fails. Meets every February in Addis Ababa." },
    { id: "exec", label: "Executive Council", x: 180, y: 150, independence: 0.3, description: "Foreign ministers. Prepares the Assembly's decisions and elects the Commission's commissioners." },
    { id: "commission", label: "Commission", x: 400, y: 150, independence: 0.3, core: true, description: "The secretariat in Addis Ababa, led by a Chairperson elected for four years. It proposes and implements, but has no power to bind states." },
    { id: "psc", label: "Peace & Security Council", x: 620, y: 150, independence: 0.4, core: true, description: "15 members elected by region, with no permanent seats and no veto. Can suspend states after coups and authorise peace missions." },
    { id: "pap", label: "Pan-African Parliament", x: 120, y: 245, independence: 0.3, description: "Members chosen by national parliaments. Advisory only: it has never had the power to make law." },
    { id: "court", label: "African Court", x: 300, y: 245, independence: 0.5, description: "The African Court on Human and Peoples' Rights in Arusha. Only a minority of states let individuals bring cases to it." },
    { id: "suspended", label: "Suspended states", x: 500, y: 245, independence: 0.6, autonomous: true, description: "States suspended after unconstitutional changes of government since 2021, including Mali, Burkina Faso, Niger and Sudan. Suspension is the AU's sharpest tool, under its 2000 Lomé Declaration." },
    ...regionNodes,
    ...recNodes,
    { id: "funders", label: "Outside funders", x: 700, y: 245, independence: 0.6, autonomous: true, informal: true, description: "The EU, other partners and international lenders fund much of the AU's programmes and peace operations, which gives them influence over priorities." },
  ],
  edges: [
    ...REGION_IDS.map((r) => link(r, "assembly", "mandate", 0.3)),
    ...REGION_IDS.map((r) => link(r, "exec", "mandate", 0.2)),
    ...REGIONS.map(([r, , seats]) => link(r, "psc", "mandate", (1.5 * seats) / 15)),
    ...REGION_IDS.map((r) => link(r, "pap", "mandate", 0.2)),
    link("assembly", "commission", "mandate", 0.5),
    link("exec", "commission", "mandate", 0.3),
    link("exec", "commission", "check", 0.3),
    link("assembly", "psc", "mandate", 0.3),
    link("assembly", "court", "mandate", 0.3),
    link("pap", "commission", "check", 0.1),
    link("psc", "suspended", "check", 0.5),
    ...REGION_IDS.map((r) => link("court", r, "check", 0.1)),
    ...RECS.flatMap(([rec, , members]) => members.map(([r, w]) => link(r, rec, "mandate", w))),
    ...REC_IDS.map((rec) => link("psc", rec, "command", 0.2)),
    link("funders", "commission", "command", 0.4, true),
    link("funders", "psc", "command", 0.2, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const missing = ["assembly", "commission"].filter((id) => view.health(id) !== "ok");
    out.push(
      missing.length
        ? { level: "bad", title: "Blocked", why: `Continental decisions need the Assembly and the Commission. The ${missing.map((id) => view.node(id).label).join(" and ")} ${missing.length > 1 ? "are" : "is"} not working.` }
        : { level: "ok", title: "Consensus", why: "The Assembly decides by consensus, or two-thirds if that fails. States carry decisions out themselves." },
    );
    out.push(
      view.health("psc") === "ok"
        ? { level: "ok", title: "Can suspend", why: "The Peace and Security Council can suspend coup governments and authorise missions. No member has a veto, unlike the UN Security Council." }
        : { level: "bad", title: "No security arm", why: "Without the Peace and Security Council, coups go unanswered at continental level." },
    );
    const recs = REC_IDS.filter((id) => view.health(id) === "ok").length;
    out.push({ level: recs >= 6 ? "ok" : recs >= 3 ? "warn" : "bad", title: `${recs} of 8 communities`, why: "Regional communities still working. They often act first in a crisis, as ECOWAS does in West Africa." });
    return out;
  },
  record: {
    Topology: "A continental union of 55 states, built on eight regional economic communities. A political core (Assembly, Commission, Peace and Security Council) sits over states that keep full sovereignty.",
    "Source of legitimacy": "The 2000 Constitutive Act, which replaced the Organisation of African Unity (1963), and the consent of every member government.",
    "Flow of authority": "Mostly consensus among heads of state, with regional communities acting first in their own areas. The Commission proposes and coordinates but cannot bind states.",
    "Veto points": "Consensus gives every state a soft veto in the Assembly. The Peace and Security Council has 15 elected members and no vetoes, so it can act where the UN Security Council can't.",
    "Correction loop": "Suspension of governments that seize power unconstitutionally, peer review of governance (the African Peer Review Mechanism), and regional pressure from bodies like ECOWAS.",
    "Single points of failure": "Money and enforcement. Much of its budget and peacekeeping comes from outside partners, and it relies on member armies. The right to intervene in cases of genocide or war crimes (Article 4(h)) has never been used.",
    Strengths: "It made coups costly: suspension has been applied consistently since 2000. Its Continental Free Trade Area, trading since 2021, covers almost every member.",
    "Drift tendency": "Pressure from a wave of coups since 2020, with Sahel juntas turning to Russia and leaving ECOWAS. Regional communities may gain or lose weight relative to the centre.",
  },
  lesson: "A union can police its members without a veto or an army, by suspending those who seize power. Its limit is enforcement: it depends on member troops and outside money.",
};
