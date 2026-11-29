import type { SystemKey } from "@domain/network";

export type TermKey =
  | "personalist"
  | "one-party"
  | "electoral-autocracy"
  | "dominant-party"
  | "parliamentary"
  | "presidential"
  | "constitutional-monarchy"
  | "unitary"
  | "federation"
  | "supranational"
  | "intergovernmental"
  | "democratic-confederalism"
  | "stateless-nation"
  | "theocracy"
  | "hybrid-regime"
  | "autonomism"
  | "military-junta"
  | "directorial"
  | "direct-democracy";

export const TERMS: Record<TermKey, { term: string; definition: string }> = {
  personalist: { term: "Personalist dictatorship", definition: "Power rests on one person, often with their family, rather than on a party or institution. Loyalty to the ruler matters more than rules." },
  "one-party": { term: "One-party state", definition: "A single party is the only one allowed to rule. It runs the state from inside, with a party committee in every ministry, province and large firm." },
  "electoral-autocracy": { term: "Electoral autocracy", definition: "Elections are held, but they are not free or fair: real rivals are barred, the media are controlled, and results are managed." },
  "dominant-party": { term: "Dominant-party democracy", definition: "Elections are free and the opposition is legal, but one party wins almost every time, so the real contests happen inside it." },
  parliamentary: { term: "Parliamentary system", definition: "The government comes from the legislature and answers to it. It falls if it loses a confidence vote." },
  presidential: { term: "Presidential system", definition: "A separately elected president heads the government for a fixed term and can't be removed by a confidence vote, only by impeachment." },
  "constitutional-monarchy": { term: "Constitutional monarchy", definition: "A hereditary monarch is head of state but has little or no political power. Elected politicians govern." },
  unitary: { term: "Unitary state", definition: "The central government holds sovereign power. Regions have only the powers the centre chooses to delegate, and it can take them back." },
  federation: { term: "Federation", definition: "The constitution splits power between a central government and regions, and the centre can't abolish the regions or their powers on its own." },
  supranational: { term: "Supranational", definition: "Members are bound by decisions taken by majority in shared institutions, and shared law overrides national law." },
  intergovernmental: { term: "Intergovernmental", definition: "States cooperate, but binding decisions need their consent, and they enforce them themselves." },
  "democratic-confederalism": { term: "Democratic confederalism", definition: "Self-government through federated local assemblies instead of a nation-state. Developed by Abdullah Öcalan from Murray Bookchin's ideas." },
  theocracy: { term: "Theocracy", definition: "Religious authorities hold supreme political power, and the law is justified by religious doctrine." },
  "hybrid-regime": { term: "Hybrid regime", definition: "Real elections and some competition coexist with unelected bodies or abuses that keep the rulers from being removed." },
  directorial: { term: "Directorial system", definition: "The executive is a council of equals elected by parliament for a fixed term, with no single head of government." },
  "direct-democracy": { term: "Direct democracy", definition: "Voters decide laws and constitutional changes themselves through referendums and citizens' initiatives, not only by electing representatives." },
  "military-junta": { term: "Military junta", definition: "A committee of military officers rules after taking power by force, usually claiming to restore order before handing it back." },
  autonomism: { term: "Autonomous self-government", definition: "Communities run their own schools, clinics, justice and land outside the state's institutions, without seeking a state of their own." },
  "stateless-nation": { term: "Stateless nation", definition: "A people with a shared identity and political claims but no state of its own, living under one or more other states." },
};

/** What kind of system each one is: a short label and the terms that define it. */
export const SYSTEM_TYPES: Record<SystemKey, { label: string; terms: TermKey[] }> = {
  nk: { label: "Hereditary personalist dictatorship", terms: ["personalist", "one-party", "unitary"] },
  cn: { label: "One-party state", terms: ["one-party", "unitary"] },
  vn: { label: "One-party state with collective leadership", terms: ["one-party", "unitary"] },
  ru: { label: "Electoral autocracy, federal on paper", terms: ["electoral-autocracy", "federation"] },
  jp: { label: "Parliamentary democracy with a dominant party", terms: ["parliamentary", "dominant-party", "constitutional-monarchy", "unitary"] },
  in: { label: "Parliamentary federal republic", terms: ["parliamentary", "federation"] },
  ch: { label: "Directorial federation with direct democracy", terms: ["directorial", "direct-democracy", "federation"] },
  ca: { label: "Parliamentary federation under a monarchy", terms: ["parliamentary", "constitutional-monarchy", "federation"] },
  us: { label: "Presidential federal republic", terms: ["presidential", "federation"] },
  eu: { label: "Supranational union", terms: ["supranational", "intergovernmental"] },
  un: { label: "Intergovernmental organisation", terms: ["intergovernmental"] },
  al: { label: "Intergovernmental league of states", terms: ["intergovernmental"] },
  au: { label: "Intergovernmental continental union", terms: ["intergovernmental"] },
  rj: { label: "Democratic confederalism", terms: ["democratic-confederalism", "federation"] },
  kd: { label: "Stateless nation", terms: ["stateless-nation"] },
  mm: { label: "Military junta in a civil war", terms: ["military-junta", "unitary"] },
  ir: { label: "Theocratic republic, a hybrid regime", terms: ["theocracy", "hybrid-regime", "unitary"] },
  zp: { label: "Indigenous autonomous self-government", terms: ["autonomism"] },
};
