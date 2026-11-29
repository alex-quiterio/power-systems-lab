import type { LessonAction } from "./lessons.ts";
import type { RefKey } from "./references.ts";

/** One kind of power, with an example from the lab's systems and an experiment that shows it. */
export interface PowerForm {
  id: string;
  name: string;
  /** One-line definition. */
  short: string;
  example: string;
  action?: LessonAction;
}

/** A way of sorting power into kinds, answering one question. */
export interface PowerFamily {
  id: string;
  question: string;
  title: string;
  intro: string;
  forms: PowerForm[];
  refs: RefKey[];
}

export const POWER_FAMILIES: PowerFamily[] = [
  {
    id: "travels",
    question: "How does power travel?",
    title: "Command, mandate, check, and the informal",
    intro: "The lab draws every system with three kinds of link, plus a fourth layer that the formal design leaves out. Every experiment on the other pages is built from these.",
    forms: [
      {
        id: "command",
        name: "Command",
        short: "Orders flow down. One node can direct another, and usually dismiss it.",
        example: "North Korea's leader commands the party, the state, the army and the secret police, each through its own chain.",
        action: { kind: "strike", label: "Capture North Korea's leader", system: "nk", captured: ["leader"] },
      },
      {
        id: "mandate",
        name: "Mandate",
        short: "Legitimacy flows up. A node's authority comes from the people or bodies that chose it.",
        example: "US states give the House its seats and choose the President through the Electoral College. Capturing the four largest still leaves Congress able to pass laws.",
        action: { kind: "strike", label: "Capture the 4 largest US states", system: "us", captured: ["CA", "TX", "FL", "NY"] },
      },
      {
        id: "check",
        name: "Check",
        short: "One node can block, review or sanction another, without commanding it.",
        example: "Congress and the courts can block a US President. They protect only while people use them: at 30% the agencies follow a captured President.",
        action: { kind: "strike", label: "Captured President, checks at 30%", system: "us", captured: ["pres"], norm: 0.3 },
      },
      {
        id: "informal",
        name: "Informal power",
        short: "Power that works in practice but not on paper: patronage, party machines, private armies.",
        example: "Switch on informal power in Russia and a captured President takes the oligarchs and private armies, and then the courts and the Duma.",
        action: { kind: "strike", label: "Capture Russia's President, informal on", system: "ru", captured: ["pres"], informal: true },
      },
    ],
    refs: ["helmke2004"],
  },
  {
    id: "sources",
    question: "Where does power come from?",
    title: "Four sources: ideas, money, force and rule",
    intro: "The sociologist Michael Mann traced all social power to four sources: ideological, economic, military and political. Rulers who hold several at once are the hardest to remove. Coups happen when one source turns on the others.",
    forms: [
      {
        id: "ideological",
        name: "Ideological",
        short: "The power of meaning: beliefs, religion, and the right to say what is true and right.",
        example: "Iran's Guardian Council, six clerics and six jurists, can veto laws as un-Islamic and bar candidates from elections.",
        action: { kind: "strike", label: "Capture Iran's Guardian Council", system: "ir", captured: ["gc"] },
      },
      {
        id: "economic",
        name: "Economic",
        short: "Control over production, money and trade, and the jobs and favours they buy.",
        example: "Russia's oligarchs and the business empire of Iran's Revolutionary Guards turn money into political loyalty.",
        action: { kind: "strike", label: "Capture Russia's oligarchs, informal on", system: "ru", captured: ["oligarchs"], informal: true },
      },
      {
        id: "military",
        name: "Military",
        short: "Organised force: armies, police and militias, and the threat of using them.",
        example: "Myanmar's army seized power in February 2021 and runs the state through its Commander-in-Chief.",
        action: { kind: "strike", label: "Capture Myanmar's army chief", system: "mm", captured: ["cinc"] },
      },
      {
        id: "political",
        name: "Political",
        short: "Making and enforcing rules over a territory, through courts, parliaments and offices.",
        example: "The EU's Council and Parliament make laws that bind 27 states. Capture the four largest and majority votes are blocked.",
        action: { kind: "strike", label: "Capture the four largest EU states", system: "eu", captured: ["DE", "FR", "IT", "ES"] },
      },
    ],
    refs: ["mann1986"],
  },
  {
    id: "faces",
    question: "How is power used?",
    title: "Three faces: deciding, setting the agenda, shaping wants",
    intro: "Robert Dahl measured power by who wins open decisions. Peter Bachrach and Morton Baratz answered that power also decides what never comes up for decision. Steven Lukes added a third face: shaping what people want, so that conflict never appears.",
    forms: [
      {
        id: "deciding",
        name: "Deciding",
        short: "Winning when there is an open choice: votes, vetoes, rulings.",
        example: "Any one of the UN's five permanent members can veto a binding resolution, however many others vote for it.",
        action: { kind: "strike", label: "Capture Russia's Security Council seat", system: "un", captured: ["ru"] },
      },
      {
        id: "agenda",
        name: "Setting the agenda",
        short: "Deciding what gets decided: keeping issues and candidates off the table.",
        example: "Iran's Guardian Council approves every candidate, so voters choose only among options it allows. It barred most reformists in 2020 and 2024.",
        action: { kind: "strike", label: "Open Iran and read the verdicts", system: "ir" },
      },
      {
        id: "wants",
        name: "Shaping wants",
        short: "Shaping beliefs so people don't want to challenge power at all.",
        example: "Russia's state television and Iran's state broadcaster decide what most people see about their rulers.",
        action: { kind: "strike", label: "Capture Russian state TV", system: "ru", captured: ["tv"] },
      },
    ],
    refs: ["dahl1957", "bachrach1962", "lukes1974"],
  },
  {
    id: "obey",
    question: "Why do people obey?",
    title: "Three kinds of authority: tradition, charisma, rules",
    intro: "Power becomes authority when people accept it as rightful. Max Weber named three grounds for that acceptance. Most systems mix them, and the mix tells you what happens when the person at the top goes.",
    forms: [
      {
        id: "traditional",
        name: "Traditional",
        short: "Obeyed because it has always been so: dynasties, monarchies, custom.",
        example: "North Korea's rulers claim a 'Mount Paektu bloodline' running through three generations of one family. Knock out the leader and nothing below can act.",
        action: { kind: "strike", label: "Knock out North Korea's leader", system: "nk", offline: ["leader"] },
      },
      {
        id: "charismatic",
        name: "Charismatic",
        short: "Obeyed because of who a person is and what they stand for, not their office.",
        example: "Rojava's institutions follow the ideas of Abdullah Öcalan, jailed in Turkey since 1999. Its councils are built so that no single person holds the top.",
        action: { kind: "strike", label: "Knock out Rojava's General Council", system: "rj", offline: ["gc"] },
      },
      {
        id: "legal",
        name: "Legal-rational",
        short: "Obeyed because the rules say so: offices, laws and procedures, whoever fills them.",
        example: "Switzerland's seven-member Federal Council rotates its presidency every year. Capture four councillors and laws still go to referendum.",
        action: { kind: "strike", label: "Capture four Swiss councillors", system: "ch", captured: ["ddps", "fdfa", "fdf", "fdha"] },
      },
    ],
    refs: ["weber1922"],
  },
  {
    id: "states",
    question: "How do states get their way with each other?",
    title: "Hard power and soft power",
    intro: "Joseph Nye split power between states in two. Hard power makes others act through force or payment. Soft power makes them want what you want, through attraction. Most foreign policy uses both.",
    forms: [
      {
        id: "hard",
        name: "Hard power",
        short: "Force and payment: armies, sanctions, aid with conditions.",
        example: "EU sanctions turn economic weight into pressure on other states, but need every member to agree. One captured member stops them.",
        action: { kind: "strike", label: "Capture Hungary", system: "eu", captured: ["HU"] },
      },
      {
        id: "soft",
        name: "Soft power",
        short: "Attraction: a culture, values or a way of life that others admire and want to share.",
        example: "Countries rewrite their own laws to meet the rules for joining the EU, because they want in. Nobody forces them to apply.",
      },
    ],
    refs: ["nye2004"],
  },
];

export interface PowerQuizItem {
  scenario: string;
  /** The family whose forms are the options. */
  family: string;
  /** Id of the right form. */
  answer: string;
  explain: string;
}

export const POWER_QUIZ: PowerQuizItem[] = [
  {
    scenario: "Voters collect 50,000 signatures in 100 days and force a national referendum on a law parliament just passed.",
    family: "travels",
    answer: "check",
    explain: "A check: Swiss voters can't order parliament to do anything, but they can block its laws. That's an optional referendum.",
  },
  {
    scenario: "A party boss who holds no public office decides who gets the top government jobs.",
    family: "travels",
    answer: "informal",
    explain: "Informal power: it appears in no constitution, but the people appointed know who to thank.",
  },
  {
    scenario: "An army chief declares a state of emergency and arrests the elected leaders.",
    family: "sources",
    answer: "military",
    explain: "Military power turned on political power. Myanmar's army did exactly this in February 2021.",
  },
  {
    scenario: "Tycoons fund newspapers and campaigns, and win state contracts in return.",
    family: "sources",
    answer: "economic",
    explain: "Economic power: money buys influence over media and politicians.",
  },
  {
    scenario: "A committee quietly drops a bill before it ever reaches a vote.",
    family: "faces",
    answer: "agenda",
    explain: "Setting the agenda: nobody voted it down, because nobody got to vote. This is the second face of power.",
  },
  {
    scenario: "For decades the only television channels show the leader as wise and the outside world as hostile.",
    family: "faces",
    answer: "wants",
    explain: "Shaping wants, the third face: people who never hear another view rarely demand change.",
  },
  {
    scenario: "A ruler's son takes over, and officials obey him because his family has always ruled.",
    family: "obey",
    answer: "traditional",
    explain: "Traditional authority: the right to rule comes from descent and custom.",
  },
  {
    scenario: "A government that has just lost an election hands over power, because the constitution says so.",
    family: "obey",
    answer: "legal",
    explain: "Legal-rational authority: power belongs to the office and the rules, not to the person holding it.",
  },
  {
    scenario: "Students around the world learn a country's language because they love its films and music.",
    family: "states",
    answer: "soft",
    explain: "Soft power: attraction, not pressure, makes others want what you have.",
  },
  {
    scenario: "A country cuts off a neighbour's gas supply until it changes its policy.",
    family: "states",
    answer: "hard",
    explain: "Hard power: economic pressure used as a weapon.",
  },
];
