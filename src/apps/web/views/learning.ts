import { LEARNING_PATHS, QUEST_CHAPTERS, type LearningPath, type LessonAction } from "@domain";
import { preferences } from "@infrastructure";
import { byId, escapeHtml } from "../dom.ts";

const STORE = "psl.paths.v1";

interface Saved {
  active: { id: string; step: number } | null;
  /** Per path, per step: the option the viewer picked, -1 for "ran without guessing", null for not run yet. */
  answers: Record<string, Array<number | null>>;
  collapsed: boolean;
  /** Completed quests: the best number of guesses called right. Survives replays. */
  done: Record<string, number>;
}

function load(): Saved {
  try {
    const s = JSON.parse(preferences.get(STORE) ?? "") as Partial<Saved>;
    return { active: s.active ?? null, answers: s.answers ?? {}, collapsed: !!s.collapsed, done: s.done ?? {} };
  } catch {
    return { active: null, answers: {}, collapsed: false, done: {} };
  }
}

export interface LearningHandlers {
  run(action: LessonAction): void;
  home(): void;
}

/** Guided paths: a quest map on the Overview, a dock that walks through each step, and an insight card at the end. */
export function mountLearning(handlers: LearningHandlers) {
  const saved = load();
  const save = () => preferences.set(STORE, JSON.stringify(saved));
  const grid = byId("lp-grid");
  const dock = byId("lp-dock");
  const insight = byId<HTMLDialogElement>("lp-insight");
  let pick: number | null = null; // the option selected on the current step, before running

  const pathOf = (id: string) => LEARNING_PATHS.find((p) => p.id === id);
  const answersOf = (p: LearningPath) => (saved.answers[p.id] ??= p.steps.map(() => null));
  const rightCount = (p: LearningPath) => answersOf(p).filter((a, i) => a === p.steps[i]!.answer).length;
  const finished = (p: LearningPath) => answersOf(p).every((a) => a !== null);

  /** The quest map: four chapters along a trail, one station per path, with the next suggested quest lit up. */
  function renderGrid() {
    const order = QUEST_CHAPTERS.flatMap((c) => c.paths);
    const next = order.find((id) => !(id in saved.done));
    const completed = order.filter((id) => id in saved.done).length;
    const right = order.reduce((n, id) => n + (saved.done[id] ?? 0), 0);
    const total = order.reduce((n, id) => n + (pathOf(id)?.steps.length ?? 0), 0);
    let number = 0;
    const station = (id: string) => {
      const p = pathOf(id)!;
      number += 1;
      const ran = answersOf(p).filter((a) => a !== null).length;
      const isDone = id in saved.done;
      const inProgress = ran > 0 && !finished(p);
      const state = isDone ? "done" : inProgress ? "going" : id === next ? "next" : "";
      const best = saved.done[id];
      const stars = isDone ? `<span class="q-stars" aria-label="${best} of ${p.steps.length} called right">${"★".repeat(best!)}${"☆".repeat(p.steps.length - best!)}</span>` : "";
      const meta = isDone ? stars : inProgress ? `${ran} of ${p.steps.length} steps done` : `${p.steps.length} steps · ${p.minutes} min`;
      const cta = inProgress ? "Continue" : isDone ? "Replay" : id === next ? "Start here" : "Start";
      return `<li class="q-station ${state}">
        <button type="button" data-path="${p.id}">
          <span class="q-badge" aria-hidden="true">${isDone ? "✓" : number}</span>
          <span class="q-text">
            ${state === "next" ? `<span class="q-flag">Next quest</span>` : ""}
            <b>${escapeHtml(p.question)}</b>
            <span class="q-blurb">${escapeHtml(p.blurb)}</span>
            <span class="q-meta">${meta}</span>
            <span class="q-cta">${cta} →</span>
          </span>
        </button>
      </li>`;
    };
    grid.innerHTML = `
      <div class="q-progress">
        <div class="q-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${order.length}" aria-valuenow="${completed}" aria-label="Quests completed"><i style="width:${(completed / order.length) * 100}%"></i></div>
        <span><b>${completed} of ${order.length}</b> quests complete${completed ? ` · <b>${right} of ${total}</b> guesses right` : ""}${completed === order.length ? " · every quest done. Replay one to beat your score." : ""}</span>
      </div>
      <ol class="q-map">${QUEST_CHAPTERS.map(
        (c, i) => `<li class="q-chapter${c.paths.every((id) => id in saved.done) ? " done" : ""}">
          <div class="q-chapter-head"><span class="eyebrow">Chapter ${i + 1}</span><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.blurb)}</p></div>
          <ol class="q-stations">${c.paths.map(station).join("")}</ol>
        </li>`,
      ).join("")}</ol>`;
    grid.querySelectorAll<HTMLButtonElement>("[data-path]").forEach((b) => b.addEventListener("click", () => start(b.dataset.path!)));
  }

  function start(id: string) {
    const p = pathOf(id);
    if (!p) return;
    if (finished(p)) saved.answers[p.id] = p.steps.map(() => null);
    const first = answersOf(p).findIndex((a) => a === null);
    saved.active = { id, step: Math.max(0, first) };
    saved.collapsed = false;
    pick = null;
    save();
    render();
  }

  function exit() {
    saved.active = null;
    save();
    render();
  }

  function goStep(i: number) {
    if (!saved.active) return;
    saved.active.step = i;
    pick = null;
    save();
    render();
  }

  function runStep() {
    const p = saved.active && pathOf(saved.active.id);
    if (!p || !saved.active) return;
    const i = saved.active.step;
    answersOf(p)[i] = pick ?? -1;
    save();
    handlers.run(p.steps[i]!.action);
    render();
  }

  function renderDock() {
    const p = saved.active && pathOf(saved.active.id);
    document.body.classList.toggle("lp-on", !!p);
    if (!p || !saved.active) {
      dock.hidden = true;
      return;
    }
    dock.hidden = false;
    const i = saved.active.step;
    const s = p.steps[i]!;
    const ans = answersOf(p)[i] ?? null;
    const ran = ans !== null;
    const dots = p.steps
      .map((_, k) => {
        const a = answersOf(p)[k];
        const cls = [k === i ? "on" : "", a === null ? "" : a === p.steps[k]!.answer ? "right" : "ran"].join(" ");
        return `<button type="button" class="${cls}" data-goto="${k}" aria-label="Step ${k + 1}"></button>`;
      })
      .join("");
    const head = `<div class="lp-head">
      <span class="eyebrow">Path · step ${i + 1} of ${p.steps.length}</span>
      <span class="lp-steps">${dots}</span>
      <button type="button" class="lp-icon" data-collapse aria-expanded="${!saved.collapsed}" aria-label="${saved.collapsed ? "Expand" : "Collapse"} the path panel">${saved.collapsed ? "▴" : "▾"}</button>
      <button type="button" class="lp-icon" data-exit aria-label="Leave the path">✕</button>
    </div>`;
    if (saved.collapsed) {
      dock.innerHTML = `${head}<button type="button" class="lp-mini" data-collapse>${escapeHtml(s.title)}</button>`;
    } else {
      const options = s.options
        .map((o, k) => {
          const state = ran ? (k === s.answer ? "right" : k === ans ? "wrong" : "") : k === pick ? "picked" : "";
          return `<button type="button" class="lp-opt ${state}" data-pick="${k}" ${ran ? "disabled" : ""} aria-pressed="${k === (ran ? ans : pick)}">${escapeHtml(o)}</button>`;
        })
        .join("");
      const verdict = !ran ? "" : ans === s.answer ? `<b class="ok">You called it.</b> ` : ans === -1 ? "" : `<b class="bad">Not quite.</b> `;
      const last = i === p.steps.length - 1;
      dock.innerHTML = `${head}
        <div class="lp-body">
          <p class="lp-q">${escapeHtml(p.question)}</p>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.intro)}</p>
          <p class="lp-ask">${escapeHtml(s.question)}</p>
          <div class="lp-opts">${options}</div>
          ${
            ran
              ? `<div class="lp-reveal"><p>${verdict}${escapeHtml(s.explain)}</p><p class="lp-look"><b>Look:</b> ${escapeHtml(s.look)} Fold this panel with ▾ to see the whole page.</p></div>`
              : `<p class="note">${pick === null ? "Make a guess first, then run the experiment." : "Locked in."}</p>`
          }
          <div class="lp-actions">
            <button type="button" class="btn" data-back ${i === 0 ? "disabled" : ""}>Back</button>
            ${ran ? `<button type="button" class="btn" data-rerun>Show again</button>` : ""}
            ${ran ? `<button type="button" class="btn primary" data-next>${last ? "See your insights" : "Next step"}</button>` : `<button type="button" class="btn primary" data-run>Run it and see</button>`}
          </div>
        </div>`;
    }
    dock.querySelectorAll<HTMLButtonElement>("[data-collapse]").forEach((b) =>
      b.addEventListener("click", () => {
        saved.collapsed = !saved.collapsed;
        save();
        renderDock();
      }),
    );
    dock.querySelector("[data-exit]")?.addEventListener("click", exit);
    dock.querySelectorAll<HTMLButtonElement>("[data-goto]").forEach((b) => b.addEventListener("click", () => goStep(Number(b.dataset.goto))));
    dock.querySelectorAll<HTMLButtonElement>("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        pick = Number(b.dataset.pick);
        renderDock();
      }),
    );
    dock.querySelector("[data-run]")?.addEventListener("click", runStep);
    dock.querySelector("[data-rerun]")?.addEventListener("click", () => handlers.run(s.action));
    dock.querySelector("[data-back]")?.addEventListener("click", () => goStep(i - 1));
    dock.querySelector("[data-next]")?.addEventListener("click", () => (i === p.steps.length - 1 ? showInsight(p) : goStep(i + 1)));
  }

  function insightText(p: LearningPath): string {
    const ans = answersOf(p);
    return [
      `Power Systems Lab: ${p.question}`,
      "",
      "What I learned:",
      ...p.takeaways.map((t) => `- ${t}`),
      "",
      `My guesses: ${rightCount(p)} of ${p.steps.length} right`,
      ...p.steps.map((s, i) => `- ${s.question} ${ans[i] === s.answer ? "✓" : "✗"} ${s.options[s.answer]}`),
      "",
      `A question to keep: ${p.openQuestion}`,
      "",
      "https://alex-quiterio.github.io/power-systems-lab/",
    ].join("\n");
  }

  function showInsight(p: LearningPath) {
    const ans = answersOf(p);
    const right = rightCount(p);
    const firstTime = !(p.id in saved.done);
    saved.done[p.id] = Math.max(saved.done[p.id] ?? 0, right);
    const completed = QUEST_CHAPTERS.flatMap((c) => c.paths).filter((id) => id in saved.done).length;
    const quests = LEARNING_PATHS.length;
    const n = p.steps.length;
    const mood = right === n ? "Every hunch held up." : right >= n - 1 ? "Sharp hunches." : right >= n / 2 ? "Some of the model surprised you." : "The model surprised you. That's where the learning is.";
    insight.innerHTML = `<div class="lesson-detail lp-insight-body">
      <div class="lesson-top"><span class="eyebrow">${firstTime ? "Quest complete" : "Quest replayed"} · ${completed} of ${quests} done</span><button type="button" class="btn" data-close>Close</button></div>
      <h2>${escapeHtml(p.question)}</h2>
      <p class="lp-score"><b>${right} of ${n}</b> guesses right. ${mood}</p>
      <div class="eyebrow">What to take away</div>
      <ol class="lp-takeaways">${p.takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ol>
      <div class="eyebrow">Your guesses</div>
      <ul class="lp-answers">${p.steps
        .map((s, i) => {
          const ok = ans[i] === s.answer;
          const yours = ans[i] !== null && ans[i]! >= 0 ? s.options[ans[i]!] : "no guess";
          return `<li class="${ok ? "right" : ""}"><span aria-hidden="true">${ok ? "✓" : "✗"}</span><span><b>${escapeHtml(s.title)}</b> You said “${escapeHtml(yours!)}”${ok ? "" : `. It was “${escapeHtml(s.options[s.answer]!)}”`}.</span></li>`;
        })
        .join("")}</ul>
      <div class="lp-open"><div class="eyebrow">A question to keep</div><p>${escapeHtml(p.openQuestion)}</p></div>
      <div class="lesson-actions">
        <button type="button" class="btn primary" data-copy>Copy as text</button>
        <button type="button" class="btn" data-home>Try another path</button>
      </div>
      <p class="note" data-copied aria-live="polite"></p>
    </div>`;
    insight.querySelector("[data-close]")?.addEventListener("click", () => insight.close());
    insight.querySelector("[data-home]")?.addEventListener("click", () => {
      insight.close();
      handlers.home();
    });
    insight.querySelector("[data-copy]")?.addEventListener("click", async () => {
      const note = insight.querySelector<HTMLElement>("[data-copied]")!;
      try {
        await navigator.clipboard.writeText(insightText(p));
        note.textContent = "Copied. Paste it into your notes, or send it to a friend.";
      } catch {
        note.textContent = "Couldn't reach the clipboard. Select the text above to copy it.";
      }
    });
    saved.active = null;
    save();
    render();
    if (!insight.open) insight.showModal();
    insight.scrollTop = 0;
  }

  insight.addEventListener("click", (e) => {
    if (e.target === insight) insight.close();
  });

  function render() {
    renderGrid();
    renderDock();
  }

  render();
  return { start };
}
