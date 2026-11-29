import { CRISES, FEEDBACK_HORIZON, LESSONS, MAX_LAYERS, MAX_VETOES, SYSTEMS, SYSTEM_GROUPS, isSystemKey, totalDelay, type CrisisKey, type FeedbackSample, type Loop, type SystemKey } from "@domain";
import { CHALLENGES, FeedbackSession, OUTCOME_LABELS, type FeedbackEventKind, type Outcome } from "@application";
import { preferences } from "@infrastructure";
import { byId, escapeHtml, prefersReducedMotion, svg } from "../dom.ts";

const KNOBS: Array<{ key: keyof Loop; id: string; max: number; show: (v: number) => string }> = [
  { key: "layers", id: "layers", max: MAX_LAYERS, show: (v) => `${v} layer${v === 1 ? "" : "s"}` },
  { key: "filtering", id: "filter", max: 100, show: (v) => `${v}%` },
  { key: "vetoes", id: "vetoes", max: MAX_VETOES, show: (v) => `${v} point${v === 1 ? "" : "s"}` },
  { key: "gain", id: "gain", max: 100, show: (v) => `${v}%` },
  { key: "local", id: "local", max: 100, show: (v) => `${v}%` },
];
const EVENT_COLOR: Record<FeedbackEventKind, string> = {
  crisis: "var(--captured)",
  local: "var(--mandate)",
  report: "var(--check)",
  action: "var(--command)",
  closed: "var(--ok)",
  overshoot: "var(--captured)",
  eases: "var(--ink)",
  lingers: "var(--check)",
};
const OUTCOMES = Object.keys(OUTCOME_LABELS) as Outcome[];
const STORE = "psl.feedback.v1";
const MONTHS_PER_SECOND = 12;

// Chart geometry.
const W = 640, H = 260, L = 40, R = 10, T = 14, B = 28;
const IW = W - L - R, IH = H - T - B;
const X = (m: number) => L + (m / FEEDBACK_HORIZON) * IW;

interface Saved {
  done: Record<string, true>;
  right: number;
  total: number;
}
function loadSaved(): Saved {
  try {
    const s = JSON.parse(preferences.get(STORE) ?? "") as Partial<Saved>;
    return { done: s.done ?? {}, right: s.right ?? 0, total: s.total ?? 0 };
  } catch {
    return { done: {}, right: 0, total: 0 };
  }
}

export function mountFeedback(handlers: { openLesson(id: string): void }) {
  const session = new FeedbackSession("nk", "drought");
  const saved = loadSaved();
  const save = () => preferences.set(STORE, JSON.stringify(saved));
  let shown = 0; // months revealed so far
  let playing = false;
  let played = false; // once a run has been watched, tuning shows results live
  let guess: Outcome | null = null;
  let scored = false;
  let frame = 0;
  let last = 0;

  const chart = byId<SVGSVGElement>("fb-chart");
  const loopSvg = byId<SVGSVGElement>("fb-loop");
  const yMax = () => Math.max(1.2, ...session.history.map((s) => Math.max(s.need, s.local + s.central))) * 1.08;

  // ── Lessons that use this page ─────────────────────────────
  const lessonRow = byId("fb-lessons");
  lessonRow.innerHTML = LESSONS.filter((l) => l.actions.some((a) => a.kind === "feedback"))
    .map((l) => `<button type="button" class="chip-sm" data-lesson="${l.id}">${escapeHtml(l.title)}</button>`)
    .join("");
  lessonRow.querySelectorAll<HTMLButtonElement>("[data-lesson]").forEach((b) => b.addEventListener("click", () => handlers.openLesson(b.dataset.lesson!)));

  // ── Crisis cards ─────────────────────────────────────────────
  const crises = byId("fb-crises");
  crises.innerHTML = Object.values(CRISES)
    .map((c) => `<button type="button" class="fb-crisis" data-crisis="${c.key}" aria-pressed="false"><b>${escapeHtml(c.name)}</b><span>${escapeHtml(c.story)}</span><span class="fb-stars" data-stars="${c.key}"></span></button>`)
    .join("");
  crises.querySelectorAll<HTMLButtonElement>("[data-crisis]").forEach((b) =>
    b.addEventListener("click", () => {
      session.setCrisis(b.dataset.crisis as CrisisKey);
      newQuestion();
    }),
  );

  // ── System preset and knobs ──────────────────────────────────
  const preset = byId<HTMLSelectElement>("fb-preset");
  preset.innerHTML =
    SYSTEM_GROUPS.map((g) => `<optgroup label="${g.title}">${g.keys.map((k) => `<option value="${k}">${SYSTEMS[k].shortName}</option>`).join("")}</optgroup>`).join("") +
    `<option value="custom" hidden>Your own design</option>`;
  preset.addEventListener("change", () => {
    if (!isSystemKey(preset.value)) return;
    session.load(preset.value);
    newQuestion();
  });
  for (const k of KNOBS) {
    const input = byId<HTMLInputElement>(`fb-${k.id}`);
    input.max = String(k.max);
    input.addEventListener("input", () => {
      session.set(k.key, Number(input.value));
      preset.value = "custom";
      if (played) {
        stop();
        shown = FEEDBACK_HORIZON;
      } else resetGuess();
      render();
    });
  }

  // ── Prediction ───────────────────────────────────────────────
  const guesses = byId("fb-guesses");
  guesses.innerHTML = OUTCOMES.map((o) => `<button type="button" class="btn" data-guess="${o}" aria-pressed="false">${escapeHtml(OUTCOME_LABELS[o])}</button>`).join("");
  guesses.querySelectorAll<HTMLButtonElement>("[data-guess]").forEach((b) =>
    b.addEventListener("click", () => {
      if (scored) return;
      guess = b.dataset.guess as Outcome;
      render();
    }),
  );

  // ── Playback ─────────────────────────────────────────────────
  const playBtn = byId<HTMLButtonElement>("fb-play");
  playBtn.addEventListener("click", () => (playing ? stop() : play()));
  byId("fb-replay").addEventListener("click", () => {
    shown = 0;
    play();
  });

  function play() {
    if (shown >= FEEDBACK_HORIZON) shown = 0;
    if (prefersReducedMotion()) {
      shown = FEEDBACK_HORIZON;
      finish();
      return render();
    }
    playing = true;
    last = performance.now();
    frame = requestAnimationFrame(tick);
    render();
  }
  function stop() {
    playing = false;
    cancelAnimationFrame(frame);
    render();
  }
  function tick(now: number) {
    if (!playing) return;
    const step = Math.floor(((now - last) / 1000) * MONTHS_PER_SECOND);
    if (step > 0) {
      last += (step * 1000) / MONTHS_PER_SECOND;
      shown = Math.min(FEEDBACK_HORIZON, shown + step);
      if (shown >= FEEDBACK_HORIZON) {
        playing = false;
        finish();
      }
      render();
    }
    if (playing) frame = requestAnimationFrame(tick);
  }
  function finish() {
    played = true;
    if (guess && !scored) {
      scored = true;
      saved.total += 1;
      if (guess === session.metrics.outcome) saved.right += 1;
    }
    for (const { challenge, met } of session.challenges) if (met) saved.done[`${session.crisisKey}:${challenge.id}`] = true;
    save();
  }

  function resetGuess() {
    guess = null;
    scored = false;
  }
  function newQuestion() {
    stop();
    shown = 0;
    played = false;
    resetGuess();
    render();
  }

  // ── Rendering ────────────────────────────────────────────────
  function render() {
    const crisis = session.crisis;
    crises.querySelectorAll<HTMLButtonElement>("[data-crisis]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.crisis === session.crisisKey)));
    for (const c of Object.values(CRISES)) {
      const n = CHALLENGES.filter((ch) => saved.done[`${c.key}:${ch.id}`]).length;
      byId(`fb-crises`).querySelector(`[data-stars="${c.key}"]`)!.textContent = `${"★".repeat(n)}${"☆".repeat(CHALLENGES.length - n)}`;
    }
    if (isSystemKey(preset.value) || preset.value === "") preset.value = session.system;
    for (const k of KNOBS) {
      const v = session.loop[k.key];
      byId<HTMLInputElement>(`fb-${k.id}`).value = String(v);
      byId(`fb-${k.id}-out`).textContent = k.show(v);
    }
    byId("fb-delay").textContent = `${totalDelay(session.loop)} months`;
    byId("fb-response").textContent = crisis.response;

    // Prediction state
    const outcome = session.metrics.outcome;
    guesses.querySelectorAll<HTMLButtonElement>("[data-guess]").forEach((b) => {
      const o = b.dataset.guess as Outcome;
      b.setAttribute("aria-pressed", String(o === guess));
      b.disabled = scored;
      b.classList.toggle("right", scored && o === outcome);
      b.classList.toggle("wrong", scored && o === guess && o !== outcome);
    });
    const verdict = byId("fb-verdict");
    if (scored && guess) {
      verdict.innerHTML = guess === outcome ? `<b class="ok">You called it.</b> It ${OUTCOME_LABELS[outcome].toLowerCase().replace(/^lands/, "landed").replace(/^arrives/, "arrived")}.` : `<b class="bad">Not quite.</b> You guessed “${escapeHtml(OUTCOME_LABELS[guess])}”. It was “${escapeHtml(OUTCOME_LABELS[outcome])}”. The reasons are below.`;
    } else if (played) verdict.textContent = "Now tune the dials: the chart updates as you drag. Pick another system or crisis for a new guess.";
    else verdict.textContent = guess ? "Locked in. Press play." : "Pick one, then press play. Or just press play.";
    byId("fb-score").textContent = saved.total ? `Your guesses so far: ${saved.right} of ${saved.total} right` : "";

    playBtn.textContent = playing ? "Pause" : shown > 0 && shown < FEEDBACK_HORIZON ? "Resume" : played ? "Play again" : "Play";
    byId("fb-month").textContent = shown ? `Month ${shown}` : "Month 0";

    drawChart();
    drawLoop(session.history[Math.min(shown, FEEDBACK_HORIZON)]!);
    drawMetrics();
    drawStory();
    drawWhy();
    drawChallenges();
  }

  function drawChart() {
    chart.textContent = "";
    const crisis = session.crisis;
    const top = yMax();
    const low = Math.max(-0.5, Math.min(0, ...session.history.map((s) => s.perceived))) * 1.15;
    const Y = (v: number) => T + (1 - (Math.max(low, v) - low) / (top - low)) * IH;
    svg("rect", { x: X(crisis.onset), y: T, width: X(crisis.end) - X(crisis.onset), height: IH, fill: "var(--captured)", opacity: 0.06 }, chart);
    svg("text", { x: X(crisis.onset) + 6, y: T + 13 }, chart).textContent = `${crisis.name.toLowerCase()}`;
    for (let v = 0; v <= top; v += top > 2 ? 1 : 0.5) {
      svg("line", { x1: L, x2: L + IW, y1: Y(v), y2: Y(v), stroke: "var(--line)" }, chart);
      svg("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, chart).textContent = v.toFixed(1);
    }
    for (let m = 0; m <= FEEDBACK_HORIZON; m += 12) svg("text", { x: X(m), y: H - 8, "text-anchor": "middle" }, chart).textContent = m === 0 ? "month 0" : `${m / 12}y`;

    const upto = session.history.slice(0, shown + 1);
    const line = (pick: (s: FeedbackSample) => number) => upto.map((s, i) => `${i ? "L" : "M"}${X(s.month).toFixed(1)} ${Y(pick(s)).toFixed(1)}`).join(" ");
    if (upto.length > 1) {
      // Shade the gap: red where need is unmet, amber where the response overshoots.
      for (let i = 1; i < upto.length; i++) {
        const s = upto[i]!;
        const r = s.local + s.central;
        if (Math.abs(s.gap) < 0.02) continue;
        svg("rect", { x: X(s.month - 1), width: X(1) - X(0) + 0.5, y: Y(Math.max(r, s.need)), height: Math.abs(Y(r) - Y(s.need)), fill: s.gap > 0 ? "var(--captured)" : "var(--check)", opacity: 0.18 }, chart);
      }
      svg("path", { d: line((s) => s.perceived), fill: "none", stroke: "var(--check)", "stroke-width": 1.5, "stroke-dasharray": "2 3" }, chart);
      svg("path", { d: line((s) => s.local), fill: "none", stroke: "var(--mandate)", "stroke-width": 1.5 }, chart);
      svg("path", { d: line((s) => s.need), fill: "none", stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "6 4" }, chart);
      svg("path", { d: line((s) => s.local + s.central), fill: "none", stroke: "var(--command)", "stroke-width": 2.8, "stroke-linejoin": "round" }, chart);
    }
    for (const ev of session.events) {
      if (ev.month > shown) continue;
      svg("circle", { cx: X(ev.month), cy: T - 6, r: 3.5, fill: EVENT_COLOR[ev.kind] }, chart);
    }
    if (shown > 0 && shown < FEEDBACK_HORIZON) svg("line", { x1: X(shown), x2: X(shown), y1: T, y2: T + IH, stroke: "var(--ink)", opacity: 0.4 }, chart);
    if (shown === 0) {
      svg("text", { x: L + IW / 2, y: T + IH / 2, "text-anchor": "middle", class: "fb-placeholder" }, chart).textContent = "Make your guess, then press play";
    }
  }

  /** The loop itself: news climbs through layers to the centre, orders wait at approval points, then land. */
  function drawLoop(s: FeedbackSample) {
    loopSvg.textContent = "";
    const LW = 1000, top = 52, bottom = 152, colW = 150;
    const midL = colW + 24, midR = LW - colW - 24;
    const box = (x: number, label: string, sub: string) => {
      svg("rect", { x, y: 18, width: colW, height: 170, rx: 10, fill: "var(--surface-2)", stroke: "var(--line)" }, loopSvg);
      svg("text", { x: x + colW / 2, y: 38, "text-anchor": "middle", class: "fb-box-title" }, loopSvg).textContent = label;
      svg("text", { x: x + colW / 2, y: 178, "text-anchor": "middle", class: "fb-box-sub" }, loopSvg).textContent = sub;
    };
    const arrow = (x1: number, x2: number, y: number, color: string) => {
      svg("line", { x1, x2, y1: y, y2: y, stroke: color, "stroke-width": 1.5, opacity: 0.6 }, loopSvg);
      const d = x2 > x1 ? 1 : -1;
      svg("path", { d: `M${x2} ${y} l${-7 * d} -4 l0 8 Z`, fill: color, opacity: 0.8 }, loopSvg);
    };
    const dot = (cx: number, cy: number, v: number, color: string) => {
      const r = Math.min(13, 2 + 9 * Math.sqrt(Math.abs(v)));
      if (Math.abs(v) < 0.01) return;
      svg("circle", { cx, cy, r, fill: v > 0 ? color : "none", stroke: color, "stroke-width": 2 }, loopSvg);
    };

    box(8, "Where it happens", `need ${s.need.toFixed(2)} · got ${(s.local + s.central).toFixed(2)}`);
    box(LW - colW - 8, "The centre", `believes gap ${s.perceived.toFixed(2)}`);
    // Bars inside the world box: need vs response.
    const barMax = yMax();
    const bar = (x: number, v: number, color: string, label: string) => {
      const h = (Math.max(0, v) / barMax) * 96;
      svg("rect", { x, y: 160 - h, width: 26, height: h, rx: 3, fill: color }, loopSvg);
      svg("text", { x: x + 13, y: 58, "text-anchor": "middle", class: "fb-box-sub" }, loopSvg).textContent = label;
    };
    bar(30, s.need, "var(--ink)", "need");
    bar(76, s.local, "var(--mandate)", "local");
    bar(122, s.central, "var(--command)", "centre");
    // Belief gauge in the centre box.
    const cx = LW - colW / 2 - 8;
    dot(cx, 100, s.perceived, "var(--check)");

    const layers = s.inLayers.length;
    const gates = s.inGates.length;
    svg("text", { x: (midL + midR) / 2, y: top - 22, "text-anchor": "middle", class: "fb-lane" }, loopSvg).textContent = layers ? "News climbs, one layer a month, softened at each" : "Direct line: the centre sees the problem itself";
    svg("text", { x: (midL + midR) / 2, y: bottom + 34, "text-anchor": "middle", class: "fb-lane" }, loopSvg).textContent = gates ? "Orders wait, one approval point a month" : "No approval points: orders act next month";
    arrow(colW + 10, LW - colW - 12, top, "var(--check)");
    arrow(LW - colW - 12, colW + 10, bottom, "var(--command)");
    const slots = (n: number, i: number) => midL + ((i + 0.5) / n) * (midR - midL);
    s.inLayers.forEach((v, i) => {
      const x = slots(layers, i);
      svg("rect", { x: x - 17, y: top - 17, width: 34, height: 34, rx: 7, fill: "var(--surface)", stroke: "var(--check)" }, loopSvg);
      dot(x, top, v, "var(--check)");
      svg("text", { x, y: top + 30, "text-anchor": "middle", class: "fb-slot" }, loopSvg).textContent = `L${i + 1}`;
    });
    s.inGates.forEach((v, i) => {
      const x = slots(gates, gates - 1 - i); // first gate nearest the centre
      svg("rect", { x: x - 17, y: bottom - 17, width: 34, height: 34, rx: 3, fill: "var(--surface)", stroke: "var(--command)", "stroke-width": 1.5 }, loopSvg);
      svg("line", { x1: x, x2: x, y1: bottom - 17, y2: bottom + 17, stroke: "var(--command)", opacity: 0.35 }, loopSvg);
      dot(x, bottom, v * 4, "var(--command)");
      svg("text", { x, y: bottom - 24, "text-anchor": "middle", class: "fb-slot" }, loopSvg).textContent = `V${i + 1}`;
    });
  }

  function drawMetrics() {
    const m = session.metrics;
    const done = shown >= FEEDBACK_HORIZON;
    const rel = (v: number | null) => (v === null ? "never" : `+${v} mo`);
    const cell = (label: string, value: string, reach: number | null) => {
      const visible = reach !== null && shown >= session.crisis.onset + reach;
      return `<div class="fb-metric"><small>${label}</small><b>${visible || done ? value : "…"}</b></div>`;
    };
    byId("fb-metrics").innerHTML = [
      cell("Centre hears", rel(m.reportArrives), m.reportArrives),
      cell("First action lands", rel(m.firstAction), m.firstAction),
      cell("Need met", rel(m.closed), m.closed),
      cell("Worst overshoot", `${Math.round(m.overshoot * 100)}%`, FEEDBACK_HORIZON - session.crisis.onset),
      cell("Outlives the problem", m.letGo === null ? "never stops" : `${m.letGo} mo`, FEEDBACK_HORIZON - session.crisis.onset),
    ].join("");
  }

  function drawStory() {
    const list = byId("fb-story");
    const visible = session.events.filter((e) => e.month <= shown);
    list.innerHTML = visible.length
      ? visible
          .map((e) => `<li><span class="ev-dot" style="background:${EVENT_COLOR[e.kind]}"></span><span class="ev-year">m${e.month}</span><span class="ev-body"><b>${escapeHtml(e.title)}</b><span>${escapeHtml(e.text)}</span></span></li>`)
          .join("")
      : `<li class="empty">The story appears here as the months pass.</li>`;
    if (playing) list.scrollTop = list.scrollHeight;
  }

  function drawWhy() {
    const why = byId("fb-why");
    why.hidden = shown < FEEDBACK_HORIZON;
    byId("fb-reasons").innerHTML = session.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
  }

  function drawChallenges() {
    const done = shown >= FEEDBACK_HORIZON;
    byId("fb-challenges").innerHTML = session.challenges
      .map(({ challenge, met }) => {
        const ever = saved.done[`${session.crisisKey}:${challenge.id}`];
        const state = done && met ? "met" : ever ? "ever" : "";
        const mark = done && met ? "✓" : ever ? "★" : "○";
        return `<li class="${state}"><span class="fb-mark" aria-hidden="true">${mark}</span><span><b>${escapeHtml(challenge.title)}</b><span>${escapeHtml(challenge.hint)}</span></span></li>`;
      })
      .join("");
    const n = CHALLENGES.filter((c) => saved.done[`${session.crisisKey}:${c.id}`]).length;
    byId("fb-challenge-note").textContent =
      n === CHALLENGES.length ? "All three for this crisis. Try another crisis: the design that wins here may lose there." : "Stars stay with you. Can one design earn all three? Watch what you give up for each.";
  }

  render();

  return {
    /** Open a system's loop on a crisis, ready for a guess, or playing at once. */
    load(key: SystemKey, crisis?: CrisisKey, overrides: Partial<Loop> = {}, autoplay = false) {
      session.load(key);
      if (crisis) session.setCrisis(crisis);
      Object.assign(session.loop, overrides);
      session.recompute();
      if (Object.keys(overrides).length) preset.value = "custom";
      newQuestion();
      if (autoplay) play();
    },
  };
}
