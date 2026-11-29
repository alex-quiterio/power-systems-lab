import type { LessonAction } from "@domain/systems";

/** One step: a question to answer first, an experiment that settles it, and why. */
export interface PathStep {
  title: string;
  /** Sets the scene before the question. */
  intro: string;
  question: string;
  options: string[];
  /** Index into `options`. Tests check it against the model. */
  answer: number;
  /** Why the answer is what it is, shown after the experiment runs. */
  explain: string;
  /** Where to look once the experiment is on screen. */
  look: string;
  action: LessonAction;
}

/** A guided route through the lab that starts from a question and ends with insights to keep. */
export interface LearningPath {
  id: string;
  question: string;
  blurb: string;
  minutes: number;
  steps: PathStep[];
  takeaways: string[];
  /** A question to carry away: no right answer in the lab. */
  openQuestion: string;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "top",
    question: "What happens when you capture the top?",
    blurb: "Take over the leader of five systems and see why some fall all at once and others barely notice.",
    minutes: 8,
    steps: [
      {
        title: "Capture North Korea's leader",
        intro: "North Korea's party, state, army and secret police each run their own chain of command. All four meet at one person.",
        question: "Capture the Supreme Leader. How much of North Korea still works for its own aims?",
        options: ["Most of it", "About half", "None of it"],
        answer: 2,
        explain: "Every node falls. All four chains start at the leader, so whoever holds him holds them all. Running parallel chains protects the leader from any one chain turning on him, and leaves nothing outside his reach.",
        look: "On the Systems page, the whole diagram turns red. 'Still working' reads 0%.",
        action: { kind: "strike", label: "Capture North Korea's leader", system: "nk", captured: ["leader"] },
      },
      {
        title: "Capture the US President",
        intro: "The US President commands the federal agencies and the military. The states answer to their own voters.",
        question: "Capture the President. How much of the US still works?",
        options: ["Almost all of it", "About half", "Almost none"],
        answer: 0,
        explain: "Over 90% keeps working. The captured President takes the military he commands directly, and little else: Congress and the courts check him, and no chain of command runs from Washington to the state governments. Laws can still pass over his veto.",
        look: "Only a couple of nodes turn red. Read 'Can it still decide?' on the right.",
        action: { kind: "strike", label: "Capture the US President", system: "us", captured: ["pres"] },
      },
      {
        title: "Capture Russia's President",
        intro: "On paper Russia is a federation with elections, a parliament and a constitutional court.",
        question: "Capture the President. What happens to the checks on paper?",
        options: ["They hold", "About half of them hold", "Almost none hold"],
        answer: 2,
        explain: "Almost everything falls. Governors, the parliament and the courts are wired to the President through appointments and command, a 'power vertical', so the formal checks have nothing independent to stand on. What matters is what a check is wired to, not that it exists.",
        look: "Nearly every node turns red. Compare 'Still working' with the US.",
        action: { kind: "strike", label: "Capture Russia's President", system: "ru", captured: ["pres"] },
      },
      {
        title: "Knock out the top instead",
        intro: "Capturing a leader is one danger. Losing one is another. North Korea passes power within a family. China's party ran succession through its own bodies from 1992 to 2012.",
        question: "Knock out the top of both. Which can still carry on?",
        options: ["North Korea", "China", "Neither"],
        answer: 1,
        explain: "China keeps over 90% working, and its Standing Committee can name a successor. North Korea freezes: nothing below the leader can act without him. Institutions that outlive their leader can replace one.",
        look: "On the Compare page, North Korea's side goes grey while China's mostly keeps working.",
        action: { kind: "path", label: "Compare North Korea and China", path: "dynasty" },
      },
      {
        title: "Then a crisis hits",
        intro: "North Korea's centre needs nobody's approval to act. But news has to climb six layers of officials who fear reporting failure.",
        question: "A drought hits the provinces. How does the response go?",
        options: ["Lands about right", "Arrives too late", "Overshoots"],
        answer: 1,
        explain: "It takes over two years to meet the need. Each layer softens the bad news, so the centre hears a quarter of the real problem and reacts too weakly. Concentrated power concentrates blindness too: nobody dares tell the top.",
        look: "On the Feedback page, watch the amber reports shrink as they climb, and the blue line crawl up.",
        action: { kind: "feedback", label: "North Korea in a drought", system: "nk", crisis: "drought" },
      },
    ],
    takeaways: [
      "Count the paths to the top. Where every chain of command meets at one node, capturing that node captures everything.",
      "A check is only as strong as what it is wired to. Russia's federation exists on paper. US states answer to their own voters.",
      "Institutions that outlive their leader can name a successor. Dynasties freeze.",
      "Concentrated power is also concentrated blindness: the top hears what people dare to tell it.",
    ],
    openQuestion: "If the head of your government were captured tomorrow, which institution would keep working, and what is it wired to?",
  },
  {
    id: "weak",
    question: "Can you spot the weak point?",
    blurb: "Five systems, one strike each. Pick the node that would do the most damage, then let the lab rank every node and see if you were right.",
    minutes: 7,
    steps: [
      {
        title: "Knock out one node in China",
        intro: "China's General Secretary leads the party, the state and the army. The seven-member Standing Committee sits between him and everything else.",
        question: "Knock out one node. Which does the most damage?",
        options: ["The General Secretary", "The Standing Committee", "The Military Commission"],
        answer: 1,
        explain: "The Standing Committee: knocking it out stops over 80% of the system. Knock out the General Secretary instead and only 9% stops, because the committee can name a successor. The hub that links the leader to everything matters more than the leader.",
        look: "On the Systems page, 'Weakest points' on the right ranks the top five, worst first.",
        action: { kind: "strike", label: "Knock out China's Standing Committee", system: "cn", offline: ["psc"], rank: true },
      },
      {
        title: "Now capture instead",
        intro: "Knocking a node out makes it stop. Capturing it keeps it running, for someone else's aims.",
        question: "Capture one node in China. Which is worst now?",
        options: ["The General Secretary", "The Standing Committee", "The Military Commission"],
        answer: 0,
        explain: "The General Secretary: capturing him corrupts 95% of the system. A leader who disappears can be replaced. A captured leader keeps giving orders, and everything wired to obey him follows. Ask which strike you mean before you name a weak point.",
        look: "The ranking now uses capture mode. Compare it with the last step.",
        action: { kind: "strike", label: "Capture China's General Secretary", system: "cn", captured: ["gs"], rank: true },
      },
      {
        title: "Vietnam, same blueprint",
        intro: "Vietnam is also a Leninist party-state, with a General Secretary, a Politburo and a Central Committee of about 180 members.",
        question: "Capture one node. Which does the most damage?",
        options: ["The General Secretary", "The Politburo", "The Central Committee"],
        answer: 2,
        explain: "The Central Committee. It elects the party chief and has overruled the Politburo before (in 2001), so it, not the leader, is where Vietnam's main decisions are made. Same blueprint as China, different wiring, different weak point.",
        look: "Read 'Can it still decide?' as well as the ranking.",
        action: { kind: "strike", label: "Capture Vietnam's Central Committee", system: "vn", captured: ["cc"], rank: true },
      },
      {
        title: "Canada",
        intro: "Canada's Prime Minister runs the government. The Governor General formally appoints it, on behalf of the King.",
        question: "Capture one node. Which does the most damage?",
        options: ["The Prime Minister and Cabinet", "The Governor General", "The House of Commons"],
        answer: 2,
        explain: "The House of Commons. In a Westminster system the government exists only while it has the confidence of the Commons, and every law must pass it. Capture the Prime Minister and the Commons can bring the government down.",
        look: "The House of Commons tops the ranking. Find the Prime Minister further down.",
        action: { kind: "strike", label: "Capture Canada's House of Commons", system: "ca", captured: ["commons"], rank: true },
      },
      {
        title: "The Kurds",
        intro: "About 40 million Kurds live across Turkey, Iran, Iraq and Syria. They have their own parties, armed movements and one autonomous region, but no state of their own.",
        question: "Capture one node. Which does the most damage to Kurdish self-government?",
        options: ["The KDP", "The PUK", "Iran"],
        answer: 2,
        explain: "Iran: one of the four states the Kurds live in, which governs its Kurdish provinces directly. A nation without a state has its weak points outside itself, in the states around it.",
        look: "The top of the ranking is a state, not a Kurdish party.",
        action: { kind: "strike", label: "Capture Iran in the Kurdish network", system: "kd", captured: ["ir"], rank: true },
      },
    ],
    takeaways: [
      "The weakest point is often the hub that links the leader to everything else, not the leader.",
      "Ask which strike you mean. A leader who disappears can be replaced. A captured leader keeps giving orders.",
      "The same blueprint can hide a different weak point: look at the wiring, not the job titles.",
      "A nation without a state has its weak points outside itself.",
    ],
    openQuestion: "Name one organisation you belong to. Which single person or body, if captured, would turn the rest?",
  },
  {
    id: "slow",
    question: "Is democracy slow, and is that bad?",
    blurb: "Approval points make a democracy late in a crisis. They are also what stops a captured leader. Find the trade-off.",
    minutes: 8,
    steps: [
      {
        title: "A drought in the United States",
        intro: "The US hears about problems quickly: it has few reporting layers and a free press. But a response must clear Congress, committees, courts and the states.",
        question: "A drought hits. How does the US response go?",
        options: ["Lands about right", "Arrives too late", "Late, then overshoots"],
        answer: 2,
        explain: "The centre hears within 3 months but can't act for 9. When aid finally lands it is still reacting to old reports of shortage, so it swings past the need and never quite settles.",
        look: "On the Feedback page, watch the blue gates hold orders back, then the blue line overshoot the dashed need.",
        action: { kind: "feedback", label: "The US in a drought", system: "us", crisis: "drought" },
      },
      {
        title: "Cut the approval points",
        intro: "Same country, same drought. This time a decision only has to clear one approval point instead of five.",
        question: "What happens?",
        options: ["Faster, but it overshoots even more", "Faster, and steadier", "No real change"],
        answer: 1,
        explain: "It meets the need in 10 months instead of 14, overshoots by under 10%, and scales back within a year of the drought ending. Delay was causing both the lateness and the overshoot.",
        look: "The blue line now tracks the dashed need closely. Check the stars.",
        action: { kind: "feedback", label: "The US with one approval point", system: "us", crisis: "drought", loop: { vetoes: 1 } },
      },
      {
        title: "But approval points are checks",
        intro: "The same Congress and courts that slow a drought response can block a President.",
        question: "Capture the US President, with every check in use. What follows him?",
        options: ["The military, and little else", "Congress and the courts too", "The whole country"],
        answer: 0,
        explain: "Only the military, which he commands directly. The federal agencies stay loyal because Congress and the courts still push back on them. The checks that slowed the drought response are what contain him.",
        look: "On the Systems page, 'Checks actually used' is at 100%. Count the red nodes.",
        action: { kind: "strike", label: "Captured President, checks at 100%", system: "us", captured: ["pres"], norm: 1 },
      },
      {
        title: "Checks people stop using",
        intro: "A check is a power someone could use. Lower 'checks actually used' to 30%: same wiring, but people stop using their powers.",
        question: "What changes?",
        options: ["Nothing: the wiring is the same", "The federal agencies follow him too", "Everything falls"],
        answer: 1,
        explain: "The agencies fall to him as well, because Congress and the courts no longer push back. The diagram looks the same, while the protection drains away.",
        look: "One more node turns red: the federal agencies.",
        action: { kind: "strike", label: "Same, checks at 30%", system: "us", captured: ["pres"], norm: 0.3 },
      },
      {
        title: "The crisis ends",
        intro: "The EU has even more approval points: Commission, Council, Parliament and 27 governments.",
        question: "A drought ends in month 48. How long until the EU's response scales back to fit?",
        options: ["A few months", "About a year", "More than two years"],
        answer: 2,
        explain: "Over two and a half years. The news that things are better climbs the same layers and waits at the same approval points. Measures built for a crisis outlive it.",
        look: "On the Feedback page, watch the blue line after the drought ends at 4 years.",
        action: { kind: "feedback", label: "The EU in a drought", system: "eu", crisis: "drought" },
      },
    ],
    takeaways: [
      "Approval points delay a response: in a crisis that means late help, then too much of it, for too long.",
      "The same approval points are what stop a captured leader from taking everything.",
      "Checks only protect when people use them. The wiring can stay the same while the protection drains away.",
      "The real choice isn't fast or slow. It's which decisions get a short loop, and who keeps watch over it.",
    ],
    openQuestion: "Which decisions should a democracy hand to a fast body in advance, and how would you keep that body in check?",
  },
  {
    id: "nocentre",
    question: "Can you govern without a centre?",
    blurb: "Rojava and the Zapatistas govern through communes and councils. Strike them, run crises, and see what that buys and what it costs.",
    minutes: 7,
    steps: [
      {
        title: "Knock out Rojava's top council",
        intro: "Rojava is built from communes that send delegates up to councils, and on to a General Council that coordinates them all.",
        question: "Knock out the General Council. How much keeps working?",
        options: ["Almost all of it", "About half", "Almost none"],
        answer: 0,
        explain: "Over 90% keeps working, because communes and local councils act on their own. What stops is the federation-wide decision: Rojava as a whole can't decide anything new without its General Council.",
        look: "Read 'Still working', then 'Can it still decide?'. The two answers differ.",
        action: { kind: "strike", label: "Knock out Rojava's General Council", system: "rj", offline: ["gc"] },
      },
      {
        title: "Knock out the Zapatista command",
        intro: "The Zapatistas govern through five regional councils, the caracoles, with members who rotate in and out. Their army has a command, the CCRI.",
        question: "Knock out the command. Can the caracoles still govern?",
        options: ["Yes, all five", "Only some of them", "No"],
        answer: 0,
        explain: "All five keep governing. The command leads the army, not the communities, so losing it costs military coordination and nothing else.",
        look: "'Can it still decide?' shows 5 of 5 caracoles, and a warning about the command.",
        action: { kind: "strike", label: "Knock out the Zapatista command", system: "zp", offline: ["ccri"] },
      },
      {
        title: "An epidemic",
        intro: "Each community sees its own sick neighbours, and can act without waiting for anyone.",
        question: "An epidemic arrives. How does the Zapatista response go?",
        options: ["Lands about right", "Arrives too late", "Overshoots"],
        answer: 0,
        explain: "It meets the need in under a year, before the disease can spread far. Local units see the problem first-hand: the shortest feedback loop there is.",
        look: "On the Feedback page, the green local line does most of the work.",
        action: { kind: "feedback", label: "The Zapatistas in an epidemic", system: "zp", crisis: "epidemic" },
      },
      {
        title: "A bank run",
        intro: "In a panic, depositors need emergency credit at a scale only a central bank can provide.",
        question: "Same communities, now a bank run. How does it go?",
        options: ["Lands about right", "Arrives too late", "Overshoots"],
        answer: 1,
        explain: "Too late. Local units can't print money, so they cover a small share of the need, and the thin centre can't move fast enough. Some jobs need a centre.",
        look: "The green local line barely moves this time.",
        action: { kind: "feedback", label: "The Zapatistas in a bank run", system: "zp", crisis: "panic" },
      },
      {
        title: "Six hundred years later",
        intro: "Power that is spread out can drift together over time: money, patronage and threats favour whoever already holds most of it.",
        question: "Run 600 years of drift from Rojava's starting point. Where does power end up?",
        options: ["Still spread out", "A few actors pull ahead", "One actor takes over"],
        answer: 0,
        explain: "It stays spread out. High participation keeps rebuilding the checks, so the pull toward the strongest never wins. Lower participation and run it again to see how much depends on it.",
        look: "On the Drift page, the red concentration line stays near the bottom.",
        action: { kind: "drift", label: "Run Rojava's drift", system: "rj" },
      },
    ],
    takeaways: [
      "Without a single centre there is nothing single to capture or knock out, so damage stays local.",
      "But losing the coordinating body can still stop the whole from deciding anything new.",
      "Local units answer local problems fastest. Some jobs, like lending in a panic, need a centre.",
      "Spread-out power stays spread out only while people keep taking part.",
    ],
    openQuestion: "What could your neighbourhood decide for itself today, and what would it still need a larger body for?",
  },
  {
    id: "slide",
    question: "How does a free country slide?",
    blurb: "Follow a plural democracy as pressure builds, checks go unused, and emergencies never end.",
    minutes: 8,
    steps: [
      {
        title: "A stable start",
        intro: "The drift model gives the US its usual forces: moderate pull toward the powerful, solid checks, decent participation, some threat.",
        question: "Run the US for 600 years. Where does power end up?",
        options: ["Still plural", "Concentrating", "Captured"],
        answer: 0,
        explain: "It stays plural: several centres keep balancing each other. Checks pull power back toward the middle faster than it accumulates.",
        look: "On the Drift page, the red concentration line stays low.",
        action: { kind: "drift", label: "Run the US", system: "us" },
      },
      {
        title: "Raise the pressure",
        intro: "Now add a high external threat, and lower participation and the strength of checks.",
        question: "Which gives way first?",
        options: ["The checks", "Participation", "Both at the same moment"],
        answer: 1,
        explain: "Participation collapses first, and a few years later the checks erode to half their strength, because participation is what rebuilds them. Soon after, one actor holds most of the power. The slide feeds itself.",
        look: "Read 'What happened' under the chart, in order.",
        action: { kind: "drift", label: "Run the US under pressure", system: "us", forces: { threat: 90, participation: 25, checks: 35 } },
      },
      {
        title: "Checks nobody uses",
        intro: "Back to the network. A captured President, but now people use only 30% of the checks they have.",
        question: "What follows the President?",
        options: ["Only the military", "The military and the federal agencies", "Everything"],
        answer: 1,
        explain: "The military and the agencies. Nothing in the wiring changed: the slide happens in people's willingness to push back.",
        look: "On the Systems page, count the red nodes.",
        action: { kind: "strike", label: "Captured President, checks at 30%", system: "us", captured: ["pres"], norm: 0.3 },
      },
      {
        title: "The emergency that stays",
        intro: "Emergencies widen what a government may do. In the US a drought response must clear five approval points to start, and to stop.",
        question: "The drought ends in month 48. When does the response settle?",
        options: ["Within a year", "After a few years", "Not in this run"],
        answer: 2,
        explain: "It never settles in the eight years shown. The same delays that made it late make it late to stop. A US national emergency declared over Iran in 1979 has been renewed every year since.",
        look: "On the Feedback page, watch the blue line after the drought ends at 4 years.",
        action: { kind: "feedback", label: "The US in a drought", system: "us", crisis: "drought" },
      },
      {
        title: "Where the slide ends",
        intro: "Russia still holds elections and has courts. Informal power, patronage and the security services, runs alongside them.",
        question: "Capture Russia's President with informal power switched on. How much resists?",
        options: ["The courts and regions resist", "About half resists", "Almost nothing resists"],
        answer: 2,
        explain: "Almost nothing: over 90% falls. The institutions still exist, but every one is wired to the President, formally or informally. This is where a slide ends: the forms remain and the checks are gone.",
        look: "On the Systems page, 'Show informal power' is on. Nearly everything is red.",
        action: { kind: "strike", label: "Capture Russia's President, informal on", system: "ru", captured: ["pres"], informal: true },
      },
    ],
    takeaways: [
      "Under pressure, power slides toward whoever already holds the most.",
      "The slide feeds itself: concentration drains participation, and participation is what rebuilds checks.",
      "The wiring can stay the same while people stop using it.",
      "Crisis powers outlive crises unless someone has to renew them.",
    ],
    openQuestion: "Which early sign of a slide would you watch for first, and who in your society is placed to notice it?",
  },
];
