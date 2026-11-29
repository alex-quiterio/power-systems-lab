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

const lessons = mountLessons({
  openSystem,
  run(action: LessonAction) {
    if (action.kind === "strike") {
      bench.open(action.system, action);
      go("systems");
    } else if (action.kind === "path") {
      pair.openPath(action.path);
      go("compare");
    } else if (action.kind === "feedback") {
      go("feedback");
      feedback.load(action.system, action.crisis, action.loop);
    } else {
      go("drift");
      drift.load(action.system, action.forces);
    }
  },
});

mountRouter();
