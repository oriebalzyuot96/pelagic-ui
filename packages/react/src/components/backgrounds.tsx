// backgrounds — animated scenes for heroes and sections. Each is a section with a decorative, aria-hidden layer and your content on top.
// Scenes read the theme's own colors, stop while off screen or in a hidden tab, can be paused, and draw one still frame under reduced motion.
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { cssVars, Glyph, isArabic, seeded, type LocaleProps } from './kit';
import { useReducedMotion } from './motion';

export interface SceneProps extends Omit<HTMLAttributes<HTMLElement>, 'color'>, LocaleProps {
  as?: ElementType;
  children?: ReactNode;
  /** 0.25–2: how much there is of everything. */
  density?: number;
  /** 0.25–2. */
  speed?: number;
  /** React to the pointer (never required for anything). */
  interactive?: boolean;
  /** Soft surface-colored glow behind the content that keeps text readable. */
  veil?: boolean;
  /** Pause / play button (WCAG 2.2.2). Turn off only if the page has its own. */
  pauseButton?: boolean;
  pauseLabel?: string;
  playLabel?: string;
}

/* ---------- Engine ---------- */

interface Pointer { x: number; y: number; vx: number; vy: number; inside: boolean; down: boolean }
interface Stage { ctx: CanvasRenderingContext2D; w: number; h: number; density: number; color: Record<string, string>; pointer: Pointer; rand: (n: number) => number }
interface Scene { frame(dt: number, t: number): void; press?(x: number, y: number): void }
type SceneFactory = (s: Stage) => Scene;
const TAU = Math.PI * 2;
const COLORS = ['primary', 'ink', 'text', 'muted', 'surface', 'warm', 'rose', 'leaf', 'sky', 'line'] as const;

function SceneShell({ name, factory, as: Tag = 'section', children, density = 1, speed = 1, interactive = true, veil = true, pauseButton = true, pauseLabel, playLabel, locale, className, style, ...rest }: SceneProps & { name: string; factory: SceneFactory }) {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const palette = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const still = paused || reduced;
  const stillRef = useRef(still);
  const wake = useRef<() => void>(() => {});
  stillRef.current = still;
  useEffect(() => wake.current(), [still]);
  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    const ctx = cv?.getContext?.('2d');
    if (!el || !cv || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;
    let scene: Scene | null = null;
    const pointer: Pointer = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false, down: false };
    const stage: Stage = { ctx, w: 0, h: 0, density: Math.min(2, Math.max(0.25, density)), color: {}, pointer, rand: seeded };
    const readColors = () => {
      const spots = palette.current?.children;
      if (spots) COLORS.forEach((c, i) => (stage.color[c] = getComputedStyle(spots[i]).color || '#888'));
    };
    const paint = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, stage.w, stage.h);
      time += dt;
      ctx.globalAlpha = 1;
      scene?.frame(dt, time);
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;
    };
    const tick = (now: number) => {
      raf = 0;
      if (stillRef.current || !visible || document.hidden) return;
      paint(Math.min(0.05, (now - last) / 1000) * speed);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (raf || stillRef.current || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wake.current = run;
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h || (w === stage.w && h === stage.h)) return;
      stage.w = w;
      stage.h = h;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      scene = factory(stage);
      // Settle the scene, so the first (or only) frame already looks natural.
      for (let i = 0; i < 90; i++) paint(1 / 30);
    };
    const recolor = () => {
      readColors();
      if (stage.w) paint(0);
    };
    readColors();
    resize();
    run();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(el);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }) : null;
    io?.observe(el);
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(recolor) : null;
    mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-accent', 'data-theme-preset', 'data-a11y-contrast', 'style'] });
    const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    scheme?.addEventListener?.('change', recolor);
    document.addEventListener('visibilitychange', run);
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const move = (e: PointerEvent) => {
      const [x, y] = at(e);
      if (pointer.inside) {
        pointer.vx = x - pointer.x;
        pointer.vy = y - pointer.y;
      }
      Object.assign(pointer, { x, y, inside: true });
    };
    const leave = () => Object.assign(pointer, { x: -9999, y: -9999, inside: false, down: false });
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button, input, textarea, select, label')) return;
      pointer.down = true;
      if (!stillRef.current) scene?.press?.(...at(e));
    };
    const up = () => (pointer.down = false);
    if (interactive) {
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      el.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      mo?.disconnect();
      scheme?.removeEventListener?.('change', recolor);
      document.removeEventListener('visibilitychange', run);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      wake.current = () => {};
    };
  }, [factory, density, speed, interactive]);
  const ar = isArabic(locale);
  return (
    <Tag ref={host} className={cx('pl-scene', `pl-scene--${name}`, className)} style={style} {...rest}>
      <canvas ref={canvas} className="pl-scene__canvas" aria-hidden="true" />
      <span ref={palette} hidden className="pl-scene__palette">{COLORS.map((c) => <i key={c} data-c={c} />)}</span>
      <div className="pl-scene__content" data-veil={veil || undefined}>{children}</div>
      {pauseButton && !reduced && (
        <button type="button" className="pl-motion-toggle pl-scene__pause" aria-label={paused ? playLabel ?? (ar ? 'تشغيل الحركة' : 'Play animation') : pauseLabel ?? (ar ? 'إيقاف الحركة' : 'Pause animation')} onClick={() => setPaused((p) => !p)}>
          <Glyph name={paused ? 'play' : 'pause'} size={14} filled={paused} />
        </button>
      )}
    </Tag>
  );
}
const scene = (name: string, factory: SceneFactory) =>
  function SceneBackground(props: SceneProps) {
    return <SceneShell name={name} factory={factory} {...props} />;
  };
const many = (s: Stage, per: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, (s.w * s.h) / per)) * s.density);
const wrap = (v: number, lo: number, hi: number) => (v < lo ? hi : v > hi ? lo : v);
/** Shortest signed turn from angle a to angle b. */
const turnTo = (a: number, b: number) => ((((b - a) % TAU) + Math.PI * 3) % TAU) - Math.PI;

/* ---------- Snowfall ---------- */

const snow: SceneFactory = (s) => {
  const { ctx, rand, pointer } = s;
  const flakes = Array.from({ length: many(s, 5200, 40, 220) }, (_, i) => ({ x: rand(i) * s.w, y: rand(i + 500) * s.h, z: 0.3 + rand(i + 900) * 0.7, p: rand(i + 70) * TAU, vx: 0, vy: 0, crystal: rand(i + 40) > 0.88 }));
  return {
    frame(dt, t) {
      ctx.fillStyle = ctx.strokeStyle = s.color.line;
      ctx.lineWidth = 1;
      for (const f of flakes) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 1) {
          const k = (1 - d / 130) * dt;
          // Moving pushes flakes along; holding the button swirls them around the pointer.
          f.vx += pointer.vx * 6 * k + (pointer.down ? (-dy / d) * 420 * k : 0);
          f.vy += pointer.vy * 6 * k + (pointer.down ? (dx / d) * 420 * k : 0);
        }
        f.vx *= 0.96;
        f.vy *= 0.96;
        f.x = wrap(f.x + (Math.sin(t * 0.7 + f.p) * 14 * f.z + f.vx) * dt, -12, s.w + 12);
        f.y = f.y > s.h + 12 ? -12 : f.y + (18 + 42 * f.z + f.vy) * dt;
        ctx.globalAlpha = 0.25 + f.z * 0.6;
        if (f.crystal) {
          const r = 4 + f.z * 5;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(t * 0.3 + f.p);
          ctx.beginPath();
          for (let a = 0; a < 6; a++) {
            ctx.rotate(TAU / 6);
            ctx.moveTo(0, 0);
            ctx.lineTo(0, r);
            ctx.moveTo(-r * 0.25, r * 0.85);
            ctx.lineTo(0, r * 0.6);
            ctx.lineTo(r * 0.25, r * 0.85);
          }
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, 0.8 + f.z * 2, 0, TAU);
          ctx.fill();
        }
      }
    },
    press(x, y) {
      for (const f of flakes) {
        const d = Math.hypot(f.x - x, f.y - y);
        if (d < 150 && d > 1) {
          f.vx += ((f.x - x) / d) * (150 - d) * 3;
          f.vy += ((f.y - y) / d) * (150 - d) * 3;
        }
      }
    },
  };
};
/** Drifting snow. The pointer stirs it, a click bursts it, holding swirls it. */
export const SnowfallBackground = scene('snow', snow);

/* ---------- Blossom ---------- */

const blossom: SceneFactory = (s) => {
  const { ctx, rand, pointer } = s;
  interface Twig { x: number; y: number; a: number; len: number; w: number; depth: number; kids: Twig[]; bloom: number }
  let n = 0;
  const grow = (a: number, len: number, w: number, depth: number): Twig => {
    const id = ++n;
    const kids: Twig[] = [];
    if (depth < 5) {
      kids.push(grow((rand(id) - 0.5) * 0.5, len * 0.82, w * 0.72, depth + 1));
      if (rand(id + 50) > 0.25) kids.push(grow((rand(id + 90) > 0.5 ? 1 : -1) * (0.5 + rand(id + 20) * 0.5), len * 0.62, w * 0.55, depth + 1));
    }
    return { x: 0, y: 0, a, len, w, depth, kids, bloom: depth > 1 ? 0.6 + rand(id + 7) * 0.7 : 0 };
  };
  const unit = Math.min(s.w * 0.13, s.h * 0.24);
  const trees = [{ x: -4, y: s.h * 0.1, a: 0.42, t: grow(0, unit, 7, 0) }, { x: s.w + 4, y: s.h * 0.02, a: Math.PI - 0.62, t: grow(0, unit * 0.85, 6, 0) }];
  const tips: Array<[number, number]> = [];
  const petals = Array.from({ length: many(s, 11000, 18, 90) }, (_, i) => ({ x: rand(i) * s.w, y: rand(i + 300) * s.h, r: 3 + rand(i + 60) * 3.5, p: rand(i + 5) * TAU, vx: 0, vy: 0 }));
  let shake = 0;
  let gust = 0;
  const flower = (x: number, y: number, r: number, spin: number) => {
    ctx.fillStyle = s.color.rose;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = spin + (k * TAU) / 5;
      const px = x + Math.cos(a) * r * 0.62;
      const py = y + Math.sin(a) * r * 0.62;
      ctx.moveTo(px + r * 0.55, py);
      ctx.arc(px, py, r * 0.55, 0, TAU);
    }
    ctx.fill();
    ctx.fillStyle = s.color.warm;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.24, 0, TAU);
    ctx.fill();
  };
  const draw = (b: Twig, x: number, y: number, a: number, t: number) => {
    const sway = Math.sin(t * 0.9 + b.depth * 0.8 + b.len) * 0.012 * (b.depth + 1) + gust * 0.02 * (b.depth + 1) + Math.sin(t * 26 + b.depth) * shake * 0.05;
    const ang = a + b.a + sway;
    const ex = x + Math.cos(ang) * b.len;
    const ey = y + Math.sin(ang) * b.len;
    ctx.strokeStyle = s.color.muted;
    ctx.lineWidth = Math.max(1, b.w);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    for (const k of b.kids) draw(k, ex, ey, ang, t);
    if (b.bloom) {
      flower(ex, ey, 6 * b.bloom + 2, b.len + ang);
      tips.push([ex, ey]);
    }
  };
  return {
    frame(dt, t) {
      gust += (Math.max(-1.5, Math.min(1.5, pointer.vx / 12)) - gust) * Math.min(1, dt * 3);
      shake *= Math.exp(-dt * 2.2);
      tips.length = 0;
      ctx.globalAlpha = 0.85;
      for (const tr of trees) draw(tr.t, tr.x, tr.y, tr.a, t);
      ctx.fillStyle = s.color.rose;
      for (const p of petals) {
        const near = Math.hypot(p.x - pointer.x, p.y - pointer.y) < 140;
        p.vx = p.vx * 0.97 + (near ? pointer.vx * 0.5 : 0);
        p.vy = p.vy * 0.97 + (near ? pointer.vy * 0.4 : 0);
        p.x = wrap(p.x + (12 + Math.sin(t + p.p) * 20 + gust * 30 + p.vx * 6) * dt, -14, s.w + 14);
        p.y += (16 + p.r * 3 + Math.cos(t * 1.3 + p.p) * 8 + p.vy * 6) * dt;
        if (p.y > s.h + 14) {
          const tip = tips[Math.floor(rand(t + p.p) * tips.length)];
          [p.x, p.y] = tip ?? [rand(t) * s.w, -10];
        }
        ctx.globalAlpha = 0.75;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(t * 0.8 + p.p);
        ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(t * 1.4 + p.p)));
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.quadraticCurveTo(p.r * 1.2, 0, 0, p.r);
        ctx.quadraticCurveTo(-p.r * 1.2, 0, 0, -p.r);
        ctx.fill();
        ctx.restore();
      }
    },
    press() {
      shake = 1;
      petals.slice(0, 14).forEach((p, i) => {
        const tip = tips[(i * 7) % Math.max(1, tips.length)];
        if (tip) [p.x, p.y] = tip;
      });
    },
  };
};
/** Two flowering branches and falling petals. The pointer makes wind; a click shakes the branches. */
export const BlossomBackground = scene('blossom', blossom);

/* ---------- Butterfly meadow ---------- */

const meadow: SceneFactory = (s) => {
  const { ctx, rand, pointer } = s;
  const stems = Array.from({ length: many(s, 6500, 26, 120) }, (_, i) => ({ x: (i + rand(i) * 0.9) * (s.w / many(s, 6500, 26, 120)), h: s.h * (0.1 + rand(i + 20) * 0.22), p: rand(i + 9) * TAU, kind: rand(i + 77), c: (['rose', 'warm', 'primary', 'sky'] as const)[Math.floor(rand(i + 31) * 4)] }));
  const flowers = stems.filter((f) => f.kind > 0.6);
  const flies = Array.from({ length: Math.round(Math.max(3, Math.min(9, s.w / 150)) * s.density) }, (_, i) => ({ x: rand(i + 3) * s.w, y: s.h * (0.15 + rand(i + 8) * 0.5), a: rand(i) * TAU, tx: rand(i + 12) * s.w, ty: s.h * 0.3, rest: 0, p: rand(i + 2) * 9, size: 7 + rand(i + 4) * 6, c: (['primary', 'rose', 'warm', 'sky'] as const)[i % 4], n: i }));
  const tip = (f: (typeof stems)[number], t: number) => [f.x + Math.sin(t * 0.9 + f.p) * f.h * 0.08, s.h - f.h] as const;
  return {
    frame(dt, t) {
      for (const f of stems) {
        const [x, y] = tip(f, t);
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = s.color.leaf;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(f.x, s.h + 2);
        ctx.quadraticCurveTo(f.x, s.h - f.h * 0.6, x, y);
        ctx.stroke();
        if (f.kind <= 0.6) continue;
        const r = 3 + f.kind * 4;
        ctx.fillStyle = s.color[f.c];
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const px = x + Math.cos((k * TAU) / 6) * r * 0.75;
          const py = y + Math.sin((k * TAU) / 6) * r * 0.75;
          ctx.moveTo(px + r * 0.5, py);
          ctx.arc(px, py, r * 0.5, 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = s.color.surface;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.4, 0, TAU);
        ctx.fill();
      }
      for (const b of flies) {
        const scared = Math.hypot(b.x - pointer.x, b.y - pointer.y) < 80;
        if (scared) b.rest = 0;
        if (b.rest > 0) {
          b.rest -= dt;
          if (b.rest <= 0) [b.tx, b.ty] = [rand(t + b.n) * s.w, s.h * (0.1 + rand(t * 2 + b.n) * 0.45)];
        } else {
          const d = Math.hypot(b.tx - b.x, b.ty - b.y);
          if (d < 12) {
            const f = flowers[Math.floor(rand(t + b.n * 3) * flowers.length)];
            if (f && b.ty > s.h * 0.6) b.rest = 1.5 + rand(t) * 3;
            else if (f) [b.tx, b.ty] = [f.x, s.h - f.h - 4];
            else [b.tx, b.ty] = [rand(t) * s.w, rand(t + 5) * s.h * 0.6];
          }
          if (scared) [b.tx, b.ty] = [b.x + (b.x - pointer.x) * 2, Math.max(20, b.y - 80)];
          b.a += turnTo(b.a, Math.atan2(b.ty - b.y, b.tx - b.x)) * Math.min(1, dt * 2.5);
          const v = (scared ? 110 : 42) * dt;
          b.x = Math.min(s.w + 10, Math.max(-10, b.x + Math.cos(b.a) * v));
          b.y = Math.min(s.h - 8, Math.max(8, b.y + Math.sin(b.a) * v + Math.sin(t * 5 + b.p) * 0.6));
        }
        const flap = b.rest > 0 ? 0.35 + 0.15 * Math.sin(t * 2 + b.p) : 0.3 + 0.7 * Math.abs(Math.sin(t * 9 + b.p));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rest > 0 ? 0 : b.a + Math.PI / 2);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = s.color[b.c];
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side * flap, 1);
          ctx.beginPath();
          ctx.ellipse(b.size * 0.62, -b.size * 0.35, b.size * 0.68, b.size * 0.55, -0.6, 0, TAU);
          ctx.ellipse(b.size * 0.48, b.size * 0.42, b.size * 0.48, b.size * 0.42, 0.6, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = s.color.text;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -b.size * 0.55);
        ctx.lineTo(0, b.size * 0.6);
        ctx.stroke();
        ctx.restore();
      }
    },
  };
};
/** A swaying meadow with butterflies that wander, land on flowers and take off when the pointer comes near. */
export const MeadowBackground = scene('meadow', meadow);

/* ---------- Koi pond ---------- */

const pond: SceneFactory = (s) => {
  const { ctx, rand, pointer } = s;
  const fish = Array.from({ length: Math.round(Math.max(3, Math.min(8, s.w / 170)) * s.density) }, (_, i) => {
    const x = rand(i + 1) * s.w;
    const y = rand(i + 11) * s.h;
    return { a: rand(i + 21) * TAU, len: 34 + rand(i + 31) * 26, p: rand(i) * 9, c: (['warm', 'surface', 'rose'] as const)[i % 3], spots: rand(i + 5), n: i, spine: Array.from({ length: 9 }, () => ({ x, y })) };
  });
  const pads = Array.from({ length: many(s, 60000, 4, 14) }, (_, i) => {
    const edge = rand(i + 42) > 0.5;
    return { x: edge ? rand(i) * s.w : rand(i + 3) > 0.5 ? rand(i) * s.w * 0.18 : s.w * (0.82 + rand(i) * 0.18), y: edge ? (rand(i + 8) > 0.5 ? rand(i + 9) * s.h * 0.2 : s.h * (0.8 + rand(i + 9) * 0.2)) : rand(i + 10) * s.h, r: 15 + rand(i + 6) * 18, a: rand(i + 7) * TAU, lotus: rand(i + 14) > 0.6 };
  });
  const rings: Array<{ x: number; y: number; t: number }> = [];
  let next = 1;
  return {
    frame(dt, t) {
      next -= dt;
      if (next <= 0) {
        rings.push({ x: rand(t) * s.w, y: rand(t + 1) * s.h, t: 0 });
        next = 1.5 + rand(t + 2) * 2;
      }
      ctx.strokeStyle = s.color.sky;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += dt;
        if (r.t > 3) {
          rings.splice(i, 1);
          continue;
        }
        ctx.lineWidth = 1.4;
        for (const lag of [0, 0.35]) {
          const k = r.t - lag;
          if (k <= 0) continue;
          ctx.globalAlpha = Math.max(0, 0.55 * (1 - k / 3));
          ctx.beginPath();
          ctx.arc(r.x, r.y, k * 32, 0, TAU);
          ctx.stroke();
        }
      }
      for (const f of fish) {
        const head = f.spine[0];
        const d = Math.hypot(head.x - pointer.x, head.y - pointer.y);
        let want = f.a + Math.sin(t * 0.5 + f.p) * 0.6;
        // Curious from far away, shy up close.
        if (d < 220) want = Math.atan2(pointer.y - head.y, pointer.x - head.x) + (d < 60 ? Math.PI : 0);
        const m = 40;
        if (head.x < m || head.x > s.w - m || head.y < m || head.y > s.h - m) want = Math.atan2(s.h / 2 - head.y, s.w / 2 - head.x);
        f.a += turnTo(f.a, want) * Math.min(1, dt * 1.4);
        const v = (d < 60 ? 80 : 26 + 8 * Math.sin(t + f.p)) * dt;
        const wag = Math.sin(t * 5 + f.p) * 0.22;
        head.x += Math.cos(f.a + wag) * v;
        head.y += Math.sin(f.a + wag) * v;
        const seg = f.len / 8;
        for (let i = 1; i < f.spine.length; i++) {
          const a = f.spine[i - 1];
          const b = f.spine[i];
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          b.x = a.x + Math.cos(ang) * seg;
          b.y = a.y + Math.sin(ang) * seg;
        }
        const width = (i: number) => f.len * [0.09, 0.15, 0.17, 0.16, 0.13, 0.1, 0.07, 0.045, 0.02][i];
        const body = (ox: number, oy: number) => {
          for (let i = f.spine.length - 1; i >= 0; i--) {
            ctx.beginPath();
            ctx.arc(f.spine[i].x + ox, f.spine[i].y + oy, width(i), 0, TAU);
            ctx.fill();
          }
        };
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = s.color.text;
        body(5, 8);
        ctx.globalAlpha = 0.95;
        const dir = (i: number) => Math.atan2(f.spine[i - 1].y - f.spine[i].y, f.spine[i - 1].x - f.spine[i].x);
        ctx.fillStyle = s.color[f.c];
        const fin = (i: number, spread: number, len: number) => {
          const a = dir(i);
          const p = f.spine[i];
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.quadraticCurveTo(p.x + Math.cos(a + side * spread) * len, p.y + Math.sin(a + side * spread) * len, p.x + Math.cos(a + side * (spread + 0.7)) * len, p.y + Math.sin(a + side * (spread + 0.7)) * len);
            ctx.fill();
          }
        };
        ctx.globalAlpha = 0.6;
        fin(3, 1.7, f.len * 0.32);
        fin(8, 2.4, f.len * 0.38);
        ctx.globalAlpha = 0.95;
        body(0, 0);
        ctx.fillStyle = f.c === 'surface' ? s.color.warm : s.color.surface;
        for (const i of f.spots > 0.5 ? [1, 4] : [2, 5]) {
          ctx.beginPath();
          ctx.arc(f.spine[i].x, f.spine[i].y, width(i) * 0.72, 0, TAU);
          ctx.fill();
        }
      }
      for (const p of pads) {
        const y = p.y + Math.sin(t * 0.6 + p.a) * 1.5;
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = s.color.leaf;
        ctx.beginPath();
        ctx.moveTo(p.x, y);
        ctx.arc(p.x, y, p.r, p.a + 0.25, p.a + TAU - 0.25);
        ctx.fill();
        if (!p.lotus) continue;
        for (const [len, col] of [[0.62, s.color.rose], [0.38, s.color.surface]] as const) {
          ctx.fillStyle = col;
          for (let k = 0; k < 8; k++) {
            const a = p.a + (k * TAU) / 8 + len;
            ctx.beginPath();
            ctx.ellipse(p.x + Math.cos(a) * p.r * len * 0.55, y + Math.sin(a) * p.r * len * 0.55, p.r * len * 0.6, p.r * len * 0.25, a, 0, TAU);
            ctx.fill();
          }
        }
        ctx.fillStyle = s.color.warm;
        ctx.beginPath();
        ctx.arc(p.x, y, p.r * 0.13, 0, TAU);
        ctx.fill();
      }
    },
    press: (x, y) => void rings.push({ x, y, t: 0 }),
  };
};
/** Koi that follow the pointer and shy away up close, lily pads, lotus flowers and ripples. */
export const KoiPondBackground = scene('pond', pond);

/* ---------- Paper planes ---------- */

const planes: SceneFactory = (s) => {
  const { ctx, rand, pointer } = s;
  interface Plane { x: number; y: number; vx: number; vy: number; roll: number; size: number; p: number; trail: Array<[number, number]> }
  const make = (i: number): Plane => ({ x: rand(i) * s.w, y: s.h * (0.15 + rand(i + 9) * 0.7), vx: 46 + rand(i + 4) * 40, vy: 0, roll: 0, size: 11 + rand(i + 6) * 9, p: rand(i + 2) * 9, trail: [] });
  const fleet = Array.from({ length: Math.round(Math.max(3, Math.min(9, s.w / 160)) * s.density) }, (_, i) => make(i));
  return {
    frame(dt, t) {
      for (const p of fleet) {
        const dx = p.x - pointer.x;
        const near = Math.abs(dx) < 110 && Math.abs(p.y - pointer.y) < 160;
        // Warm air rises around the pointer; otherwise planes glide back to level flight.
        p.vy += (Math.sin(t * 0.7 + p.p) * 16 - p.vy * 0.8 - (near ? 90 : 0)) * dt;
        p.vx += (60 - p.vx) * dt * 0.4;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.roll = p.roll * 0.95 + Math.sin(t * 1.1 + p.p) * 0.02;
        if (p.x > s.w + 50 || p.y < -60 || p.y > s.h + 60) {
          p.x = -40;
          p.y = s.h * (0.15 + rand(t + p.p) * 0.7);
          p.vy = 0;
          p.trail = [];
        }
        p.trail.push([p.x, p.y]);
        if (p.trail.length > 70) p.trail.shift();
        ctx.setLineDash([2, 7]);
        ctx.strokeStyle = s.color.muted;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        p.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.setLineDash([]);
        const k = p.size;
        const lift = 0.42 + p.roll * 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        const fold = (color: string, alpha: number, pts: Array<[number, number]>) => {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k)));
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.8;
          ctx.strokeStyle = s.color.primary;
          ctx.lineWidth = 1;
          ctx.stroke();
        };
        fold(s.color.line, 0.9, [[1.5, 0], [-1, -lift - 0.5], [-0.65, 0]]);
        fold(s.color.primary, 0.85, [[1.5, 0], [-0.65, 0], [-0.8, 0.42]]);
        fold(s.color.surface, 0.98, [[1.5, 0], [-1.1, lift + 0.55], [-0.65, 0]]);
        ctx.restore();
      }
    },
    press(x, y) {
      const p = fleet.reduce((a, b) => (a.x > b.x ? a : b));
      Object.assign(p, { x, y, vx: 230, vy: -60, trail: [] });
    },
  };
};
/** Origami planes with dotted trails. They ride the air above the pointer; a click throws one. */
export const PaperPlanesBackground = scene('planes', planes);

/* ---------- ASCII field ---------- */

const RAMP = ' .·:-=+*%#';
const ascii: SceneFactory = (s) => {
  const { ctx, pointer } = s;
  const cell = Math.max(10, 15 / Math.sqrt(s.density));
  const cols = Math.ceil(s.w / cell);
  const rows = Math.ceil(s.h / cell);
  const heat = new Float32Array(cols * rows);
  return {
    frame(dt, t) {
      ctx.font = `600 ${Math.round(cell * 0.86)}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const cool = Math.exp(-dt * 1.6);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c + 0.5) * cell;
          const y = (r + 0.5) * cell;
          const i = r * cols + c;
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          heat[i] = Math.max(heat[i] * cool, d < 95 ? 1 - d / 95 : 0);
          const nx = (x - s.w / 2) / (s.w * 0.42);
          const ny = (y - s.h / 2) / (s.h * 0.42);
          const quiet = Math.min(1, Math.max(0, (nx * nx + ny * ny - 0.45) * 1.5));
          const wave = (Math.sin(c * 0.21 + t * 0.6) + Math.sin(r * 0.33 - t * 0.45) + Math.sin((c + r) * 0.14 + t * 0.3) + 3) / 6;
          const v = Math.min(1, wave * quiet * 0.9 + heat[i] * 0.9);
          const ch = RAMP[Math.floor(v * (RAMP.length - 1))];
          if (ch === ' ') continue;
          ctx.fillStyle = heat[i] > 0.15 ? s.color.primary : s.color.muted;
          ctx.globalAlpha = 0.2 + v * 0.6;
          ctx.fillText(ch, x, y);
        }
      }
    },
  };
};
/** Drifting characters with a calm center. The pointer leaves a warm trail. */
export const AsciiBackground = scene('ascii', ascii);

/* ---------- Pixel fade ---------- */

export interface PixelFadeBackgroundProps extends SceneProps { /** The edge the pixels grow from. */ from?: 'top' | 'bottom' | 'left' | 'right' }
const pixel = (from: 'top' | 'bottom' | 'left' | 'right'): SceneFactory => (s) => {
  const { ctx, rand, pointer } = s;
  const cell = Math.max(8, 14 / Math.sqrt(s.density));
  const cols = Math.ceil(s.w / cell);
  const rows = Math.ceil(s.h / cell);
  return {
    frame(_, t) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const k = from === 'top' ? 1 - r / rows : from === 'bottom' ? r / rows : from === 'left' ? 1 - c / cols : c / cols;
          const near = Math.max(0, 1 - Math.hypot((c + 0.5) * cell - pointer.x, (r + 0.5) * cell - pointer.y) / 90);
          const chance = Math.pow(k, 2.2) + near * 0.5;
          if (rand(i) > chance) continue;
          ctx.globalAlpha = Math.min(0.9, (0.15 + 0.55 * k) * (0.55 + 0.45 * Math.sin(t * (0.6 + rand(i + 9) * 1.4) + rand(i + 4) * TAU)) + near * 0.3);
          ctx.fillStyle = rand(i + 21) > 0.82 ? s.color.sky : s.color.primary;
          ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      }
    },
  };
};
const PIXELS = { top: pixel('top'), bottom: pixel('bottom'), left: pixel('left'), right: pixel('right') };
/** A shimmering mosaic that dissolves away from one edge. */
export function PixelFadeBackground({ from = 'bottom', ...rest }: PixelFadeBackgroundProps) {
  return <SceneShell name="pixels" factory={PIXELS[from]} {...rest} />;
}

/* ---------- Still backgrounds (CSS only) ---------- */

export interface StillBackgroundProps extends HTMLAttributes<HTMLElement> { as?: ElementType; children?: ReactNode }

/** Woven carbon under one overhead light. Always dark: text and components inside switch to the dark theme. */
export function CarbonSpotlight({ as: Tag = 'section', className, children, ...rest }: StillBackgroundProps) {
  return <Tag data-theme="dark" className={cx('pl-carbon', className)} {...rest}><span className="pl-carbon__layer" aria-hidden="true" /><div className="pl-scene__content">{children}</div></Tag>;
}

export interface SunriseBackgroundProps extends StillBackgroundProps { /** 0 (below the horizon) to 1 (fully up). */ sun?: number }
/** Layered dawn sky with a sun you can raise. Colors follow the theme. */
export function SunriseBackground({ as: Tag = 'section', sun = 0.55, className, style, children, ...rest }: SunriseBackgroundProps) {
  return (
    <Tag className={cx('pl-sunrise', className)} style={cssVars({ '--pl-sun': Math.min(1, Math.max(0, sun)) }, style as CSSProperties)} {...rest}>
      <span className="pl-sunrise__layer" aria-hidden="true"><i className="pl-sunrise__sun" /><i className="pl-sunrise__band" /><i className="pl-sunrise__band" /><i className="pl-sunrise__band" /></span>
      <div className="pl-scene__content" data-veil="">{children}</div>
    </Tag>
  );
}
