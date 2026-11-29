import type { SystemKey } from "@domain/network";
import type { Role } from "./roles.ts";

export interface ComparisonPath {
  id: string;
  title: string;
  a: SystemKey;
  b: SystemKey;
  question: string;
  insights: string[];
  /** The strike that shows the difference best. */
  try: { role: Role; mode: "capture" | "knockout" };
}

export const COMPARISON_PATHS: ComparisonPath[] = [
  {
    id: "blueprint",
    title: "Same blueprint",
    a: "cn",
    b: "vn",
    question: "Two Leninist party-states. Why does capturing the top do so much more damage in one?",
    insights: [
      "Vietnam's Central Committee elects the party chief and has overruled the Politburo before (2001). In China the General Secretary has dominated the Standing Committee since 2012.",
      "Vietnam has traditionally split the four top jobs among four people. China's leader is party chief, President and military chair at once.",
      "Both keep growth-first economics and party control of the army, so the difference is wiring, not ideology.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "dynasty",
    title: "Dynasty vs institution",
    a: "nk",
    b: "cn",
    question: "Both are one-party states. What happens when the top disappears?",
    insights: [
      "North Korea has passed power within one family twice (1994, 2011). China's succession ran through party bodies, with fixed terms, from 1992 to 2012.",
      "Knock out the top: North Korea freezes, while China's Standing Committee can name a successor.",
      "Both have parallel chains (party, army, security) that watch each other, so capturing one pillar stays contained.",
    ],
    try: { role: "top", mode: "knockout" },
  },
  {
    id: "exec",
    title: "President vs parliament",
    a: "us",
    b: "ca",
    question: "Two federations in North America. Where do the checks on the leader come from?",
    insights: [
      "A US President has a fixed term and a separate mandate. A Canadian Prime Minister falls on a confidence vote but, with a majority, controls the Commons.",
      "The US splits power inside Washington. Canada concentrates it in the Cabinet and relies on provinces, courts and the Senate as counterweights.",
      "Changing the constitution needs 38 of 50 US states, or 7 Canadian provinces holding half the population.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "managed",
    title: "Managed elections",
    a: "ru",
    b: "ir",
    question: "Both hold elections. Why don't they decide who rules?",
    insights: [
      "Russia manages elections through media, barred candidates and counting. Iran vets candidates openly through the Guardian Council.",
      "Iran has a body that chooses the next leader (the Assembly of Experts). Russia's succession runs through people, not offices.",
      "In both, an armed force outside the regular army matters: Russia's National Guard and private armies, Iran's Revolutionary Guards.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "unions",
    title: "Two kinds of union",
    a: "eu",
    b: "un",
    question: "Both are clubs of sovereign states. Why can one act and the other often can't?",
    insights: [
      "The EU pools sovereignty: majority votes bind members and EU law overrides national law. The UN binds only through the Security Council, where five states hold vetoes.",
      "Capture the largest member: Germany can't block an EU law alone, but in the UN one veto holder stops binding action.",
      "Both keep unanimity somewhere: EU foreign policy and sanctions, and UN Charter amendments, which need all five permanent members.",
    ],
    try: { role: "largest", mode: "capture" },
  },
  {
    id: "continents",
    title: "Two continental unions",
    a: "eu",
    b: "au",
    question: "Both bring a continent's states together. Why does one make binding law and the other mostly can't?",
    insights: [
      "The EU pools sovereignty: majority votes bind its 27 members and EU law overrides national law. The AU's 55 members keep full sovereignty and implement decisions themselves.",
      "The AU's Peace and Security Council has no vetoes and suspends governments that seize power. The EU's equivalent sanction, suspending voting rights under Article 7, has never been completed.",
      "The EU funds itself from its members and shared revenues. Much of the AU's programme and peacekeeping budget comes from outside partners.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "overlap",
    title: "Overlapping clubs",
    a: "au",
    b: "al",
    question: "Ten states belong to both. Why does one club police coups and the other mostly doesn't?",
    insights: [
      "Egypt, Sudan, Algeria, Morocco, Tunisia, Libya, Mauritania, Somalia, Djibouti and Comoros sit in both the African Union and the Arab League.",
      "The AU's Peace and Security Council suspends governments that take power by force, as a rule. The Arab League suspends members for political reasons: Egypt in 1979 for peace with Israel, Libya and Syria in 2011 for their crackdowns.",
      "Both depend on members to carry out decisions. The Arab League binds members only by unanimity, and majority decisions bind only those who vote for them.",
    ],
    try: { role: "top", mode: "knockout" },
  },
  {
    id: "seven",
    title: "Seven leaders or one",
    a: "nk",
    b: "ch",
    question: "The most centralised executive here and the most divided. What does each buy?",
    insights: [
      "North Korea's power runs through one person. Switzerland's executive is seven equals who decide by majority, with a president who rotates yearly and has no extra power.",
      "Capture North Korea's leader and the whole state follows. Capture one Swiss councillor and nothing moves; it takes four of seven to turn the executive.",
      "The price of Switzerland's design is speed: reforms can take years and are often stopped by referendum.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "communes",
    title: "Communes vs caracoles",
    a: "rj",
    b: "zp",
    question: "Two bottom-up experiments. Which kind of attack does each survive?",
    insights: [
      "Both start from community assemblies, recall or rotate delegates, and give women's structures real power.",
      "Rojava built a regional administration and an army with a state's weight. The Zapatistas went the other way in 2023, pushing power down to each community.",
      "Knock out the top in either and the communes keep governing. Their weak points sit outside: the states and armed groups around them.",
    ],
    try: { role: "top", mode: "knockout" },
  },
  {
    id: "guardians",
    title: "Armed guardians",
    a: "mm",
    b: "ir",
    question: "In both, an armed body answers to an unelected chief. How far does it reach?",
    insights: [
      "Myanmar wrote the army's power into the 2008 constitution, then used it in the 2021 coup. Iran's Revolutionary Guards grew through the economy and internal security.",
      "In Myanmar the army is the state. In Iran the Guards are one pillar beside the clerics and the elected bodies.",
      "Both face armed or mass opposition inside their own borders: Myanmar's resistance holds territory, Iran's protests have been put down.",
    ],
    try: { role: "army", mode: "capture" },
  },
  {
    id: "scale",
    title: "Democracy at scale",
    a: "in",
    b: "us",
    question: "The world's largest democracy and its oldest written constitution. How do they hold together?",
    insights: [
      "India is parliamentary with a strong centre that can impose direct rule on a state. US states are protected: the federal government can't abolish or command them.",
      "India's union territories are run by the centre, and Jammu & Kashmir was turned from a state into one in 2019. No US state can be demoted.",
      "India has a national Election Commission. In the US, states run elections themselves.",
    ],
    try: { role: "top", mode: "capture" },
  },
  {
    id: "oneparty",
    title: "One party, two meanings",
    a: "jp",
    b: "cn",
    question: "One party has ruled both for decades. What's the difference?",
    insights: [
      "Japan's LDP rules because it keeps winning free elections, and it has lost twice (1993, 2009). China's Communist Party rules because no one else may run.",
      "Losing Japan's Prime Minister triggers a party leadership race. In China, succession is decided inside the Standing Committee.",
      "Both have strong bureaucracies that outlast their leaders.",
    ],
    try: { role: "top", mode: "knockout" },
  },
  {
    id: "partwhole",
    title: "The part and the whole",
    a: "kd",
    b: "rj",
    question: "Rojava is one Kurdish-led administration. The Kurds as a whole have no centre at all.",
    insights: [
      "With no top node, the Kurds can't be decapitated, which helped them survive a century without a state.",
      "The same lack of a centre lets outside states back one Kurdish faction against another.",
      "Rojava has a top that can be captured or knocked out, but it can act as one government.",
    ],
    try: { role: "largest", mode: "capture" },
  },
];
