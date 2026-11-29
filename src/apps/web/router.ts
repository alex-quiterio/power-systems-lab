/** Hash routes: each page is a set of elements marked data-view="<page> ...". */
export const VIEWS = ["overview", "power", "systems", "compare", "scorecard", "drift", "feedback", "lessons", "method"] as const;
export type View = (typeof VIEWS)[number];

const isView = (v: string): v is View => (VIEWS as readonly string[]).includes(v);

export function currentView(): View {
  const h = location.hash.slice(1);
  if (isView(h)) return h;
  if (h.startsWith("m-")) return "method";
  return "overview";
}

export function go(view: View) {
  if (location.hash.slice(1) !== view) location.hash = view;
  else show(view);
}

function show(view: View) {
  document.querySelectorAll<HTMLElement>("[data-view]").forEach((el) => {
    el.hidden = !(el.dataset.view ?? "").split(/\s+/).includes(view);
  });
  document.querySelectorAll<HTMLAnchorElement>("[data-view-link]").forEach((a) => {
    if (a.dataset.viewLink === view) {
      a.setAttribute("aria-current", "page");
      const bar = a.parentElement;
      if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = Math.max(0, a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2);
    } else a.removeAttribute("aria-current");
  });
  const title = document.querySelector<HTMLAnchorElement>(`[data-view-link="${view}"]`)?.textContent?.replace(/^\d+/, "");
  document.title = view === "overview" ? "Power Systems Lab" : `${title} · Power Systems Lab`;
  const anchor = location.hash.slice(1);
  if (anchor.startsWith("m-")) document.getElementById(anchor)?.scrollIntoView();
  else window.scrollTo(0, 0);
}

/** Number keys 1–9 switch pages, unless the viewer is typing or holding a modifier. */
function onKey(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  const el = e.target as HTMLElement | null;
  if (el && (el.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))) return;
  const n = Number(e.key);
  if (!Number.isInteger(n) || n < 1 || n > VIEWS.length) return;
  e.preventDefault();
  document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
  go(VIEWS[n - 1]!);
}

export function mountRouter() {
  window.addEventListener("hashchange", () => show(currentView()));
  window.addEventListener("keydown", onKey);
  show(currentView());
}
