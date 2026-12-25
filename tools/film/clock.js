// Runs before the page: replaces every clock with one that record.mjs moves by hand, so each frame is exact however long it takes to draw.
(() => {
  const later = window.setTimeout.bind(window);
  const RealDate = Date;
  const base = RealDate.UTC(2027, 2, 9, 7, 8, 24); // 10:08 in Amman
  let now = 0;
  let id = 1;
  const timers = new Map();
  let frames = new Map();
  window.Date = class extends RealDate {
    constructor(...a) { a.length ? super(...a) : super(base + now); }
    static now() { return base + now; }
  };
  performance.now = () => now;
  const timer = (every) => (fn, ms = 0, ...args) => { timers.set(id, { at: now + Math.max(1, ms), fn, args, every: every && Math.max(1, ms) }); return id++; };
  window.setTimeout = timer(false);
  window.setInterval = timer(true);
  window.clearTimeout = window.clearInterval = (n) => void timers.delete(n);
  window.requestAnimationFrame = (fn) => { frames.set(id, fn); return id++; };
  window.cancelAnimationFrame = (n) => void frames.delete(n);
  const started = new Map();
  const over = new WeakSet(); // a finished animation with a fill stays in getAnimations(): do not play it again
  const settle = () => new Promise((r) => later(r, 0));
  window.__tick = async (ms) => {
    now += ms;
    for (const [n, t] of [...timers].sort((a, b) => a[1].at - b[1].at)) {
      if (t.at > now || !timers.has(n)) continue;
      if (t.every) t.at += t.every; else timers.delete(n);
      t.fn(...t.args);
    }
    const due = frames;
    frames = new Map();
    for (const fn of due.values()) fn(now);
    await settle();
    await settle();
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue; // scroll-driven animations follow the scroll, not the clock
      if (over.has(a)) continue;
      if (!started.has(a)) { a.pause(); started.set(a, now); }
      const t = now - started.get(a);
      const end = a.effect.getComputedTiming().endTime;
      if (t >= end) { a.finish(); started.delete(a); over.add(a); } else a.currentTime = t;
    }
    await settle();
  };
})();
