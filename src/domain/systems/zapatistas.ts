import { link, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** The five original caracoles (2003). Seven more were added in 2019. */
const CARACOLES: Array<[string, string, string]> = [
  ["realidad", "La Realidad", "In the Lacandon jungle near Guatemala. The first caracol, 'Mother of the caracoles'."],
  ["oventik", "Oventik", "In the Chiapas highlands near San Cristóbal. The most visited by outsiders."],
  ["garrucha", "La Garrucha", "In the jungle canyons near Ocosingo."],
  ["morelia", "Morelia", "In the Altamirano region."],
  ["barrios", "Roberto Barrios", "In the north, near Palenque."],
];
const X = [100, 250, 400, 550, 700];

const caracolNodes: PowerNode[] = CARACOLES.map(([id, name, note], i) => ({
  id,
  label: name,
  x: X[i]!,
  y: 190,
  independence: 0.4,
  core: true,
  description: `${note} The caracol's assembly coordinates its communities' schools, clinics, justice and land. Delegates rotate and can be recalled.`,
}));
const communityNodes: PowerNode[] = CARACOLES.map(([id, name], i) => ({
  id: `com-${id}`,
  label: "",
  name: `Communities around ${name}`,
  x: X[i]!,
  y: 300,
  independence: 0.6,
  autonomous: true,
  description: `The Zapatista communities served by the ${name} caracol. Since 2023 each community has its own local autonomous government, and decisions start in community assemblies.`,
}));
const COMMUNITIES = communityNodes.map((n) => n.id);

export const zapatistas: PowerSystem = {
  key: "zp",
  name: "Zapatistas (Chiapas)",
  shortName: "Zapatistas",
  rows: [
    [190, "Caracoles"],
    [300, "Communities"],
  ],
  nodes: [
    { id: "mexico", label: "Mexican state", x: 110, y: 60, independence: 0.7, autonomous: true, description: "The federal and Chiapas governments. Signed the San Andrés Accords on indigenous rights in 1996 but never turned them into law." },
    { id: "army", label: "Mexican army", x: 260, y: 60, independence: 0.4, description: "Bases and checkpoints across Zapatista territory since the 1994 uprising." },
    { id: "ccri", label: "Indigenous command", x: 520, y: 60, independence: 0.4, core: true, description: "The CCRI-CG, the Clandestine Revolutionary Indigenous Committee that commands the EZLN. Its rule is 'mandar obedeciendo': lead by obeying the communities." },
    { id: "ezln", label: "EZLN militia", x: 680, y: 60, independence: 0.3, description: "The Zapatista Army of National Liberation. Rose up on 1 January 1994, the day NAFTA took effect. Has mostly not fought since 1994." },
    ...caracolNodes,
    ...communityNodes,
    { id: "women", label: "Zapatista women", x: 120, y: 410, independence: 0.5, autonomous: true, description: "The 1993 Revolutionary Women's Law gave women the right to choose partners, hold office and refuse forced marriage. Women's commissions sit in every structure." },
    { id: "services", label: "Schools & clinics", x: 320, y: 410, independence: 0.4, description: "Autonomous schools and health promoters, run by the communities without state funding." },
    { id: "coops", label: "Cooperatives", x: 500, y: 410, independence: 0.4, description: "Coffee, crafts and other cooperatives, selling largely through solidarity networks abroad." },
    { id: "solidarity", label: "Solidarity network", x: 680, y: 410, independence: 0.6, autonomous: true, description: "Supporters in Mexico and abroad who buy, visit and publicise. A shield of attention, and a source of income." },
    { id: "cartels", label: "Cartels & paramilitaries", x: 400, y: 470, independence: 0.5, autonomous: true, informal: true, description: "Armed groups and drug cartels fighting over Chiapas. Violence against Zapatista communities rose sharply in the 2020s." },
  ],
  edges: [
    ...CARACOLES.map(([id], i) => link(COMMUNITIES[i]!, id, "mandate", 0.8)),
    ...CARACOLES.map(([id], i) => link(id, COMMUNITIES[i]!, "command", 0.3)),
    ...CARACOLES.map(([id]) => link(id, "ccri", "mandate", 0.3)),
    link("ccri", "ezln", "command", 0.8),
    ...COMMUNITIES.map((c) => link("ezln", c, "check", 0.15)),
    ...CARACOLES.map(([id]) => link("women", id, "check", 0.3)),
    ...CARACOLES.map(([id]) => link(id, "services", "command", 0.2)),
    ...COMMUNITIES.map((c) => link(c, "coops", "mandate", 0.15)),
    link("solidarity", "coops", "mandate", 0.3),
    link("solidarity", "mexico", "check", 0.1),
    link("mexico", "army", "command", 1),
    ...COMMUNITIES.map((c) => link("army", c, "check", 0.3)),
    ...CARACOLES.map(([id]) => link("ezln", id, "command", 0.3, true)),
    link("cartels", "com-realidad", "command", 0.5, true),
    link("cartels", "com-garrucha", "command", 0.4, true),
    link("cartels", "com-morelia", "command", 0.4, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const ok = CARACOLES.filter(([id]) => view.health(id) === "ok").length;
    out.push({ level: ok >= 4 ? "ok" : ok >= 2 ? "warn" : "bad", title: `${ok} of 5 caracoles`, why: "Caracol assemblies still coordinating their communities' schools, clinics and justice." });
    const ccri = view.health("ccri");
    out.push(
      ccri === "captured"
        ? { level: "bad", title: "Command turned", why: "The armed command no longer obeys the communities." }
        : ccri === "down"
          ? { level: "warn", title: "No command", why: "The communities keep governing themselves, but no one coordinates their defence." }
          : { level: "ok", title: "Lead by obeying", why: "The armed command answers to the communities ('mandar obedeciendo')." },
    );
    return out;
  },
  record: {
    Topology: "Self-governing indigenous communities in Chiapas, grouped around caracoles (5 from 2003, 12 since 2019), with an armed command meant to obey them. All of it sits inside Mexico, without seeking a state of its own.",
    "Source of legitimacy": "Community assemblies of mostly Tzeltal, Tzotzil, Chol and Tojolabal Maya people, and the 1994 uprising's demands for land, dignity and autonomy.",
    "Flow of authority": "Bottom-up. Communities decide in assemblies, delegates carry decisions up, and posts rotate so no one becomes a career politician. In 2023 the movement dissolved its regional 'good government' councils and moved authority further down, to each community.",
    "Veto points": "Community assemblies, which can recall delegates, and women's commissions. The armed command does not formally govern.",
    "Correction loop": "Rotation, recall and public accounting in assemblies. The 2023 restructuring was itself a self-criticism of councils that had become too distant.",
    "Single points of failure": "The surrounding state, army and cartels. Autonomy depends on not being attacked, on solidarity income, and on young people choosing to stay.",
    Strengths: "Over 30 years of self-government without the state's money. Capture is hard because no post lasts and no one is paid to hold power.",
    "Drift tendency": "Toward smaller and more local units, under pressure from violence, migration and the slowness of governing by assembly. Population estimates vary widely, from tens of thousands to a few hundred thousand.",
  },
  lesson: "Rotating every post stops capture from within, but a movement surrounded by a state, an army and cartels stays small and exposed.",
};
