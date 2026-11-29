/**
 * Animated background: a slow-drifting network of faint nodes. Pulses travel along links
 * (orders, mandates, checks), and every few seconds one node is "captured" and a short
 * cascade ripples out to its neighbours. Draws a single still frame under reduced motion.
 */
interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heat: number;
}
interface Pulse {
  a: number;
  b: number;
  t: number;
  speed: number;
  color: string;
  captured: boolean;
}

const LINK = 150;

export function mountBackdrop() {
  const canvas = document.createElement("canvas");
  canvas.id = "backdrop";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let colors = readColors();
  let w = 0;
  let h = 0;
  let dots: Dot[] = [];
  const pulses: Pulse[] = [];
  let last = performance.now();
  let nextCascade = last + 3000;
  let frame = 0;

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    const v = (name: string) => css.getPropertyValue(name).trim() || "#888";
    return { line: v("--line"), node: v("--muted"), command: v("--command"), mandate: v("--mandate"), check: v("--check"), captured: v("--captured") };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, Math.max(28, (w * h) / 16000)));
    dots = Array.from({ length: count }, (_, i) => dots[i] ?? { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, heat: 0 });
    for (const d of dots) {
      d.x = Math.min(d.x, w);
      d.y = Math.min(d.y, h);
    }
    // A smaller window means fewer dots: drop pulses that ran between dots that no longer exist.
    for (let k = pulses.length - 1; k >= 0; k--) if (pulses[k]!.a >= count || pulses[k]!.b >= count) pulses.splice(k, 1);
    if (reduce.matches) draw();
  }

  function neighbours(i: number): number[] {
    const a = dots[i]!;
    const out: number[] = [];
    dots.forEach((b, j) => {
      if (j !== i && Math.hypot(a.x - b.x, a.y - b.y) < LINK) out.push(j);
    });
    return out;
  }

  function spawnPulse() {
    const i = Math.floor(Math.random() * dots.length);
    const n = neighbours(i);
    if (!n.length) return;
    const kinds = [colors.command, colors.command, colors.mandate, colors.check];
    pulses.push({ a: i, b: n[Math.floor(Math.random() * n.length)]!, t: 0, speed: 0.25 + Math.random() * 0.35, color: kinds[Math.floor(Math.random() * kinds.length)]!, captured: false });
  }

  function cascade() {
    const i = Math.floor(Math.random() * dots.length);
    dots[i]!.heat = 1;
    for (const j of neighbours(i)) pulses.push({ a: i, b: j, t: 0, speed: 0.6, color: colors.captured, captured: true });
  }

  function step(dt: number) {
    for (const d of dots) {
      d.x += d.vx * dt * 0.06;
      d.y += d.vy * dt * 0.06;
      if (d.x < -20) d.x = w + 20;
      if (d.x > w + 20) d.x = -20;
      if (d.y < -20) d.y = h + 20;
      if (d.y > h + 20) d.y = -20;
      d.heat = Math.max(0, d.heat - dt / 2600);
    }
    for (let k = pulses.length - 1; k >= 0; k--) {
      const p = pulses[k]!;
      p.t += (p.speed * dt) / 1000;
      if (p.t >= 1) {
        pulses.splice(k, 1);
        if (p.captured && dots[p.b]!.heat < 0.3) dots[p.b]!.heat = 0.7;
      }
    }
    if (pulses.length < 14 && Math.random() < dt / 260) spawnPulse();
    const now = performance.now();
    if (now > nextCascade) {
      cascade();
      nextCascade = now + 5000 + Math.random() * 4000;
    }
  }

  function draw() {
    ctx!.clearRect(0, 0, w, h);
    ctx!.lineWidth = 1;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i]!;
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j]!;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        ctx!.globalAlpha = 0.55 * (1 - d / LINK);
        ctx!.strokeStyle = colors.line;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }
    }
    for (const p of pulses) {
      const a = dots[p.a]!;
      const b = dots[p.b]!;
      ctx!.globalAlpha = p.captured ? 0.75 : 0.6;
      ctx!.fillStyle = p.color;
      ctx!.beginPath();
      ctx!.arc(a.x + (b.x - a.x) * p.t, a.y + (b.y - a.y) * p.t, p.captured ? 2.4 : 1.8, 0, Math.PI * 2);
      ctx!.fill();
    }
    for (const d of dots) {
      ctx!.globalAlpha = 0.35 + d.heat * 0.5;
      ctx!.fillStyle = d.heat > 0.05 ? colors.captured : colors.node;
      ctx!.beginPath();
      ctx!.arc(d.x, d.y, 2 + d.heat * 2.5, 0, Math.PI * 2);
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;
  }

  function loop(now: number) {
    const dt = Math.min(64, now - last);
    last = now;
    step(dt);
    draw();
    frame = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(frame);
    if (reduce.matches) {
      draw();
      return;
    }
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(frame) : start()));
  reduce.addEventListener("change", start);
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const recolor = () => {
    colors = readColors();
    if (reduce.matches) draw();
  };
  scheme.addEventListener("change", recolor);
  new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  resize();
  start();
}
