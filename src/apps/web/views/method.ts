import { REFERENCES } from "@domain";
import { byId, escapeHtml } from "../dom.ts";

/** The Method page's reference list, sorted by author. */
export function renderReferences() {
  byId("method-refs").innerHTML = Object.values(REFERENCES)
    .map((r) => r.full)
    .sort((a, b) => a.localeCompare(b))
    .map((full) => `<li>${escapeHtml(full)}</li>`)
    .join("");
}
