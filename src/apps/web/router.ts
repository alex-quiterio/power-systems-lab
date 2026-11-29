/** Hash routes: each page is a set of elements marked data-view="<page> ...". */
export const VIEWS = ["overview", "systems", "compare", "scorecard", "drift", "lessons"] as const;
export type View = (typeof VIEWS)[number];

const isView = (v: string): v is View => (VIEWS as readonly string[]).includes(v);

export function currentView(): View {
  const h = location.hash.slice(1);
  return isView(h) ? h : "overview";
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
      a.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else a.removeAttribute("aria-current");
  });
  const title = document.querySelector<HTMLAnchorElement>(`[data-view-link="${view}"]`)?.textContent;
  document.title = view === "overview" ? "Power Systems Lab" : `${title} · Power Systems Lab`;
  window.scrollTo(0, 0);
}

export function mountRouter() {
  window.addEventListener("hashchange", () => show(currentView()));
  show(currentView());
}
