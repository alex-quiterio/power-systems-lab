import { POWER_FAMILIES, POWER_QUIZ, REFERENCES, type LessonAction } from "@domain";
import { byId, escapeHtml } from "../dom.ts";

/** The Power page: five ways of sorting power into kinds, each with live examples, and a quiz. */
export function mountPower(handlers: { run(action: LessonAction): void }) {
  const nav = byId("pw-nav");
  const families = byId("pw-families");
  nav.innerHTML =
    POWER_FAMILIES.map((f) => `<a class="chip-sm" href="#power" data-jump="pw-${f.id}">${escapeHtml(f.question)}</a>`).join("") +
    `<a class="chip-sm" href="#power" data-jump="pw-quiz">Quiz</a><a class="chip-sm" href="#power" data-jump="kinds">Kinds of systems</a>`;
  nav.querySelectorAll<HTMLAnchorElement>("[data-jump]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById(a.dataset.jump!)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
  );

  families.innerHTML = POWER_FAMILIES.map(
    (f, i) => `<article class="pw-family" id="pw-${f.id}">
      <div class="pw-head">
        <span class="pw-num">${i + 1}</span>
        <div><div class="eyebrow">${escapeHtml(f.question)}</div><h3>${escapeHtml(f.title)}</h3></div>
      </div>
      <p class="pw-intro">${escapeHtml(f.intro)}</p>
      <div class="pw-forms">${f.forms
        .map(
          (form) => `<div class="pw-form">
            <b>${escapeHtml(form.name)}</b>
            <p>${escapeHtml(form.short)}</p>
            <p class="pw-example"><span class="eyebrow">In the lab</span>${escapeHtml(form.example)}</p>
            ${form.action ? `<button type="button" class="btn" data-family="${f.id}" data-form="${form.id}">See it: ${escapeHtml(form.action.label)} →</button>` : ""}
          </div>`,
        )
        .join("")}</div>
      <p class="note pw-refs">${f.refs.map((r) => escapeHtml(REFERENCES[r].full)).join(" · ")}</p>
    </article>`,
  ).join("");
  families.querySelectorAll<HTMLButtonElement>("[data-form]").forEach((b) =>
    b.addEventListener("click", () => {
      const form = POWER_FAMILIES.find((f) => f.id === b.dataset.family)?.forms.find((x) => x.id === b.dataset.form);
      if (form?.action) handlers.run(form.action);
    }),
  );

  // Quiz: one scenario at a time, options from that scenario's family.
  const quiz = byId("pw-quiz-body");
  let index = 0;
  let picked: string | null = null;
  let right = 0;

  function renderQuiz() {
    if (index >= POWER_QUIZ.length) {
      const verdict = right === POWER_QUIZ.length ? "A perfect eye for power." : right >= 7 ? "You read power well." : "Power hides in plain sight. Read the definitions above and try again.";
      quiz.innerHTML = `<p class="pw-score"><b>${right} of ${POWER_QUIZ.length}</b> right. ${verdict}</p>
        <div class="runrow"><button type="button" class="btn primary" data-restart>Try again</button><a class="btn" href="#overview">Take a quest</a></div>`;
      quiz.querySelector("[data-restart]")?.addEventListener("click", () => {
        index = 0;
        right = 0;
        picked = null;
        renderQuiz();
      });
      return;
    }
    const q = POWER_QUIZ[index]!;
    const fam = POWER_FAMILIES.find((f) => f.id === q.family)!;
    const answered = picked !== null;
    quiz.innerHTML = `<div class="pw-progress"><span class="eyebrow">Question ${index + 1} of ${POWER_QUIZ.length} · ${escapeHtml(fam.question)}</span><span class="eyebrow">${right} right</span></div>
      <p class="pw-scenario">${escapeHtml(q.scenario)}</p>
      <div class="pw-options">${fam.forms
        .map((f) => {
          const cls = answered ? (f.id === q.answer ? "right" : f.id === picked ? "wrong" : "") : "";
          return `<button type="button" class="lp-opt ${cls}" data-pick="${f.id}" ${answered ? "disabled" : ""}>${escapeHtml(f.name)}</button>`;
        })
        .join("")}</div>
      ${
        answered
          ? `<div class="lp-reveal"><p>${picked === q.answer ? `<b class="ok">Right.</b> ` : `<b class="bad">Not quite.</b> `}${escapeHtml(q.explain)}</p></div>
             <div class="runrow"><button type="button" class="btn primary" data-next>${index === POWER_QUIZ.length - 1 ? "See your score" : "Next question"}</button></div>`
          : ""
      }`;
    quiz.querySelectorAll<HTMLButtonElement>("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        picked = b.dataset.pick!;
        if (picked === q.answer) right += 1;
        renderQuiz();
      }),
    );
    quiz.querySelector("[data-next]")?.addEventListener("click", () => {
      index += 1;
      picked = null;
      renderQuiz();
    });
  }
  renderQuiz();
}
