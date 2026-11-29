import { link, type PowerSystem, type Verdict } from "@domain/network";

const bloc = "A bloc of member states. Sovereign: they enforce or ignore decisions themselves.";
const veto = "Permanent member with a veto.";
const P5 = ["cn", "fr", "ru", "uk", "usa"];
const BLOCS = ["m1", "m2", "m3", "m4"];

export const unCharter: PowerSystem = {
  key: "un",
  name: "UN Charter system",
  shortName: "UN Charter",
  rows: [
    [30, "Security Council"],
    [450, "Member states"],
  ],
  nodes: [
    { id: "cn", label: "China", x: 150, y: 70, independence: 0.6, autonomous: true, core: true, description: veto },
    { id: "fr", label: "France", x: 260, y: 70, independence: 0.6, autonomous: true, core: true, description: veto },
    { id: "ru", label: "Russia", x: 370, y: 70, independence: 0.6, autonomous: true, core: true, description: `${veto} Has cast the most vetoes since 1946.` },
    { id: "uk", label: "UK", x: 480, y: 70, independence: 0.6, autonomous: true, core: true, description: veto },
    { id: "usa", label: "US", x: 590, y: 70, independence: 0.6, autonomous: true, core: true, description: `${veto} Also the largest funder.` },
    { id: "e10", label: "10 elected", x: 710, y: 70, independence: 0.4, core: true, description: "Ten members elected for 2-year terms. A resolution needs 9 of 15 votes." },
    { id: "ga", label: "General Assembly", x: 160, y: 210, independence: 0.4, description: "All 193 states, one vote each. Its resolutions are recommendations, except on budget." },
    { id: "sg", label: "Secretary-General", x: 400, y: 210, independence: 0.3, description: "Runs the Secretariat. Nominated by the Security Council, appointed by the Assembly." },
    { id: "icj", label: "Court of Justice", x: 640, y: 210, independence: 0.5, description: "The ICJ rules on disputes between states that accept its jurisdiction. It has no police." },
    { id: "pk", label: "Peacekeeping", x: 170, y: 330, independence: 0.2, description: "About 60,000 personnel, mandated only by the Security Council." },
    { id: "who", label: "WHO", x: 330, y: 330, independence: 0.3, description: "A specialised agency with its own assembly of member states." },
    { id: "hum", label: "Aid agencies", x: 480, y: 330, independence: 0.3, description: "UNHCR, WFP, UNICEF. Mostly funded by voluntary contributions." },
    { id: "sanc", label: "Sanctions", x: 630, y: 330, independence: 0.2, description: "Binding under Chapter VII. Every member must enforce them." },
    { id: "m1", label: "Africa", x: 160, y: 450, independence: 0.7, autonomous: true, description: bloc },
    { id: "m2", label: "Asia-Pacific", x: 320, y: 450, independence: 0.7, autonomous: true, description: bloc },
    { id: "m3", label: "Americas", x: 480, y: 450, independence: 0.7, autonomous: true, description: bloc },
    { id: "m4", label: "Europe & other", x: 640, y: 450, independence: 0.7, autonomous: true, description: bloc },
  ],
  edges: [
    ...BLOCS.map((m) => link(m, "ga", "mandate", 0.5)),
    ...BLOCS.map((m) => link(m, "e10", "mandate", 0.3)),
    ...P5.map((p) => link(p, "pk", "command", 0.2)),
    link("e10", "pk", "command", 0.3),
    ...P5.map((p) => link(p, "sanc", "command", 0.2)),
    link("e10", "sanc", "command", 0.3),
    link("ga", "sg", "mandate", 0.5),
    ...["usa", "ru", "cn"].map((p) => link(p, "sg", "check", 0.1)),
    link("sg", "pk", "command", 0.4),
    link("sg", "hum", "command", 0.3),
    ...BLOCS.map((m) => link(m, "who", "mandate", 0.3)),
    link("m1", "hum", "mandate", 0.2),
    link("m4", "hum", "mandate", 0.3),
    ...BLOCS.map((m) => link("sanc", m, "command", 0.3)),
    link("ga", "icj", "mandate", 0.3),
    ...BLOCS.map((m) => link("icj", m, "check", 0.2)),
    link("usa", "who", "command", 0.5, true),
    link("usa", "hum", "command", 0.6, true),
    link("cn", "who", "command", 0.3, true),
    link("usa", "ga", "command", 0.3, true),
    link("cn", "ga", "command", 0.3, true),
  ],
  decide(view) {
    const out: Verdict[] = [];
    const blocked = P5.filter((id) => view.health(id) !== "ok");
    if (blocked.length) {
      const names = blocked.map((id) => view.node(id).label).join(", ");
      out.push({ level: "bad", title: "Vetoed", why: `${names} can block any binding resolution. One permanent member is enough.` });
    } else if (view.health("e10") !== "ok") {
      out.push({ level: "bad", title: "Blocked", why: "Without the elected members there are only 5 votes. A resolution needs 9." });
    } else {
      out.push({ level: "ok", title: "Working", why: "Binding action needs 9 of 15 votes and no veto." });
    }
    out.push(
      view.health("ga") === "ok"
        ? { level: "ok", title: "Can recommend", why: "The General Assembly can still pass resolutions, but they don't bind." }
        : { level: "bad", title: "Silent", why: "The General Assembly is down." },
    );
    return out;
  },
  record: {
    Topology: "A web of 193 sovereign states around a small privileged core: the Security Council's 5 permanent members with a veto, plus 10 elected members.",
    "Source of legitimacy": "Consent to a treaty, the Charter signed in 1945. Every state is equal in the Assembly; in the Council, great powers keep their 1945 bargain.",
    "Flow of authority": "States delegate upward but keep their sovereignty. Only Security Council decisions under Chapter VII bind them, and enforcement still depends on states doing it.",
    "Veto points": "Each of the five permanent members. Amending the Charter also needs all five to ratify (Article 108).",
    "Correction loop": "Weak. The Assembly's 1950 'Uniting for Peace' resolution lets it recommend action when the Council is deadlocked, and since 2022 every veto triggers an Assembly debate.",
    "Single points of failure": "Any one permanent member can paralyse the security function, as with repeated vetoes on Syria and Russia's veto on Ukraine in 2022. Concentrated funding lets the biggest donors starve agencies.",
    Strengths: "A universal forum, and no state can be outvoted into a war it opposes. It has lasted 80 years, far longer than the League of Nations, and its technical agencies keep working when the Council is stuck.",
    "Drift tendency": "Ossification. The 1945 balance of power is frozen into the veto, and reform needs the consent of the states that benefit from it.",
  },
  lesson: "A veto doesn't spread corruption. It spreads paralysis.",
};
