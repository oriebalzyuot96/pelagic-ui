// kit — helpers shared by the button, field, widget, card, frame and background groups. Internal: not exported from index.ts.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

/* ---------- Locale ---------- */

/** Built-in strings ship in English and Arabic; `labels` overrides any of them. */
export interface LocaleProps {
  /** 'en' (default) or any Arabic tag ('ar', 'ar-JO'): built-in text, numbers and dates. */
  locale?: string;
}
export const isArabic = (locale?: string) => !!locale && locale.toLowerCase().startsWith('ar');
export function pickText<T extends object>(locale: string | undefined, table: { en: T; ar: T }, overrides?: Partial<T>): T {
  return { ...(isArabic(locale) ? table.ar : table.en), ...overrides };
}
export const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
/**
 * Plain 'ar' has no agreed digits: engines pick Arabic-Indic or Latin depending on their ICU version, so the server and
 * the browser could disagree. It is pinned to Arabic-Indic; a region or `-u-nu-` in the tag ('ar-AE', 'ar-u-nu-latn') wins.
 */
export const digitLocale = (locale = 'en') => (locale.toLowerCase() === 'ar' ? 'ar-u-nu-arab' : locale);
export const formatNumber = (n: number, locale = 'en', options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(digitLocale(locale), options).format(n);
export const formatDate = (d: Date, locale = 'en', options?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(digitLocale(locale), options).format(d);
/** Two-digit clock parts in the locale's digits. */
export const pad2 = (n: number, locale = 'en') => formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });
export function clockText(totalSeconds: number, locale = 'en') {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${pad2(Math.floor(s / 60), locale)}:${pad2(s % 60, locale)}`;
}

/* ---------- Hooks ---------- */

/** Controlled when `value !== undefined`, otherwise keeps its own state. */
export function useValue<T>(value: T | undefined, initial: T, onChange?: (next: T) => void): [T, (next: T) => void] {
  const [inner, setInner] = useState(initial);
  const controlled = value !== undefined;
  const cb = useRef(onChange);
  cb.current = onChange;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      cb.current?.(next);
    },
    [controlled],
  );
  return [controlled ? (value as T) : inner, set];
}

/** Own copy of a list prop. It follows the prop's contents, so a new array with the same items keeps what the person already ticked. */
export function useListCopy<T extends object>(list: T[]): [T[], (next: T[]) => void] {
  const [own, setOwn] = useState(list);
  const key = JSON.stringify(list);
  const seen = useRef(key);
  useEffect(() => {
    if (seen.current === key) return;
    seen.current = key;
    setOwn(JSON.parse(key) as T[]);
  }, [key]);
  return [own, setOwn];
}

/**
 * The current time, refreshed every `every` ms. Null on the server and on the first client render, so
 * markup never disagrees during hydration. A fixed `value` turns the timer off.
 */
export function useNow(every: number, value?: Date): Date | null {
  const [now, setNow] = useState<Date | null>(value ?? null);
  const fixed = value?.getTime();
  useEffect(() => {
    if (fixed !== undefined) {
      setNow(new Date(fixed));
      return;
    }
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), every);
    return () => window.clearInterval(t);
  }, [every, fixed]);
  return now;
}

/** Reading direction of an element, for pointer maths and arrow keys. */
export const isRtl = (el: Element | null) => (el ? getComputedStyle(el).direction === 'rtl' || el.closest('[dir]')?.getAttribute('dir') === 'rtl' : false);

/** Deterministic pseudo-random in [0, 1): server and client draw the same decoration. */
export function seeded(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const cssVars = (vars: Record<`--${string}`, string | number | undefined>, style?: CSSProperties) => ({ ...vars, ...style }) as CSSProperties;

/* ---------- Icons: one 24 px stroke set, decorative ---------- */

const PATHS = {
  alert: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.1',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4',
  bluetooth: 'M7 7.5l10 9L12 21V3l5 4.5-10 9',
  bookmark: 'M6.5 4h11v16.5L12 16.5l-5.5 4z',
  calendar: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5',
  card: 'M3 6h18v12.5H3zM3 10h18M6.5 15h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M9 6l6 6-6 6',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  comment: 'M4 5h16v11.5h-8.5L7 20.5v-4H4z',
  copy: 'M9 9h11v11H9zM5.5 15H4V4h11v1.5',
  down: 'M6 9l6 6 6-6',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  fork: 'M7 4.5v5a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3v-5M12 12.5v7',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17',
  heart: 'M12 20 4.6 12.4a4.7 4.7 0 0 1 6.7-6.6l.7.7.7-.7a4.7 4.7 0 0 1 6.7 6.6z',
  info: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 11v5.5M12 7.6v.1',
  leaf: 'M5 19C4 10 10 5 20 4c0 10-5 16-13 14M5 20c2-5 5-8 9-10',
  link: 'M10 14l4-4M8.5 11 6 13.5a3.5 3.5 0 0 0 5 5l2.5-2.5M15.5 13l2.5-2.5a3.5 3.5 0 0 0-5-5L10.500 8',
  lock: 'M5.500 10.500h13V20h-13zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500',
  logout: 'M10 4H4.500v16H10M9 12h11M16 8l4 4-4 4',
  mail: 'M3 6h18v12.500H3zM3.500 7l8.500 6.500L20.500 7',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21',
  minus: 'M5 12h14',
  more: 'M5 12h.1M12 12h.1M19 12h.1',
  package: 'M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10',
  pause: 'M8.500 5v14M15.500 5v14',
  phone: 'M5 4h4l1.500 5L8 10.500a11 11 0 0 0 5.500 5.500L15 13.500l5 1.500v4c0 .6-.4 1-1 1C11 20 4 13 4 5c0-.6.4-1 1-1z',
  pin: 'M12 21c5-5.500 7-8.500 7-11.500a7 7 0 0 0-14 0C5 12.500 7 15.500 12 21zM12 7.500a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z',
  plane: 'M3 11.500 21 4l-5 16.500-4.500-6zM11.500 14.500 21 4',
  play: 'M8 5l11 7-11 7z',
  plus: 'M12 5v14M5 12h14',
  repost: 'M4 9.500 7 6.500l3 3M7 7v8.500h7M20 14.500l-3 3-3-3M17 17V8.500h-7',
  rocket: 'M12 3c4 3 5 7 4 12H8c-1-5 0-9 4-12zM8 11l-3.500 4V18L8 15.500M16 11l3.500 4V18L16 15.500M10.500 18.500 12 21l1.500-2.500',
  search: 'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4 4',
  send: 'M4 12 20 4l-5 16-3.500-6.500z',
  settings: 'M4 7h9M17 7h3M15 4.800v4.400M4 17h3M11 17h9M9 14.800v4.400',
  share: 'M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8',
  star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z',
  stop: 'M7 7h10v10H7z',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c.5-4 3.500-6 7.500-6s7 2 7.500 6',
  wifi: 'M3 9.500c5-5 13-5 18 0M6 13c3.500-3.300 8.500-3.300 12 0M9 16.300c1.800-1.500 4.200-1.500 6 0M12 19.500v.1',
  x: 'M6 6l12 12M18 6 6 18',
} as const;
export type GlyphName = keyof typeof PATHS;

export function Glyph({ name, size = 18, className, filled }: { name: GlyphName; size?: number; className?: string; filled?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={name === 'more' ? 2.6 : 1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
