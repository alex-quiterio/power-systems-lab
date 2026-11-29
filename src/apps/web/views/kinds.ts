import { SYSTEMS, SYSTEM_GROUPS, SYSTEM_TYPES, TERMS, type TermKey } from "@domain";
import { byId, escapeHtml } from "../dom.ts";
import { go } from "../router.ts";

/** Definitions of the four groups, each listing its systems as shortcuts into the experiment. */
export function renderKinds() {
  byId("kinds-grid").innerHTML = SYSTEM_GROUPS.map(
    (g) => `<article class="kind">
      <h3>${escapeHtml(g.title)}</h3>
      <p>${escapeHtml(g.definition)}</p>
      <div class="eyebrow">Signs</div>
      <ul>${g.signs.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
      <div class="kind-systems">${g.keys
        .map((k) => `<button type="button" class="chip" data-system="${k}"><b>${escapeHtml(SYSTEMS[k].shortName)}</b><span>${escapeHtml(SYSTEM_TYPES[k].label)}</span></button>`)
        .join("")}</div>
    </article>`,
  ).join("");
  byId("glossary").innerHTML = (Object.keys(TERMS) as TermKey[])
    .map((k) => `<div><dt>${escapeHtml(TERMS[k].term)}</dt><dd>${escapeHtml(TERMS[k].definition)}</dd></div>`)
    .join("");
  byId("kinds-grid").querySelectorAll<HTMLButtonElement>("button[data-system]").forEach((b) =>
    b.addEventListener("click", () => {
      document.getElementById(`tab-${b.dataset.system}`)?.click();
      go("systems");
    }),
  );
}
