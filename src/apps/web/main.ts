import type { LessonAction, SystemKey } from "@domain";
import { mountBench } from "./views/bench.ts";
import { renderKinds } from "./views/kinds.ts";
import { mountScorecards } from "./views/compare.ts";
import { mountDrift } from "./views/drift.ts";
import { mountFeedback } from "./views/feedback.ts";
import { mountPair } from "./views/pair.ts";
import { mountLessons } from "./views/lessons.ts";
import { go, mountRouter } from "./router.ts";
import { mountBackdrop } from "./views/backdrop.ts";
import { renderReferences } from "./views/method.ts";
import { mountLearning } from "./views/learning.ts";
import { mountPower } from "./views/power.ts";

mountBackdrop();
renderKinds();
renderReferences();
const bench = mountBench();
const pair = mountPair();
const drift = mountDrift();
const feedback = mountFeedback({ openLesson: (id) => lessons.open(id) });

const openSystem = (key: SystemKey) => {
  bench.open(key);
  go("systems");
};

mountScorecards({
  onOpen: openSystem,
  onCompare: (key) => {
    pair.openPair(key, pair.right);
    go("compare");
  },
});

/** Sets up a lesson or path experiment on the page that shows it. Paths have already asked their question, so feedback runs play at once. */
function run(action: LessonAction, autoplay = false) {
  if (action.kind === "strike") {
    bench.open(action.system, action);
    go("systems");
  } else if (action.kind === "path") {
    pair.openPath(action.path);
    go("compare");
  } else if (action.kind === "feedback") {
    go("feedback");
    feedback.load(action.system, action.crisis, action.loop, autoplay);
  } else {
    go("drift");
    drift.load(action.system, action.forces);
  }
}

const lessons = mountLessons({ openSystem, run: (action) => run(action) });
mountLearning({ run: (action) => run(action, true), home: () => go("overview") });
mountPower({ run: (action) => run(action) });

mountRouter();
