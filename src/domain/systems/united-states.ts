import { link, type Health, type HealthView, type PowerNode, type PowerSystem, type Verdict } from "@domain/network";

/** [code, name, population in millions (2020 census), House seats (2020 apportionment)] */
const STATES: Array<[string, string, number, number]> = [
  ["CA", "California", 39.5, 52], ["TX", "Texas", 29.1, 38], ["FL", "Florida", 21.5, 28], ["NY", "New York", 20.2, 26],
  ["PA", "Pennsylvania", 13.0, 17], ["IL", "Illinois", 12.8, 17], ["OH", "Ohio", 11.8, 15], ["GA", "Georgia", 10.7, 14],
  ["NC", "North Carolina", 10.4, 14], ["MI", "Michigan", 10.1, 13], ["NJ", "New Jersey", 9.3, 12], ["VA", "Virginia", 8.6, 11],
  ["WA", "Washington", 7.7, 10], ["AZ", "Arizona", 7.2, 9], ["MA", "Massachusetts", 7.0, 9], ["TN", "Tennessee", 6.9, 9],
  ["IN", "Indiana", 6.8, 9], ["MD", "Maryland", 6.2, 8], ["MO", "Missouri", 6.2, 8], ["WI", "Wisconsin", 5.9, 8],
  ["CO", "Colorado", 5.8, 8], ["MN", "Minnesota", 5.7, 8], ["SC", "South Carolina", 5.1, 7], ["AL", "Alabama", 5.0, 7],
  ["LA", "Louisiana", 4.7, 6], ["KY", "Kentucky", 4.5, 6], ["OR", "Oregon", 4.2, 6], ["OK", "Oklahoma", 4.0, 5],
  ["CT", "Connecticut", 3.6, 5], ["UT", "Utah", 3.3, 4], ["IA", "Iowa", 3.2, 4], ["NV", "Nevada", 3.1, 4],
  ["AR", "Arkansas", 3.0, 4], ["MS", "Mississippi", 3.0, 4], ["KS", "Kansas", 2.9, 4], ["NM", "New Mexico", 2.1, 3],
  ["NE", "Nebraska", 2.0, 3], ["ID", "Idaho", 1.8, 2], ["WV", "West Virginia", 1.8, 2], ["HI", "Hawaii", 1.5, 2],
  ["NH", "New Hampshire", 1.4, 2], ["ME", "Maine", 1.4, 2], ["RI", "Rhode Island", 1.1, 2], ["MT", "Montana", 1.1, 2],
  ["DE", "Delaware", 1.0, 1], ["SD", "South Dakota", 0.9, 1], ["ND", "North Dakota", 0.8, 1], ["AK", "Alaska", 0.7, 1],
  ["DC", "District of Columbia", 0.7, 0], ["VT", "Vermont", 0.6, 1], ["WY", "Wyoming", 0.6, 1],
];
const isDC = (code: string) => code === "DC";
const electoralVotes = (code: string, seats: number) => (isDC(code) ? 3 : seats + 2);
const SEATS = new Map(STATES.map(([c, , , s]) => [c, s]));
const STATE_CODES = STATES.filter(([c]) => !isDC(c)).map(([c]) => c);
/** Total mandate weight each chamber receives, matching the other systems' scale. */
const MANDATE = 1.5;
const PER_ROW = 13;

const stateNodes: PowerNode[] = STATES.map(([code, name, pop, seats], i) => {
  const ev = electoralVotes(code, seats);
  return {
    id: code,
    label: code,
    name,
    x: 60 + (i % PER_ROW) * 57,
    y: 285 + Math.floor(i / PER_ROW) * 52,
    radius: Math.round(5 + 9 * Math.sqrt(pop / 39.5)),
    independence: 0.5,
    autonomous: true,
    description: isDC(code)
      ? "The federal capital. 3 electoral votes, but no senators and only a non-voting House delegate."
      : `About ${pop} million people. ${seats} House seat${seats === 1 ? "" : "s"}, 2 senators, ${ev} electoral votes. Has its own governor, legislature and courts.`,
  };
});

const health = (view: HealthView, ids: string[]) => ids.filter((id) => view.health(id) === "ok");
const down = (h: Health) => (h === "captured" ? "captured" : "down");

export const unitedStates: PowerSystem = {
  key: "us",
  name: "United States",
  shortName: "United States",
  rows: [[285, "States, by population"]],
  nodes: [
    { id: "house", label: "House", x: 150, y: 60, independence: 0.3, core: true, description: "435 members elected every 2 years, seats shared out by state population. Starts spending bills and can impeach." },
    { id: "senate", label: "Senate", x: 300, y: 60, independence: 0.3, core: true, description: "100 members, 2 per state whatever its size, 6-year terms. Confirms judges and officials, tries impeachments." },
    { id: "pres", label: "President", x: 510, y: 60, independence: 0.3, core: true, description: "Chosen by 538 electoral votes, 270 to win. Runs the executive branch, commands the military, and can veto bills." },
    { id: "court", label: "Supreme Court", x: 690, y: 60, independence: 0.6, description: "9 justices with life tenure. Can strike down laws and executive acts." },
    { id: "press", label: "Free press", x: 90, y: 175, independence: 0.5, autonomous: true, description: "Not a branch, but it exposes abuse. Protected by the First Amendment." },
    { id: "agencies", label: "Federal agencies", x: 420, y: 175, independence: 0.2, description: "About 2 million civil servants who carry out federal law. They can't order state governments to enforce it (the anti-commandeering rule)." },
    { id: "mil", label: "Military", x: 620, y: 175, independence: 0.4, description: "Its officers swear an oath to the Constitution, not to a person." },
    ...stateNodes,
    { id: "party", label: "Party machine", x: 270, y: 175, independence: 0.5, autonomous: true, informal: true, description: "Not in the Constitution. When one party holds every branch, separate checks can act as one team." },
  ],
  edges: [
    ...STATES.filter(([c]) => !isDC(c)).map(([c, , , seats]) => link(c, "house", "mandate", (MANDATE * seats) / 435)),
    ...STATE_CODES.map((c) => link(c, "senate", "mandate", (MANDATE * 2) / 100)),
    ...STATES.map(([c, , , seats]) => link(c, "pres", "mandate", (MANDATE * electoralVotes(c, seats)) / 538)),
    link("pres", "agencies", "command", 1),
    link("pres", "mil", "command", 1),
    link("house", "agencies", "check", 0.4),
    link("senate", "agencies", "check", 0.3),
    link("house", "mil", "check", 0.3),
    link("court", "pres", "check", 0.6),
    link("court", "house", "check", 0.4),
    link("court", "senate", "check", 0.4),
    link("court", "agencies", "check", 0.5),
    link("house", "pres", "check", 0.4),
    link("senate", "pres", "check", 0.4),
    link("senate", "court", "check", 0.3),
    link("pres", "court", "mandate", 0.3),
    link("senate", "court", "mandate", 0.3),
    link("pres", "house", "check", 0.2),
    link("press", "pres", "check", 0.3),
    link("press", "house", "check", 0.2),
    link("press", "senate", "check", 0.2),
    link("party", "house", "command", 0.9, true),
    link("party", "senate", "command", 0.9, true),
    link("party", "pres", "command", 0.9, true),
    link("party", "court", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const okStates = health(view, STATE_CODES);
    const seats = okStates.reduce((s, c) => s + SEATS.get(c)!, 0);
    const senators = okStates.length * 2;
    const house = view.health("house");
    const senate = view.health("senate");
    const pres = view.health("pres");
    if (house !== "ok" || senate !== "ok") {
      const [name, h] = house !== "ok" ? ["House", house] : ["Senate", senate];
      out.push({ level: "bad", title: "Blocked", why: `Federal laws need both houses. The ${name} is ${down(h)}.` });
    } else if (seats < 218) {
      out.push({ level: "bad", title: "No House majority", why: `Healthy delegations hold only ${seats} of 435 seats. A bill needs 218.` });
    } else if (senators < 51) {
      out.push({ level: "bad", title: "No Senate majority", why: `Only ${senators} healthy senators. A bill needs 51, or 60 to break a filibuster.` });
    } else if (pres !== "ok") {
      out.push(
        seats >= 290 && senators >= 67
          ? { level: "warn", title: "Override only", why: `The President is ${down(pres)}. Laws need two-thirds of both houses: 290 seats and 67 senators, which are still available.` }
          : { level: "bad", title: "Vetoed", why: `The President is ${down(pres)}, and an override needs 290 House seats and 67 senators. Only ${seats} and ${senators} are healthy.` },
      );
    } else {
      out.push({ level: "ok", title: "Working", why: `${seats} House seats and ${senators} senators available: a bill needs 218 and 51, or 60 to break a filibuster.` });
    }
    out.push(
      okStates.length >= 38
        ? { level: "ok", title: `${okStates.length} of 50 states`, why: "An amendment needs 38 states to ratify, so the Constitution can still change." }
        : { level: "bad", title: "Amendments locked", why: `Only ${okStates.length} states are healthy. 38 must ratify, so any 13 states can block a change.` },
    );
    out.push(
      view.health("court") === "ok"
        ? { level: "ok", title: "Reviewable", why: "Courts can still strike down unlawful acts." }
        : { level: "warn", title: "Unchecked", why: "With the Supreme Court gone, nothing stops an unconstitutional law." },
    );
    return out;
  },
  record: {
    Topology: "A layered federation: three co-equal branches at the top, and 50 states with their own governors, legislatures and courts. The federal government can't take over their powers.",
    "Source of legitimacy": "The Constitution (1787) and elections on fixed calendars. Each state's voters feed the House by population, the Senate equally (2 per state), and the President through 538 electoral votes.",
    "Flow of authority": "Mandates flow up from states, law flows down through Congress and agencies, and checks run sideways between the branches.",
    "Veto points": "Many: 218 of 435 House seats, 51 senators (60 to break a filibuster), the presidential veto (overridden by two-thirds of both houses), the courts, and 13 states, enough to block any amendment.",
    "Correction loop": "Elections every 2, 4 and 6 years, impeachment, judicial review. Federalism lets states try policies before they spread.",
    "Single points of failure": "The President commands agencies and the military directly, and the checks only work if others choose to use them. Small states carry outsized weight: Wyoming's 0.6 million people get the same 2 senators as California's 39.5 million.",
    Strengths: "Mistakes are slow to entrench, power has changed hands peacefully for over two centuries, and states can experiment locally.",
    "Drift tendency": "Power builds up in the executive through emergency powers and executive orders. Gridlock in Congress shifts more power to the President and the courts. Polarisation weakens the willingness to check one's own side.",
  },
  lesson: "Checks are only as strong as the willingness of the people in them to use them.",
};
