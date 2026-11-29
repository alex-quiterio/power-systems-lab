import { RECORD_FIELDS, SYSTEM_TYPES, TERMS, type PowerSystem } from "@domain";
import { escapeHtml } from "../dom.ts";

export function renderRecord(el: HTMLElement, system: PowerSystem, group: string) {
  const fields = RECORD_FIELDS.map((f) => `<div><dt>${escapeHtml(f)}</dt><dd>${escapeHtml(system.record[f])}</dd></div>`).join("");
  const type = SYSTEM_TYPES[system.key];
  const terms = type.terms.map((t) => `<li><b>${escapeHtml(TERMS[t].term)}.</b> ${escapeHtml(TERMS[t].definition)}</li>`).join("");
  el.innerHTML = `<div class="eyebrow">Record · ${escapeHtml(group)}</div><h2>${escapeHtml(system.name)}</h2><p class="regime">${escapeHtml(type.label)}</p><ul class="terms">${terms}</ul><dl>${fields}</dl><p class="lesson">${escapeHtml(system.lesson)}</p>`;
}
