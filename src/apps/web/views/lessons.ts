import { LESSONS, REFERENCES, SYSTEMS, type LessonAction, type SystemKey } from "@domain";
import { byId, escapeHtml } from "../dom.ts";

export interface LessonHandlers {
  run(action: LessonAction): void;
  openSystem(key: SystemKey): void;
}

/** Lesson cards; clicking one opens a dialog with the full explanation and experiments to try. */
export function mountLessons(handlers: LessonHandlers) {
  const grid = byId("lesson-grid");
  const dialog = byId<HTMLDialogElement>("lesson-dialog");
  grid.innerHTML = LESSONS.map(
    (l, i) => `<button type="button" class="lesson-card" data-lesson="${l.id}">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <b>${escapeHtml(l.title)}</b>
      <span class="sum">${escapeHtml(l.summary)}</span>
      <span class="cites">${l.refs.map((r) => escapeHtml(REFERENCES[r].cite)).join("; ")}</span>
      <span class="more">Read more</span>
    </button>`,
  ).join("");

  function open(id: string) {
    const l = LESSONS.find((x) => x.id === id);
    if (!l) return;
    dialog.innerHTML = `<div class="lesson-detail">
      <div class="lesson-top"><span class="eyebrow">Lesson ${LESSONS.indexOf(l) + 1} of ${LESSONS.length}</span><button type="button" class="btn" data-close aria-label="Close">Close</button></div>
      <h2>${escapeHtml(l.title)}</h2>
      <p class="lead-in">${escapeHtml(l.summary)}</p>
      ${l.detail.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      <div class="eyebrow">In the literature</div>
      <ul class="lesson-refs">${l.refs.map((r) => `<li>${escapeHtml(REFERENCES[r].full)}</li>`).join("")}</ul>
      <div class="eyebrow">Try it</div>
      <div class="lesson-actions">${l.actions.map((a, i) => `<button type="button" class="btn primary" data-action="${i}">${escapeHtml(a.label)}</button>`).join("")}</div>
      <div class="eyebrow">Systems</div>
      <div class="lesson-systems">${l.systems.map((k) => `<button type="button" class="chip-sm" data-system="${k}">${escapeHtml(SYSTEMS[k].shortName)}</button>`).join("")}</div>
      <div class="lesson-nav">
        <button type="button" class="btn" data-step="-1" ${LESSONS.indexOf(l) === 0 ? "disabled" : ""}>Previous</button>
        <button type="button" class="btn" data-step="1" ${LESSONS.indexOf(l) === LESSONS.length - 1 ? "disabled" : ""}>Next</button>
      </div>
    </div>`;
    dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
    dialog.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((b) =>
      b.addEventListener("click", () => {
        dialog.close();
        handlers.run(l.actions[Number(b.dataset.action)]!);
      }),
    );
    dialog.querySelectorAll<HTMLButtonElement>("[data-system]").forEach((b) =>
      b.addEventListener("click", () => {
        dialog.close();
        handlers.openSystem(b.dataset.system as SystemKey);
      }),
    );
    dialog.querySelectorAll<HTMLButtonElement>("[data-step]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = LESSONS[LESSONS.indexOf(l) + Number(b.dataset.step)];
        if (next) open(next.id);
      }),
    );
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  grid.querySelectorAll<HTMLButtonElement>("[data-lesson]").forEach((b) => b.addEventListener("click", () => open(b.dataset.lesson!)));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  return { open };
}
