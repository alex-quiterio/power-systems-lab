import type { SystemKey } from "@domain/network";
import type { Forces } from "@domain/drift";
import type { CrisisKey, Loop } from "@domain/feedback";
import type { RefKey } from "./references.ts";

export type LessonAction =
  | { kind: "strike"; label: string; system: SystemKey; captured?: string[]; offline?: string[]; norm?: number; informal?: boolean; /** Also rank every node's weakness. */ rank?: boolean }
  | { kind: "path"; label: string; path: string }
  | { kind: "drift"; label: string; system: SystemKey; forces?: Partial<Forces> }
  | { kind: "feedback"; label: string; system: SystemKey; crisis?: CrisisKey; loop?: Partial<Loop> };

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  /** Paragraphs: the mechanism, the evidence, the limits. */
  detail: string[];
  systems: SystemKey[];
  actions: LessonAction[];
  /** Works in the literature that develop or test the idea. */
  refs: RefKey[];
}

export const LESSONS: Lesson[] = [
  {
    id: "paths",
    title: "Count the paths to the top",
    summary: "If every chain of command meets at one node, capturing that node captures the whole.",
    detail: [
      "In North Korea the party, the state, the army and the secret police each run their own chain, and they meet only at the Supreme Leader. That protects the leader from any one chain turning on him. It also means whoever holds the apex holds everything below it.",
      "Count how many independent routes authority can take to reach a node. A North Korean province gets orders from four chains, but all four start with the same person. A US state gets no orders from Washington's chain of command at all: its government answers to its own voters.",
      "A single point of failure isn't always a person. It can be a channel. In North Korea's 1990s famine, reports moving up the chain understated the crisis, so the one node that could act didn't see it.",
    ],
    systems: ["nk", "cn", "us"],
    actions: [
      { kind: "strike", label: "Capture North Korea's leader", system: "nk", captured: ["leader"] },
      { kind: "strike", label: "Capture the US President", system: "us", captured: ["pres"] },
    ],
    refs: ["geddes2018", "svolik2012", "albert2000"],
  },
  {
    id: "willing",
    title: "Checks need people willing to use them",
    summary: "The same wiring holds or fails depending on whether the people inside use their powers.",
    detail: [
      "A check is a power someone could use: a court ruling, an impeachment, a budget refusal. It only works if the person holding it acts, often against their own side. James Madison's answer in Federalist 51 was that 'ambition must be made to counteract ambition'.",
      "The 'Checks actually used' slider scales every check and mandate in the model without changing the wiring. At 100%, a captured US President takes only the military, which he commands directly. Below about 45%, the federal agencies follow, because Congress and the courts no longer push back.",
      "The limit: real checks also have formal teeth that work even when unpopular, such as court orders that officials obey out of habit. The slider bundles all of that into one number.",
    ],
    systems: ["us", "ca", "in"],
    actions: [
      { kind: "strike", label: "Captured President, checks at 100%", system: "us", captured: ["pres"], norm: 1 },
      { kind: "strike", label: "Same, checks at 30%", system: "us", captured: ["pres"], norm: 0.3 },
    ],
    refs: ["madison1788", "levitsky2018", "helmke2004"],
  },
  {
    id: "veto",
    title: "A veto spreads paralysis, not corruption",
    summary: "Capturing a veto holder doesn't corrupt what's below it. It stops the whole body from acting.",
    detail: [
      "The five permanent members of the UN Security Council can each block any binding resolution. Capture one and nothing below it changes hands: peacekeeping, sanctions and agencies keep their orders. The Council simply can't make new ones.",
      "The veto was the price of keeping great powers inside. The League of Nations failed partly because major powers left it or never joined. The cost shows in Council deadlock over Syria from 2011 and Ukraine in 2022.",
      "The same logic applies anywhere unanimity rules: EU foreign policy, Charter amendments, and consensus bodies like ASEAN. Every member becomes a node that can stop decisions alone.",
    ],
    systems: ["un", "eu"],
    actions: [
      { kind: "strike", label: "Capture Russia's Security Council seat", system: "un", captured: ["ru"] },
      { kind: "path", label: "Compare the EU and the UN", path: "unions" },
    ],
    refs: ["tsebelis2002", "scharpf1988"],
  },
  {
    id: "informal",
    title: "Map informal power too",
    summary: "Organisation charts show the formal wiring. Parties, families, armies and money often run alongside it.",
    detail: [
      "Rojava's formal design runs bottom-up, from communes to councils. Critics point to party cadres and the military steering it from behind. Switch on informal power and those links appear, and with checks weakened, capturing the party reaches the top councils.",
      "Every system here has an informal layer: party machines in the US, India and Japan, oligarchs and private armies in Russia, patronage in China, the Revolutionary Guards' businesses in Iran, cartels in Chiapas, China's pull in Myanmar.",
      "A model that only shows the formal chart will overestimate how decentralised a system is and underestimate how fast a capture can spread.",
    ],
    systems: ["rj", "jp", "ru"],
    actions: [{ kind: "strike", label: "Capture Rojava's party, informal on, checks at 40%", system: "rj", captured: ["pyd"], informal: true, norm: 0.4 }],
    refs: ["helmke2004", "bdm2003"],
  },
  {
    id: "wiring",
    title: "Follow the wiring, not the constitution",
    summary: "Russia's constitution describes a federation with checks. The real wiring runs through one office.",
    detail: [
      "On paper Russia has a parliament, a Constitutional Court, elected governors and a Federation Council. In practice the Presidential Administration steers parliament, courts and state TV.",
      "With informal power off, capturing the President doesn't reach the Duma. With it on, the Duma, courts and TV fall with him. The constitution didn't change; the map did.",
      "The test for any formal check is whether it has an independent source of power: its own voters, life tenure, its own budget. A check whose members are picked and replaceable by the person it checks is decoration.",
    ],
    systems: ["ru", "ir"],
    actions: [
      { kind: "strike", label: "Capture the President, formal view", system: "ru", captured: ["pres"] },
      { kind: "strike", label: "Same, with informal power", system: "ru", captured: ["pres"], informal: true },
    ],
    refs: ["levitsky2010", "schedler2006", "ginsburg2014"],
  },
  {
    id: "succession",
    title: "Succession tests the institutions",
    summary: "What happens when the top disappears shows whether rules or people hold the system together.",
    detail: [
      "North Korea has passed power within one family twice. Nothing else can decide, so knocking out the leader freezes the model.",
      "China's Standing Committee, Vietnam's Central Committee and Iran's Assembly of Experts can each name a successor. Iran chose its second Supreme Leader the day after the first died in 1989. Vietnam elected a new party chief within weeks of Nguyễn Phú Trọng's death in 2024.",
      "Democracies make succession routine: a confidence vote, a fixed election date. Russia sits in between: a constitutional rule exists, but power runs through one person.",
    ],
    systems: ["nk", "cn", "vn", "ir"],
    actions: [
      { kind: "path", label: "Compare North Korea and China", path: "dynasty" },
      { kind: "strike", label: "Knock out Iran's Supreme Leader", system: "ir", offline: ["leader"] },
    ],
    refs: ["svolik2012", "geddes2018"],
  },
  {
    id: "referees",
    title: "Guard the referees",
    summary: "Elections, courts and investigators are how a system corrects its government. Capture them and correction stops.",
    detail: [
      "Voters can only remove a government if the election is fairly run. Courts can only stop abuse if judges are independent. Investigators can only expose corruption if they aren't pointed at the opposition.",
      "In India the government holds a majority on the panel that has picked election commissioners since 2023, and the Supreme Court called the CBI investigators a 'caged parrot' in 2013. Capture the Election Commission in the model and the correction loop is flagged as compromised.",
      "The pattern recurs: Hungary's and Poland's court changes in the 2010s, and the Guardian Council in Iran, which vets every candidate.",
    ],
    systems: ["in", "ca", "ir"],
    actions: [{ kind: "strike", label: "Capture India's Election Commission", system: "in", captured: ["ec"] }],
    refs: ["levitsky2018", "levitsky2010"],
  },
  {
    id: "rulebooks",
    title: "One system can run two rulebooks",
    summary: "The EU passes most laws by majority, which dilutes any one state, but keeps unanimity where every state has a veto.",
    detail: [
      "A qualified majority needs 15 of 27 states holding 65% of the population. Germany alone is 18.6%, so no single state can block a law. A blocking minority needs at least 4 states with 35%.",
      "Sanctions, foreign policy, tax and treaty changes still need unanimity. That is how Hungary repeatedly held up aid to Ukraine.",
      "The design is a bargain: pool power where states trust each other, keep a veto where sovereignty matters most. It also shows where reform pressure goes, toward moving more areas to majority voting.",
    ],
    systems: ["eu"],
    actions: [
      { kind: "strike", label: "Capture Hungary", system: "eu", captured: ["HU"] },
      { kind: "strike", label: "Capture the four largest states", system: "eu", captured: ["DE", "FR", "IT", "ES"] },
    ],
    refs: ["moravcsik1998", "scharpf1988", "tsebelis2002"],
  },
  {
    id: "nocentre",
    title: "No centre, no decapitation, no unity",
    summary: "A nation without a capital can't be beheaded, but its factions can be played against each other.",
    detail: [
      "The Kurds live across Turkey, Iran, Iraq and Syria with no shared institution. There is no top node to capture, which helped the movement survive a century of repression.",
      "The same fragmentation lets outside states back one faction against another: Turkey's ties to the KDP, Iran's to the PUK. The two fought a civil war in 1994–98.",
      "Compare Rojava, a single Kurdish-led administration: it can act as one government, and it has a top that can be captured.",
    ],
    systems: ["kd", "rj"],
    actions: [
      { kind: "strike", label: "Capture the PUK", system: "kd", captured: ["puk"] },
      { kind: "path", label: "Compare the Kurds and Rojava", path: "partwhole" },
    ],
    refs: ["scott2009", "ocalan2011"],
  },
  {
    id: "blueprint",
    title: "Same blueprint, different wiring",
    summary: "Vietnam copies China's party-state but spreads the top jobs, so one capture can't take it all.",
    detail: [
      "Both are Leninist party-states with growth-first economics and party control of the army.",
      "In Vietnam the Central Committee elects the party chief and has overruled the Politburo, and the four top jobs have usually gone to four people. In China the General Secretary has also been President and military chair since 2013, and has dominated the Standing Committee.",
      "In the model, capturing the top takes 95% of China and under 10% of Vietnam. Small differences in who appoints whom decide how far a capture spreads.",
    ],
    systems: ["cn", "vn"],
    actions: [{ kind: "path", label: "Compare China and Vietnam", path: "blueprint" }],
    refs: ["malesky2011", "svolik2012"],
  },
  {
    id: "turnover",
    title: "Elections without turnover",
    summary: "Free elections don't guarantee that power changes hands. When one party dominates, the real checks move inside it.",
    detail: [
      "Japan's Liberal Democratic Party has governed for all but about four years since 1955. Prime Ministers change often, but through party leadership contests, not general elections.",
      "Mexico's PRI held power for 71 years (1929–2000) under a formally democratic constitution, until a slow opening allowed it to lose.",
      "When turnover is rare, watch the dominant party's internal rules and money. Japan's party factions mostly dissolved after a 2023–24 slush-fund scandal, and the LDP lost its majorities in 2024–25.",
    ],
    systems: ["jp", "cn"],
    actions: [{ kind: "path", label: "Compare Japan and China", path: "oneparty" }],
    refs: ["pempel1990", "magaloni2006"],
  },
  {
    id: "elections",
    title: "Elections don't always decide who rules",
    summary: "In Iran voters elect a President and parliament, but only from candidates an unelected council approves.",
    detail: [
      "Iran runs two states in one. The Supreme Leader commands the courts, the Revolutionary Guards and the broadcaster. The elected President runs the economy, not war or security.",
      "Capture the Leader in the model and the Guards, Basij, courts and broadcaster fall with him, while the elected side stays standing and powerless.",
      "Russia reaches a similar result differently: it manages elections through media, barred candidates and counting rather than open vetting.",
    ],
    systems: ["ir", "ru"],
    actions: [
      { kind: "strike", label: "Capture Iran's Supreme Leader", system: "ir", captured: ["leader"] },
      { kind: "path", label: "Compare Russia and Iran", path: "managed" },
    ],
    refs: ["schedler2006", "gandhi2009", "levitsky2010"],
  },
  {
    id: "constitution",
    title: "A capture can be written into the constitution",
    summary: "Myanmar's 2008 charter reserved a quarter of parliament and three ministries for the army.",
    detail: [
      "With 25% of seats and amendments needing over 75%, the army held a permanent veto even while civilians governed from 2016. It also kept the defence, home and border ministries, which control the police and local administration.",
      "When the National League for Democracy won again in 2020, the army used that position to take everything in the coup of 1 February 2021.",
      "Guard nodes written into a constitution look like stability until the moment they act. The civil war since then shows the cost.",
    ],
    systems: ["mm"],
    actions: [{ kind: "strike", label: "Capture Myanmar's army chief", system: "mm", captured: ["cinc"] }],
    refs: ["ginsburg2014", "finer1962"],
  },
  {
    id: "rotation",
    title: "Rotation resists capture",
    summary: "The Zapatistas rotate every post and pay no one to govern, so there's no career to capture.",
    detail: [
      "Delegates to Zapatista councils serve short terms, can be recalled, and are not paid. Capturing a person captures little, because the post moves on.",
      "Knock out the armed command in the model and all five caracoles keep governing. In 2023 the movement went further, dissolving its regional councils and moving authority down to each community.",
      "The cost is scale and speed: governing by assembly is slow, and the movement stays small and exposed to the state, the army and cartels around it.",
    ],
    systems: ["zp", "rj"],
    actions: [
      { kind: "strike", label: "Knock out the Zapatista command", system: "zp", offline: ["ccri"] },
      { kind: "path", label: "Compare Rojava and the Zapatistas", path: "communes" },
    ],
    refs: ["manin1997", "ostrom2010"],
  },
  {
    id: "suspension",
    title: "A club can police its members",
    summary: "The African Union has no veto and no army of its own, but it suspends governments that seize power.",
    detail: [
      "Since its 2000 Lomé Declaration, the AU and its predecessor have suspended governments that take power unconstitutionally. Since 2021 that has included Mali, Guinea, Sudan, Burkina Faso, Niger and Gabon.",
      "Its Peace and Security Council has 15 elected members and no permanent vetoes, so one state can't block it the way one permanent member can block the UN Security Council.",
      "The limit is enforcement. Suspension costs a junta prestige and access, not power, and the AU relies on member troops and outside money. The Sahel juntas answered by leaving ECOWAS and turning to Russia.",
    ],
    systems: ["au", "un", "eu"],
    actions: [
      { kind: "path", label: "Compare the EU and the African Union", path: "continents" },
      { kind: "strike", label: "Knock out the Peace and Security Council", system: "au", offline: ["psc"] },
    ],
    refs: ["tsebelis2002"],
  },
  {
    id: "small",
    title: "Small members can hold big vetoes",
    summary: "Rules that count members equally, not people, give small members power far beyond their size.",
    detail: [
      "Every US state gets 2 senators: Wyoming's 0.6 million people weigh the same as California's 39.5 million. Ratifying an amendment needs 38 of 50 states, so the 13 smallest, home to under 5% of Americans, can block any change to the Constitution.",
      "The EU weighs most votes by population, but where unanimity rules, Malta's half a million people hold the same veto as Germany's 83 million. In the UN General Assembly, every state has one vote.",
      "Equal votes protect smaller members from being outvoted by the biggest. The price is that a small minority of people can stop what a large majority wants.",
    ],
    systems: ["us", "eu", "un"],
    actions: [
      { kind: "strike", label: "Capture the 13 smallest US states", system: "us", captured: ["WY", "VT", "AK", "ND", "SD", "DE", "MT", "RI", "ME", "NH", "HI", "WV", "ID"] },
      { kind: "strike", label: "Capture the 4 largest US states", system: "us", captured: ["CA", "TX", "FL", "NY"] },
    ],
    refs: ["dahl2001", "lijphart1999", "tsebelis2002"],
  },
  {
    id: "terms",
    title: "Fixed terms against confidence votes",
    summary: "A president serves a fixed term. A prime minister serves while parliament allows it.",
    detail: [
      "In a presidential system the leader has a separate mandate and can only be removed by impeachment. That makes government stable, but a failing or abusive president can be hard to remove before the next election.",
      "In a parliamentary system a government falls when it loses a confidence vote, so leaders can be replaced quickly. Japan changed Prime Minister six times between 2006 and 2012 without a crisis. The flip side: a majority government controls parliament through party discipline, so the checks must come from elsewhere.",
      "Political scientist Juan Linz argued in 1990 that presidential systems are more prone to breakdown, because two separately elected powers can deadlock with no way out. The debate continues.",
    ],
    systems: ["us", "ca", "jp", "in"],
    actions: [
      { kind: "path", label: "Compare the US and Canada", path: "exec" },
      { kind: "strike", label: "Knock out Canada's Prime Minister", system: "ca", offline: ["pm"] },
    ],
    refs: ["linz1990", "cheibub2007"],
  },
  {
    id: "federalism",
    title: "Federalism is insurance against a captured centre",
    summary: "Regions with their own voters and protected powers keep working when the centre is captured.",
    detail: [
      "A US state's government answers to its own voters, and the federal government can't abolish it or order it to enforce federal law. Capture the President and the states keep governing.",
      "India shows both sides. Its 28 states have their own elected governments and stay standing when the centre is captured. Its union territories are run by the centre, so they fall with it, and in 2019 Jammu & Kashmir was demoted from a state to a union territory.",
      "The protection is only as strong as the rules that guard the regions. India's President's Rule (Article 356) was used over 100 times to take over state governments before the Supreme Court restricted it in 1994.",
    ],
    systems: ["us", "in", "ca"],
    actions: [
      { kind: "strike", label: "Capture India's Prime Minister", system: "in", captured: ["pm"] },
      { kind: "strike", label: "Capture the US President", system: "us", captured: ["pres"] },
    ],
    refs: ["stepan1999", "weingast1995"],
  },
  {
    id: "army",
    title: "The army is the last veto",
    summary: "Whatever the constitution says, the body with the guns decides what happens when everything else fails.",
    detail: [
      "Myanmar's army took power in 2021. In Pakistan, no Prime Minister has completed a full term. In June 2023 Russia's Wagner mercenaries marched toward Moscow before turning back.",
      "Systems protect against this in different ways: officers who swear loyalty to a constitution rather than a person, as in the US; party control of the gun, as in China and Vietnam; or a rival force to balance the army, like Iran's Revolutionary Guards.",
      "In the model, armed nodes usually take orders through a single command link, so whoever captures the commander captures the army. Strong professional norms show up as independence.",
    ],
    systems: ["mm", "us", "ru", "ir"],
    actions: [
      { kind: "path", label: "Compare Myanmar and Iran", path: "guardians" },
      { kind: "strike", label: "Capture Russia's armed forces", system: "ru", captured: ["army"] },
    ],
    refs: ["huntington1957", "finer1962", "svolik2012"],
  },
  {
    id: "speed",
    title: "Speed and resilience pull against each other",
    summary: "The systems that decide fastest tend to fail hardest when their centre is hit.",
    detail: [
      "North Korea decides instantly because one person decides. Knock that person out and nothing can decide at all.",
      "Rojava and the Zapatistas decide slowly, through assemblies and delegates. Knock out their top councils and the communes keep governing themselves.",
      "On the Scorecard, sort by decision speed and then by 'most fragile first': the same systems tend to top both lists. Good design looks for a middle point, like fast executives with slow, hard-to-capture checks.",
    ],
    systems: ["nk", "rj", "zp"],
    actions: [
      { kind: "strike", label: "Knock out North Korea's leader", system: "nk", offline: ["leader"] },
      { kind: "strike", label: "Knock out Rojava's General Council", system: "rj", offline: ["gc"] },
    ],
    refs: ["ostrom2010", "albert2000", "tsebelis2002"],
  },
  {
    id: "subsidiarity",
    title: "Decide at the lowest level that works",
    summary: "Many unions push decisions down to regions or communities, and keep the centre for what only it can do.",
    detail: [
      "The EU's treaties include a principle of subsidiarity (Article 5 of the Treaty on European Union): act at EU level only when member states can't do it well themselves.",
      "The African Union treats its eight regional communities as building blocks. ECOWAS sent troops into Liberia and Sierra Leone in the 1990s and into The Gambia in 2017. The Zapatistas went furthest in 2023, moving authority down to each community.",
      "Knock out the AU Commission in the model: the regional communities keep working, because their mandates come from their member states, not from Addis Ababa.",
    ],
    systems: ["au", "eu", "zp"],
    actions: [{ kind: "strike", label: "Knock out the African Union Commission", system: "au", offline: ["commission"] }],
    refs: ["hooghe2003", "ostrom2010"],
  },
  {
    id: "exit",
    title: "The right to leave is a check",
    summary: "Members who can walk out limit what a union can demand of them.",
    detail: [
      "The United Kingdom left the EU on 31 January 2020, the first state to use Article 50. Greenland left the European Community in 1985.",
      "Morocco left the Organisation of African Unity in 1984 over Western Sahara and rejoined the African Union in 2017. Mali, Burkina Faso and Niger left ECOWAS in January 2025 after it pressed them over their coups.",
      "Exit cuts both ways: it protects members from being bound against their will, and it caps how hard a union can push on rule of law or democracy before members leave.",
    ],
    systems: ["eu", "au", "un"],
    actions: [{ kind: "path", label: "Compare the EU and the African Union", path: "continents" }],
    refs: ["hirschman1970"],
  },
  {
    id: "money",
    title: "Money is a node",
    summary: "Whoever pays can steer, even without a formal seat.",
    detail: [
      "Outside partners fund much of the African Union's programmes and peacekeeping. The United States has long been the largest funder of the UN, and its funding choices shape agencies like the WHO.",
      "Inside states, money builds parallel power: Iran's Revolutionary Guards run construction, energy and smuggling networks, Myanmar's army owns conglomerates, and Russia's oligarchs keep their wealth by staying loyal, a rule set by Khodorkovsky's arrest in 2003.",
      "Switch on informal power in these systems to see the money links. They rarely appear in a constitution, but they decide what the formal nodes can afford to do.",
    ],
    systems: ["au", "un", "ir", "mm", "ru"],
    actions: [
      { kind: "strike", label: "African Union with informal power", system: "au", informal: true },
      { kind: "strike", label: "Iran with informal power", system: "ir", informal: true },
    ],
    refs: ["bdm2003", "ross2001"],
  },
  {
    id: "consent",
    title: "Consent without obligation",
    summary: "If decisions bind only those who agree, a union can't be captured, but it can't act either.",
    detail: [
      "Under Article 7 of the Arab League's 1945 Pact, unanimous decisions bind every member, but majority decisions bind only the states that voted for them. Capturing one member can't force anything on the rest, and the rest can't force anything on it.",
      "The result is a forum more than a government. The 1950 Joint Defence Treaty never produced a joint force, and the League couldn't resolve the 2017–21 Gulf blockade of Qatar, which was led by its own members.",
      "Compare the EU, where majority votes bind everyone, and the African Union, whose Peace and Security Council acts without vetoes. The more a union can oblige its members, the more it can do, and the more there is to fight over inside it.",
    ],
    systems: ["al", "eu", "au"],
    actions: [
      { kind: "strike", label: "Capture Saudi Arabia", system: "al", captured: ["SA"] },
      { kind: "path", label: "Compare the African Union and the Arab League", path: "overlap" },
    ],
    refs: ["barnett2007", "hirschman1970"],
  },
  {
    id: "collegial",
    title: "Split the executive, and voters become a check",
    summary: "Switzerland has no head of government and lets voters overrule Parliament, so no single node is worth capturing.",
    detail: [
      "The Federal Council's seven members decide by majority and defend decisions together. Since 1959 the seats have been shared among the main parties. Capturing one councillor captures one vote in seven.",
      "Voters are a node with check power, not just a source of mandates: 50,000 signatures force a referendum on any new law, 100,000 put a constitutional amendment to a vote, and constitutional change needs a majority of both people and cantons.",
      "The model shows the trade-off: capture four councillors and the executive turns, while laws stay subject to referendum. The cost is speed, and courts cannot strike down federal laws, so the people are the last check (Article 190).",
    ],
    systems: ["ch", "nk", "us"],
    actions: [
      { kind: "strike", label: "Capture three Swiss councillors", system: "ch", captured: ["ddps", "fdfa", "fdf"] },
      { kind: "strike", label: "Capture four", system: "ch", captured: ["ddps", "fdfa", "fdf", "fdha"] },
      { kind: "path", label: "Compare North Korea and Switzerland", path: "seven" },
    ],
    refs: ["lijphart1999", "tsebelis2002"],
  },
  {
    id: "delay",
    title: "Late news makes late decisions, twice",
    summary: "A centre that steers by old reports acts too late, then keeps acting after the problem is gone.",
    detail: [
      "Every system steers by feedback. Norbert Wiener called this the core of control, and Karl Deutsch applied it to governments: a state is a set of channels that carry news to whoever decides, and orders back out. Each channel adds a delay. Reports climb through layers of officials, and decisions wait for courts, chambers or partners to approve them.",
      "Delay does damage in two ways. First the centre acts late, because it hasn't heard yet. Then it acts too much and too long, because it is still reacting to news of a shortage that its own orders, already on their way, will fix. Jay Forrester found the same swings in supply chains, and John Sterman's beer game shows people produce them even when they know the rules.",
      "The next five lessons take the loop apart: news that fear filters, reactions too strong for the delay, the slowness of stopping, the short loop of local action, and crises faster than any loop.",
      "The limits: the model has one problem, one centre and fixed delays. Real governments use several channels at once, learn from the last crisis, and can change their own wiring.",
    ],
    systems: ["nk", "cn", "us", "rj"],
    actions: [
      { kind: "feedback", label: "Play a drought in North Korea", system: "nk", crisis: "drought" },
      { kind: "feedback", label: "Play a drought in the United States", system: "us", crisis: "drought" },
      { kind: "feedback", label: "Play a bank run in the EU", system: "eu", crisis: "panic" },
    ],
    refs: ["wiener1948", "deutsch1963", "forrester1961", "sterman1989"],
  },
  {
    id: "filter",
    title: "Fear filters the news",
    summary: "Where bad news is punished, every layer softens it, and the centre learns too little, too late.",
    detail: [
      "Ronald Wintrobe called it the dictator's dilemma: the more people fear the ruler, the less they tell the ruler. Officials who report a failure risk being blamed for it, so each layer passes up a slightly better picture than it received. Stack six such layers and the centre hears a fraction of the truth.",
      "After the Chernobyl explosion on 26 April 1986, early reports to Moscow said the reactor was intact. The Soviet government told the world only after a Swedish nuclear plant detected the radiation two days later. In China's Great Leap Forward, inflated harvest reports kept grain being taken from provinces that were already starving.",
      "The model holds a surprise. Give North Korea's preset honest reports and the centre hears the full problem at once, but its strong reaction now overshoots it by almost double. Filtering was hiding the problem and damping the swing at the same time. Fixing the news means calming the reaction too.",
    ],
    systems: ["nk", "cn", "ru"],
    actions: [
      { kind: "feedback", label: "North Korea in a drought", system: "nk", crisis: "drought" },
      { kind: "feedback", label: "Same, with honest reports", system: "nk", crisis: "drought", loop: { filtering: 0 } },
      { kind: "feedback", label: "Honest reports and a calmer reaction", system: "nk", crisis: "drought", loop: { filtering: 0, gain: 35 } },
    ],
    refs: ["wintrobe1998", "sen1999", "scott1998"],
  },
  {
    id: "overshoot",
    title: "Strong reactions need short loops",
    summary: "React hard on old news and you swing past the target. The longer the delay, the gentler the hand must be.",
    detail: [
      "Milton Friedman compared central bankers to a fool in the shower. The water responds slowly, so he turns the tap to hot, gets scalded, turns it to cold, and freezes. The tap is fine. The delay between turning it and feeling the result is the problem.",
      "Jay Forrester found the same swings in factories: small changes in what shops sell become large swings in what factories order, because every link reacts to old information. Procter & Gamble saw orders for nappies swing far more than the number of babies did. In John Sterman's beer game, people who know all the rules still produce these swings.",
      "In the model, the US preset hears about a drought within 3 months, but five approval points hold the response back. When orders land, the centre is still reacting to old reports, so it overshoots and never quite settles. A weaker reaction steadies it but makes it slow. Cutting the approval points to one fixes both.",
    ],
    systems: ["us", "eu", "ir"],
    actions: [
      { kind: "feedback", label: "The US in a drought", system: "us", crisis: "drought" },
      { kind: "feedback", label: "Same, with a gentler reaction", system: "us", crisis: "drought", loop: { gain: 20 } },
      { kind: "feedback", label: "Same, with one approval point", system: "us", crisis: "drought", loop: { vetoes: 1 } },
    ],
    refs: ["friedman1961", "forrester1961", "lee1997", "sterman1989"],
  },
  {
    id: "stopping",
    title: "Stopping is a decision too",
    summary: "The news that a crisis is over travels as slowly as the news that it began, so crisis measures outlive crises.",
    detail: [
      "Ending a response needs the same loop as starting one: someone has to notice the problem is gone, report it up, and get the change approved. Every delay that made the response late also makes it late to stop. Meanwhile the response has built offices, budgets and people whose job depends on it.",
      "The US National Emergencies Act of 1976 lets a President declare an emergency that Congress can end. In practice emergencies pile up: the one declared over Iran in November 1979 has been renewed every year since. Robert Higgs called this the ratchet: crises enlarge government, and it rarely shrinks back all the way. Sunset clauses that end a measure unless it is renewed are one answer.",
      "In the model, watch the months after the crisis eases. The US preset never settles, the EU preset takes over two years, and the same US design with one approval point lets go within a year.",
    ],
    systems: ["us", "eu", "ir"],
    actions: [
      { kind: "feedback", label: "The EU in a drought: watch the end", system: "eu", crisis: "drought" },
      { kind: "feedback", label: "The US in a drought", system: "us", crisis: "drought" },
      { kind: "feedback", label: "The US with one approval point", system: "us", crisis: "drought", loop: { vetoes: 1 } },
    ],
    refs: ["higgs1987", "meadows2008"],
  },
  {
    id: "edges",
    title: "Let the edges act",
    summary: "People who see a problem first-hand can act on it in weeks. The shortest feedback loop skips the centre altogether.",
    detail: [
      "Friedrich Hayek argued that the knowledge needed to run a society is spread among millions of people in particular places, and can't be gathered at the centre in time to use it. W. Ross Ashby's law of requisite variety says a controller must be able to respond in as many ways as the thing it controls can go wrong. A single centre rarely can.",
      "Stafford Beer's Viable System Model, which he tried out in Chile's Project Cybersyn from 1971 to 1973, gives each operating unit as much autonomy as possible. The centre only steps in when units can't solve something themselves. Elinor Ostrom found the same pattern in commons that last: rules made and enforced by the people who use them.",
      "In the model, Switzerland's cantons meet about half of an epidemic's need on their own, before Bern has to act. Take that local discretion away and the same federal design takes half again as long, and the epidemic grows. The limit: local units can't print money, so in a bank run they barely help.",
    ],
    systems: ["ch", "zp", "rj"],
    actions: [
      { kind: "feedback", label: "Switzerland in an epidemic", system: "ch", crisis: "epidemic" },
      { kind: "feedback", label: "Same, with no local discretion", system: "ch", crisis: "epidemic", loop: { local: 0 } },
      { kind: "feedback", label: "The Zapatistas in a bank run", system: "zp", crisis: "panic" },
    ],
    refs: ["hayek1945", "ashby1956", "beer1972", "ostrom2010"],
  },
  {
    id: "outrun",
    title: "Some crises outrun every loop",
    summary: "When a crisis is faster than the loop, the only fix is to build a fast loop before it starts.",
    detail: [
      "A bank run is over in days or weeks. Depositors who fear a bank will fail pull their money out, which makes it fail. Diamond and Dybvig showed this can happen to a healthy bank. Walter Bagehot's rule from 1873 is that a central bank should lend freely to solvent banks in a panic. It works only if the central bank can act before the panic finishes.",
      "So systems hand this job, in advance, to a body with a short loop: one layer, few approval points, and permission to act hard. In July 2012, while eurozone governments that needed unanimity were still negotiating, the president of the European Central Bank said it would do 'whatever it takes' to save the euro. Bond markets calmed before it had bought a single bond.",
      "In the model, the EU preset meets a bank run after the run is nearly over, then keeps lending for years. Give it a central bank (one layer, no approval points, a strong reaction) and it meets the need in five months and stops in time. Local discretion can't help much here: the Zapatistas, with the shortest local loops in the lab, are late too.",
    ],
    systems: ["eu", "zp", "us"],
    actions: [
      { kind: "feedback", label: "The EU in a bank run", system: "eu", crisis: "panic" },
      { kind: "feedback", label: "Same, with a central bank", system: "eu", crisis: "panic", loop: { layers: 1, vetoes: 0, gain: 90 } },
    ],
    refs: ["bagehot1873", "diamond1983"],
  },
  {
    id: "pressure",
    title: "Pressure pulls power to the centre",
    summary: "War, emergency and apathy concentrate power, and once checks erode, the slide feeds itself.",
    detail: [
      "External threat rallies support to whoever is strongest. Emergencies justify skipping the slow parts of decision-making. Rome's dictatorships and Weimar Germany's Article 48 emergency decrees are classic cases.",
      "In the drift model, concentrated power attacks the checks against it, and concentration also drains participation, which is what rebuilds checks. Past a point, the two feed each other.",
      "Start from the US preset and raise the threat while lowering participation: a plural system slides toward capture in a few hundred model years.",
    ],
    systems: ["us", "mm", "rj"],
    actions: [{ kind: "drift", label: "Run the US under high threat and low participation", system: "us", forces: { threat: 90, participation: 25, checks: 35 } }],
    refs: ["michels1911", "lasswell1941", "levitsky2018"],
  },
];
