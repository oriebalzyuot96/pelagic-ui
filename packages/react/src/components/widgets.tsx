// widgets — clocks, calendar tiles, the Buddy toggles, audio, travel and day-planning widgets.
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../utils';
import { Switch } from './forms';
import { clockText, cssVars, fill, formatDate, formatNumber, Glyph, isArabic, pad2, pickText, seeded, useListCopy, useNow, useValue, type GlyphName, type LocaleProps } from './kit';
import { useReducedMotion } from './motion';

const langProps = (locale?: string) => (locale ? { lang: locale, dir: isArabic(locale) ? 'rtl' : 'ltr' } : {});
/** Wall-clock parts of `date` in a time zone. */
function clockParts(date: Date, timeZone?: string) {
  if (!timeZone) return { h: date.getHours(), m: date.getMinutes(), s: date.getSeconds() };
  const p = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return { h: get('hour'), m: get('minute'), s: get('second') };
}
const round = (n: number) => Math.round(n * 100) / 100;

/* ---------- AnalogClock ---------- */

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export interface AnalogClockProps extends LocaleProps {
  dial?: 'numeric' | 'roman' | 'minimal';
  /** Fixed time. Default: now, ticking. */
  value?: Date;
  /** IANA zone, e.g. "Asia/Amman". */
  timeZone?: string;
  /** Caption under the dial, e.g. a city. */
  label?: string;
  /** Pixels. */
  size?: number;
  showSeconds?: boolean;
  className?: string;
}

/** A live clock face in three dials. Screen readers get the time as text, refreshed each minute. */
export function AnalogClock({ dial = 'numeric', value, timeZone, label, size = 180, showSeconds = true, locale, className }: AnalogClockProps) {
  const now = useNow(1000, value);
  const t = now ? clockParts(now, timeZone) : { h: 10, m: 10, s: 0 };
  const text = now ? formatDate(now, locale, { hour: 'numeric', minute: '2-digit', timeZone }) : '';
  const hand = (deg: number, y: number, cls: string) => <line className={cls} x1="50" y1={cls.includes('second') ? 60 : 55} x2="50" y2={y} transform={`rotate(${round(deg)} 50 50)`} />;
  return (
    <figure className={cx('pl-clock', className)} data-ready={now ? '' : undefined}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={[label, text].filter(Boolean).join(', ') || 'Clock'}>
        <circle className="pl-clock__rim" cx="50" cy="50" r="48.500" />
        <circle className="pl-clock__dial" cx="50" cy="50" r="45" />
        {Array.from({ length: 60 }, (_, i) => (i % 5 === 0 || dial !== 'roman') && <line key={i} className={i % 5 ? 'pl-clock__tick' : 'pl-clock__tick pl-clock__tick--hour'} x1="50" y1="7.500" x2="50" y2={i % 5 ? 9.500 : dial === 'minimal' ? 14 : 10} transform={`rotate(${i * 6} 50 50)`} />)}
        {dial !== 'minimal' &&
          ROMAN.map((r, i) => (
            <text key={r} className={cx('pl-clock__num', dial === 'roman' && 'pl-clock__num--roman')} x={round(50 + Math.sin((i * Math.PI) / 6) * (dial === 'roman' ? 32 : 32.500))} y={round(50 - Math.cos((i * Math.PI) / 6) * (dial === 'roman' ? 32 : 32.500))} textAnchor="middle" dominantBaseline="central">
              {dial === 'roman' ? r : formatNumber(i || 12, locale)}
            </text>
          ))}
        {hand((t.h % 12) * 30 + t.m / 2, 27, 'pl-clock__hand pl-clock__hand--hour')}
        {hand(t.m * 6 + t.s / 10, 15, 'pl-clock__hand pl-clock__hand--minute')}
        {showSeconds && hand(t.s * 6, 12, 'pl-clock__hand pl-clock__hand--second')}
        <circle className="pl-clock__pin" cx="50" cy="50" r="2.600" />
      </svg>
      {label && <figcaption className="pl-clock__label" aria-hidden="true">{label}</figcaption>}
    </figure>
  );
}

/* ---------- DigitalClock ---------- */

export interface DigitalClockProps extends LocaleProps {
  value?: Date;
  timeZone?: string;
  hour12?: boolean;
  label?: string;
  className?: string;
}

/** Hours and minutes in a tile whose border counts the seconds. */
export function DigitalClock({ value, timeZone, hour12 = false, label, locale, className }: DigitalClockProps) {
  const now = useNow(1000, value);
  const t = now ? clockParts(now, timeZone) : null;
  const h = t ? (hour12 ? t.h % 12 || 12 : t.h) : null;
  const show = (n: number | null) => (n === null ? '––' : pad2(n, locale));
  const spoken = now ? formatDate(now, locale, { hour: 'numeric', minute: '2-digit', timeZone, hour12 }) : '';
  return (
    <div className={cx('pl-tile pl-dclock', className)} role="img" aria-label={[label, spoken].filter(Boolean).join(', ') || 'Clock'}>
      <svg className="pl-dclock__ticks" viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => {
          // Walk around a rounded square: project each 6° ray onto it.
          const a = (i * Math.PI) / 30;
          const x = Math.sin(a);
          const y = -Math.cos(a);
          const k = 1 / Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(y), 5), 0.2);
          return <line key={i} data-on={t && i <= t.s ? '' : undefined} x1={round(50 + x * k * 41)} y1={round(50 + y * k * 41)} x2={round(50 + x * k * 45.500)} y2={round(50 + y * k * 45.500)} />;
        })}
      </svg>
      <span className="pl-dclock__time" dir="ltr" aria-hidden="true">
        {show(h)}<span className="pl-dclock__colon">:</span>{show(t?.m ?? null)}
      </span>
      {(label || hour12) && <span className="pl-dclock__label" aria-hidden="true">{label ?? (now ? (t!.h < 12 ? (isArabic(locale) ? 'ص' : 'AM') : isArabic(locale) ? 'م' : 'PM') : '')}</span>}
    </div>
  );
}

/* ---------- CalendarTile ---------- */

export interface CalendarTileProps extends LocaleProps {
  value?: Date;
  className?: string;
}

/** Today at a glance: weekday, day number and month. */
export function CalendarTile({ value, locale, className }: CalendarTileProps) {
  const now = useNow(60000, value);
  return (
    <time className={cx('pl-tile pl-caltile', className)} dateTime={now ? `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}` : undefined} aria-label={now ? formatDate(now, locale, { dateStyle: 'full' }) : undefined} role="img">
      <span className="pl-caltile__week" aria-hidden="true">{now ? formatDate(now, locale, { weekday: 'long' }) : '\u00a0'}</span>
      <span className="pl-caltile__day" aria-hidden="true">{now ? formatNumber(now.getDate(), locale) : '–'}</span>
      <span className="pl-caltile__month" aria-hidden="true">{now ? formatDate(now, locale, { month: 'long' }) : '\u00a0'}</span>
    </time>
  );
}

/* ---------- StreakCalendar ---------- */

const STREAK = {
  en: { title: 'Activity', streakOne: '1 day streak', streak: '{n} day streak', none: 'Start a streak today', done: 'active', today: 'today' },
  ar: { title: 'النشاط', streakOne: 'سلسلة يوم واحد', streak: 'سلسلة من {n} أيام', none: 'ابدأ سلسلتك اليوم', done: 'نشط', today: 'اليوم' },
};
export type StreakCalendarLabels = typeof STREAK.en;
export interface StreakCalendarProps extends LocaleProps {
  /** Days with activity (any month). */
  activeDates: Date[];
  /** Any day of the month to show. Default: this month. */
  month?: Date;
  /** Fixed "today", for tests and screenshots. */
  today?: Date;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
  labels?: Partial<StreakCalendarLabels>;
  className?: string;
}
const dayId = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

/** Month grid that marks active days and counts the current streak (ending today or yesterday). */
export function StreakCalendar({ activeDates, month, today, weekStartsOn, locale, labels, className }: StreakCalendarProps) {
  const L = pickText(locale, STREAK, labels);
  const now = useNow(60000, today);
  const base = month ?? now;
  if (!base || !now) return <div className={cx('pl-tile pl-streak', className)} aria-busy="true" />;
  const start = weekStartsOn ?? (isArabic(locale) ? 0 : 1);
  const active = new Set(activeDates.map(dayId));
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!active.has(dayId(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (active.has(dayId(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() - start + 7) % 7;
  const cells: Array<number | null> = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const week = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((start + i) % 7)));
  return (
    <div className={cx('pl-tile pl-streak', className)} {...langProps(locale)}>
      <div className="pl-streak__head">
        <strong>{formatDate(base, locale, { month: 'long', year: 'numeric' })}</strong>
        <span className="pl-streak__count">{streak === 0 ? L.none : streak === 1 ? L.streakOne : fill(L.streak, { n: formatNumber(streak, locale) })}</span>
      </div>
      <table className="pl-streak__grid" aria-label={`${L.title}, ${formatDate(base, locale, { month: 'long', year: 'numeric' })}`}>
        <thead>
          <tr>{week.map((d) => <th key={d.getDate()} scope="col" abbr={formatDate(d, locale, { weekday: 'long' })}>{formatDate(d, locale, { weekday: 'narrow' })}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <tr key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((d, c) => {
                if (!d) return <td key={c} />;
                const id = dayId(new Date(base.getFullYear(), base.getMonth(), d));
                const on = active.has(id);
                const isToday = id === dayId(now);
                return (
                  <td key={c}>
                    <span className="pl-streak__day" data-on={on || undefined} data-today={isToday || undefined}>
                      {formatNumber(d, locale)}
                      {(on || isToday) && <span className="pl-sr-only"> {[isToday && L.today, on && L.done].filter(Boolean).join(', ')}</span>}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Compass ---------- */

const COMPASS = {
  en: { label: 'Compass', points: 'N NE E SE S SW W NW', names: 'North|North-east|East|South-east|South|South-west|West|North-west', enable: 'Use my device', denied: 'This device has no compass, or access was refused' },
  ar: { label: 'بوصلة', points: 'ش ش‌ق ق ج‌ق ج ج‌غ غ ش‌غ', names: 'شمال|شمال شرق|شرق|جنوب شرق|جنوب|جنوب غرب|غرب|شمال غرب', enable: 'استخدم جهازي', denied: 'لا توجد بوصلة في الجهاز أو رُفض الإذن' },
};
export type CompassLabels = typeof COMPASS.en;
export interface CompassProps extends LocaleProps {
  /** Degrees clockwise from north. */
  heading?: number;
  /** Offer a button that reads the phone's orientation sensor (asks for permission where needed). */
  device?: boolean;
  size?: number;
  labels?: Partial<CompassLabels>;
  className?: string;
}
type OrientationEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };

/** A dial that turns under a fixed pointer, with the heading in degrees and words. */
export function Compass({ heading = 0, device = false, size = 200, locale, labels, className }: CompassProps) {
  const L = pickText(locale, COMPASS, labels);
  const [sensor, setSensor] = useState<number | null>(null);
  const [using, setUsing] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    if (!using) return;
    let got = false;
    const on = (e: Event) => {
      const o = e as OrientationEvent;
      const deg = o.webkitCompassHeading ?? (o.absolute && o.alpha !== null ? 360 - o.alpha : null);
      if (deg === null || deg === undefined) return;
      got = true;
      setSensor(deg);
    };
    window.addEventListener('deviceorientationabsolute', on);
    window.addEventListener('deviceorientation', on);
    const t = window.setTimeout(() => !got && (setDenied(true), setUsing(false)), 2500);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('deviceorientationabsolute', on);
      window.removeEventListener('deviceorientation', on);
    };
  }, [using]);
  const enable = async () => {
    setDenied(false);
    const ask = (globalThis.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined)?.requestPermission;
    try {
      if (ask && (await ask()) !== 'granted') return setDenied(true);
      setUsing(true);
    } catch {
      setDenied(true);
    }
  };
  const deg = (((sensor ?? heading) % 360) + 360) % 360;
  // Keep turning the short way round (350° → 10° is +20°, not −340°).
  const turn = useRef(deg);
  turn.current += ((((deg - turn.current) % 360) + 540) % 360) - 180;
  const at = Math.round(deg / 45) % 8;
  const points = L.points.split(' ');
  return (
    <div className={cx('pl-compass', className)} {...langProps(locale)}>
      <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`${L.label}: ${formatNumber(Math.round(deg) % 360, locale)}° ${L.names.split('|')[at]}`}>
        <circle className="pl-compass__plate" cx="100" cy="100" r="97" />
        <g className="pl-compass__dial" style={{ transform: `rotate(${round(-turn.current)}deg)` }}>
          {Array.from({ length: 72 }, (_, i) => <line key={i} className={i % 18 === 0 ? 'pl-compass__tick pl-compass__tick--main' : 'pl-compass__tick'} x1="100" y1="10" x2="100" y2={i % 6 ? 15 : 20} transform={`rotate(${i * 5} 100 100)`} />)}
          {points.map((p, i) => (
            <text key={p} className="pl-compass__point" data-main={i % 2 === 0 || undefined} data-north={i === 0 || undefined} x="100" y={i % 2 ? 37 : 36} textAnchor="middle" transform={`rotate(${i * 45} 100 100)`}>{p}</text>
          ))}
          <path className="pl-compass__north" d="M100 52 108 100H92z" />
          <path className="pl-compass__south" d="M100 148 92 100h16z" />
        </g>
        <path className="pl-compass__pointer" d="M100 1l6 10H94z" />
        <circle className="pl-compass__hub" cx="100" cy="100" r="5" />
      </svg>
      <p className="pl-compass__read" aria-hidden="true"><strong>{formatNumber(Math.round(deg) % 360, locale)}°</strong> {L.names.split('|')[at]}</p>
      {device && !using && <button type="button" className="pl-btn pl-btn--secondary pl-btn--sm" onClick={enable}>{L.enable}</button>}
      <span role="status" className="pl-hint">{denied ? L.denied : ''}</span>
    </div>
  );
}

/* ---------- Buddies: sea-creature status toggles ---------- */

const Eyes = ({ x1, x2, y, shut, r = 3.200 }: { x1: number; x2: number; y: number; shut?: boolean; r?: number }) => (
  <g className="pl-buddy__eyes" data-shut={shut || undefined}>
    {[x1, x2].map((x) => (shut ? <path key={x} className="pl-buddy__line" d={`M${x - 4} ${y}q4 3.500 8 0`} /> : <g key={x}><circle className="pl-buddy__eye" cx={x} cy={y} r={r} /><circle className="pl-buddy__glint" cx={x + 1} cy={y - 1.200} r={r / 3} /></g>))}
  </g>
);

interface BuddyShellProps {
  tone: string;
  on: boolean;
  title: string;
  status: string;
  onToggle?: () => void;
  role?: 'switch' | 'button';
  disabled?: boolean;
  className?: string;
  locale?: string;
  art: ReactNode;
}
function BuddyShell({ tone, on, title, status, onToggle, role = 'switch', disabled, className, locale, art }: BuddyShellProps) {
  const id = useId();
  const body = (
    <>
      <svg className="pl-buddy__art" viewBox="0 0 120 90" aria-hidden="true" focusable="false">{art}</svg>
      <span className="pl-buddy__text">
        <span id={`${id}-t`} className="pl-buddy__title">{title}</span>
        <span id={`${id}-s`} className="pl-buddy__status">{status}</span>
      </span>
    </>
  );
  const props = { className: cx('pl-tile pl-buddy', `pl-buddy--${tone}`, className), 'data-on': on || undefined, ...langProps(locale) };
  if (!onToggle) return <div role="group" aria-labelledby={`${id}-t`} {...props}>{body}</div>;
  return (
    <button type="button" role={role === 'switch' ? 'switch' : undefined} aria-checked={role === 'switch' ? on : undefined} aria-pressed={role === 'button' ? on : undefined} aria-labelledby={`${id}-t`} aria-describedby={`${id}-s`} disabled={disabled} onClick={onToggle} {...props}>
      {body}
    </button>
  );
}

const BUDDY = {
  en: { battery: 'Battery', left: '{h} h left', charging: 'Charging', low: 'Low, plug me in', bluetooth: 'Bluetooth', connected: 'Connected to {name}', on: 'On', off: 'Off', torch: 'Torch', focus: 'Do not disturb', quiet: 'Quiet until you wake me', listening: 'Notifications are on', recorder: 'Voice note', record: 'Tap to record', recording: 'Recording', paused: 'Paused' },
  ar: { battery: 'البطارية', left: 'بقي {h} س', charging: 'قيد الشحن', low: 'منخفضة، اشحنّي', bluetooth: 'بلوتوث', connected: 'متصل بـ {name}', on: 'يعمل', off: 'متوقف', torch: 'المصباح', focus: 'عدم الإزعاج', quiet: 'هدوء حتى توقظني', listening: 'الإشعارات تعمل', recorder: 'ملاحظة صوتية', record: 'اضغط للتسجيل', recording: 'جارٍ التسجيل', paused: 'متوقف مؤقتاً' },
};
export type BuddyLabels = typeof BUDDY.en;
interface BuddyBase extends LocaleProps { labels?: Partial<BuddyLabels>; className?: string }
export interface BuddyToggleProps extends BuddyBase { checked?: boolean; defaultChecked?: boolean; onChange?: (on: boolean) => void; disabled?: boolean }

export interface BatteryBuddyProps extends BuddyBase {
  /** 0–100. */
  level: number;
  hoursLeft?: number;
  charging?: boolean;
}
/** A jellyfish that fills up with the battery level and droops when it runs low. */
export function BatteryBuddy({ level, hoursLeft, charging = false, locale, labels, className }: BatteryBuddyProps) {
  const L = pickText(locale, BUDDY, labels);
  const id = useId().replace(/:/g, '');
  const pct = Math.min(100, Math.max(0, Math.round(level)));
  const low = pct <= 20 && !charging;
  const text = `${formatNumber(pct / 100, locale, { style: 'percent' })} · ${charging ? L.charging : low ? L.low : hoursLeft !== undefined ? fill(L.left, { h: formatNumber(hoursLeft, locale) }) : L.on}`;
  const dome = 'M30 50a30 30 0 0 1 60 0c0 7-6 7-10 4-4 4-9 4-13 0-4 4-10 4-14 0-4 4-9 4-13 0-4 3-10 3-10-4z';
  return (
    <BuddyShell tone={low ? 'low' : 'battery'} on={!low} title={L.battery} status={text} locale={locale} className={className} art={
      <>
        <clipPath id={`${id}c`}><path d={dome} /></clipPath>
        {[42, 54, 66, 78].map((x, i) => <path key={x} className="pl-buddy__limb" style={cssVars({ '--pl-i': i })} d={`M${x} 56q-5 8 0 14t0 ${low ? 8 : 13}`} />)}
        <path className="pl-buddy__body pl-buddy__body--glass" d={dome} />
        <g clipPath={`url(#${id}c)`}><rect className="pl-buddy__fill" x="28" y={round(58 - (pct / 100) * 38)} width="64" height="40" /></g>
        <path className="pl-buddy__outline" d={dome} />
        <Eyes x1={51} x2={69} y={43} shut={pct === 0} />
        <path className="pl-buddy__line" d={low ? 'M55 52q5-4 10 0' : 'M55 49q5 5 10 0'} />
        {charging && <path className="pl-buddy__bolt" d="M99 24l-8 13h6l-3 11 10-14h-6z" />}
      </>
    } />
  );
}

export interface BluetoothBuddyProps extends BuddyToggleProps { deviceName?: string }
/** A whale whose spout sends signal waves while Bluetooth is connected. */
export function BluetoothBuddy({ checked, defaultChecked = false, onChange, disabled, deviceName, locale, labels, className }: BluetoothBuddyProps) {
  const L = pickText(locale, BUDDY, labels);
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  return (
    <BuddyShell tone="bluetooth" on={on} title={L.bluetooth} status={on ? (deviceName ? fill(L.connected, { name: deviceName }) : L.on) : L.off} onToggle={() => setOn(!on)} disabled={disabled} locale={locale} className={className} art={
      <>
        {[0, 1, 2].map((i) => <path key={i} className="pl-buddy__wave" style={cssVars({ '--pl-i': i })} d={`M${46 - i * 6} ${26 - i * 7}q${6 + i * 6}-${7 + i * 4} ${12 + i * 12} 0`} />)}
        <path className="pl-buddy__body" d="M18 54c0-17 15-24 34-24 22 0 32 13 39 21 3-8 8-12 15-12-1 6-3 9-6 11 4 1 7 4 8 9-8 1-14-1-18-3-7 13-19 20-36 20C32 76 18 69 18 54z" />
        <path className="pl-buddy__belly" d="M22 62c8 5 28 7 42 1-3 8-10 12-18 12-10 0-20-4-24-13z" />
        <Eyes x1={34} x2={52} y={51} shut={!on} />
        <path className="pl-buddy__line" d={on ? 'M38 59q5 5 10 0' : 'M39 60h8'} />
      </>
    } />
  );
}

/** An anglerfish whose lure is the lamp. */
export function TorchBuddy({ checked, defaultChecked = false, onChange, disabled, locale, labels, className }: BuddyToggleProps) {
  const L = pickText(locale, BUDDY, labels);
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  return (
    <BuddyShell tone="torch" on={on} title={L.torch} status={on ? L.on : L.off} onToggle={() => setOn(!on)} disabled={disabled} locale={locale} className={className} art={
      <>
        <circle className="pl-buddy__halo" cx="30" cy="28" r="24" />
        <path className="pl-buddy__line" d="M62 32C58 12 38 10 31 22" />
        <circle className="pl-buddy__lamp" cx="30" cy="28" r="6.500" />
        <path className="pl-buddy__body" d="M34 56c2-16 16-26 33-26 14 0 23 8 27 16l12-8c2 8 2 22-1 32l-12-7c-5 9-14 14-26 14-17 0-31-8-33-21z" />
        <Eyes x1={52} x2={70} y={48} r={on ? 4 : 3} />
        <path className="pl-buddy__line" d={on ? 'M50 60q11 9 22 0' : 'M54 62h14'} />
        {on && <path className="pl-buddy__tooth" d="M55 63l2.500 4 2.500-3zM63 64l2.500 3 2.500-4z" />}
      </>
    } />
  );
}

/** An octopus that puts its arms down and sleeps while notifications are muted. */
export function FocusBuddy({ checked, defaultChecked = false, onChange, disabled, locale, labels, className }: BuddyToggleProps) {
  const L = pickText(locale, BUDDY, labels);
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  return (
    <BuddyShell tone="focus" on={on} title={L.focus} status={on ? L.quiet : L.listening} onToggle={() => setOn(!on)} disabled={disabled} locale={locale} className={className} art={
      <>
        {on && <><path className="pl-buddy__moon" d="M98 14a11 11 0 1 0 8 18 9 9 0 0 1-8-18z" /><path className="pl-buddy__line pl-buddy__zed" d="M89 37h6l-6 7h6" /></>}
        {[34, 48, 62, 76].map((x, i) => <path key={x} className="pl-buddy__limb pl-buddy__limb--thick" style={cssVars({ '--pl-i': i })} d={on ? `M${x + 5} 60q${i < 2 ? -8 : 8} 10 ${i < 2 ? -12 : 12} 16` : `M${x + 5} 58q${i < 2 ? -10 : 10} 6 ${i < 2 ? -8 : 8} 20`} />)}
        <path className="pl-buddy__body" d="M36 46c0-16 10-26 24-26s24 10 24 26c0 9-3 18-8 20H44c-5-2-8-11-8-20z" />
        <Eyes x1={51} x2={69} y={47} shut={on} />
        <path className="pl-buddy__line" d={on ? 'M57 56q3 2 6 0' : 'M54 55q6 5 12 0'} />
      </>
    } />
  );
}

export interface RecorderBuddyProps extends BuddyBase { recording?: boolean; defaultRecording?: boolean; onChange?: (recording: boolean, seconds: number) => void; disabled?: boolean }
/** A pufferfish that puffs up while it records, with a running timer. The recording itself is yours to do. */
export function RecorderBuddy({ recording, defaultRecording = false, onChange, disabled, locale, labels, className }: RecorderBuddyProps) {
  const L = pickText(locale, BUDDY, labels);
  const [sec, setSec] = useState(0);
  const [on, setOn] = useValue(recording, defaultRecording, (v) => onChange?.(v, sec));
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [on]);
  const r = on ? 27 : 22;
  return (
    <BuddyShell tone="recorder" role="button" on={on} title={L.recorder} status={on || sec ? `${on ? L.recording : L.paused} · ${clockText(sec, locale)}` : L.record} onToggle={() => setOn(!on)} disabled={disabled} locale={locale} className={className} art={
      <>
        {Array.from({ length: 12 }, (_, i) => <path key={i} className="pl-buddy__spike" d={`M57 ${46 - r}l3-${on ? 9 : 5} 3 ${on ? 9 : 5}z`} transform={`rotate(${i * 30} 60 46)`} />)}
        <path className="pl-buddy__fin" d={`M${60 + r - 2} 46l14-9v18z`} />
        <circle className="pl-buddy__body" cx="60" cy="46" r={r} />
        <Eyes x1={51} x2={69} y={41} />
        {on ? <circle className="pl-buddy__mouth" cx="60" cy="55" r="4.500" /> : <path className="pl-buddy__line" d="M55 53q5 4 10 0" />}
        {on && <circle className="pl-buddy__rec" cx="100" cy="18" r="5" />}
      </>
    } />
  );
}

/* ---------- VoiceAssistant ---------- */

const VOICE = {
  en: { idle: 'Tap to talk', listening: 'Listening…', thinking: 'Thinking…', speaking: 'Speaking…', start: 'Start listening', stop: 'Stop listening' },
  ar: { idle: 'اضغط للتحدث', listening: 'أستمع…', thinking: 'أفكّر…', speaking: 'أتحدث…', start: 'ابدأ الاستماع', stop: 'أوقف الاستماع' },
};
export type VoiceAssistantLabels = typeof VOICE.en;
export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';
export interface VoiceAssistantProps extends LocaleProps {
  state?: VoiceState;
  defaultState?: VoiceState;
  onStateChange?: (state: VoiceState) => void;
  /** Live input level, 0–1. Without it the bars move on their own. */
  level?: number;
  /** What was heard or said, shown and announced under the bars. */
  transcript?: string;
  bars?: number;
  labels?: Partial<VoiceAssistantLabels>;
  className?: string;
}

/** Microphone button and equaliser for a voice UI. You connect the speech service; this shows its state. */
export function VoiceAssistant({ state, defaultState = 'idle', onStateChange, level, transcript, bars = 21, locale, labels, className }: VoiceAssistantProps) {
  const L = pickText(locale, VOICE, labels);
  const [mode, setMode] = useValue<VoiceState>(state, defaultState, onStateChange);
  const live = mode !== 'idle';
  return (
    <div className={cx('pl-tile pl-voice', className)} data-state={mode} {...langProps(locale)}>
      <div className="pl-voice__bars" aria-hidden="true" data-driven={level !== undefined || undefined}>
        {Array.from({ length: bars }, (_, i) => {
          const bell = Math.exp(-Math.pow((i - (bars - 1) / 2) / (bars / 4), 2));
          return <span key={i} style={cssVars({ '--pl-i': i, '--pl-h': round(level === undefined ? 0.25 + bell * (0.4 + seeded(i) * 0.35) : 0.12 + bell * level * (0.7 + seeded(i) * 0.3)) })} />;
        })}
      </div>
      <p className="pl-voice__status" role="status">{L[mode]}</p>
      {transcript && <p className="pl-voice__text" aria-live="polite">{transcript}</p>}
      <button type="button" className="pl-voice__mic" aria-label={live ? L.stop : L.start} onClick={() => setMode(live ? 'idle' : 'listening')}>
        <Glyph name={live ? 'stop' : 'mic'} size={24} filled={live} />
      </button>
    </div>
  );
}

/* ---------- AudioRecorder ---------- */

const REC = {
  en: { title: 'New recording', record: 'Record', pause: 'Pause', resume: 'Resume', finish: 'Finish', denied: 'The microphone is not available. Check the browser permission.', recording: 'Recording', paused: 'Paused', saved: 'Recording saved' },
  ar: { title: 'تسجيل جديد', record: 'تسجيل', pause: 'إيقاف مؤقت', resume: 'متابعة', finish: 'إنهاء', denied: 'الميكروفون غير متاح. تحقق من إذن المتصفح.', recording: 'جارٍ التسجيل', paused: 'متوقف مؤقتاً', saved: 'تم حفظ التسجيل' },
};
export type AudioRecorderLabels = typeof REC.en;
export interface AudioRecorderProps extends LocaleProps {
  title?: string;
  date?: Date;
  /** Record the microphone (MediaRecorder). When false the card only shows the interface, with a simulated waveform. */
  capture?: boolean;
  /** Called on Finish. `audio` is null unless `capture` is on. */
  onFinish?: (result: { audio: Blob | null; seconds: number }) => void;
  labels?: Partial<AudioRecorderLabels>;
  className?: string;
}
const BARS = 48;

/** Voice-memo card: scrolling waveform, elapsed time, pause, resume and finish. */
export function AudioRecorder({ title, date, capture = false, onFinish, locale, labels, className }: AudioRecorderProps) {
  const L = pickText(locale, REC, labels);
  const [state, setState] = useState<'idle' | 'recording' | 'paused' | 'saved'>('idle');
  const [ticks, setTicks] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const [error, setError] = useState('');
  const media = useRef<{ rec: MediaRecorder; stream: MediaStream; ctx?: AudioContext; analyser?: AnalyserNode; chunks: Blob[] } | null>(null);
  const seconds = Math.floor(ticks / 10);
  const release = () => {
    media.current?.stream.getTracks().forEach((t) => t.stop());
    void media.current?.ctx?.close().catch(() => {});
    media.current = null;
  };
  useEffect(() => release, []);
  useEffect(() => {
    if (state !== 'recording') return;
    const buf = new Uint8Array(256);
    const t = window.setInterval(() => {
      setTicks((n) => n + 1);
      let level: number;
      const an = media.current?.analyser;
      if (an) {
        an.getByteTimeDomainData(buf);
        level = Math.min(1, Math.sqrt(buf.reduce((s, v) => s + (v - 128) ** 2, 0) / buf.length) / 40);
      } else level = 0.2 + Math.abs(Math.sin(Date.now() / 310)) * 0.35 + seeded(Date.now() % 997) * 0.4;
      setLevels((l) => [...l.slice(1 - BARS), level]);
    }, 100);
    return () => window.clearInterval(t);
  }, [state]);
  const start = async () => {
    setError('');
    if (capture) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream);
        const chunks: Blob[] = [];
        rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        media.current = { rec, stream, chunks };
        if (typeof AudioContext !== 'undefined') {
          const ctx = new AudioContext();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          ctx.createMediaStreamSource(stream).connect(analyser);
          Object.assign(media.current, { ctx, analyser });
        }
        rec.start(1000);
      } catch {
        release();
        setError(L.denied);
        return;
      }
    }
    setTicks(0);
    setLevels([]);
    setState('recording');
  };
  const toggle = () => {
    if (state === 'recording') {
      media.current?.rec.pause();
      setState('paused');
    } else if (state === 'paused') {
      media.current?.rec.resume();
      setState('recording');
    } else void start();
  };
  const finish = () => {
    const m = media.current;
    setState('saved');
    if (!m) return onFinish?.({ audio: null, seconds });
    m.rec.onstop = () => {
      const audio = new Blob(m.chunks, { type: m.rec.mimeType });
      release();
      onFinish?.({ audio, seconds });
    };
    m.rec.stop();
  };
  const busy = state === 'recording' || state === 'paused';
  return (
    <div className={cx('pl-tile pl-recorder', className)} data-state={state} {...langProps(locale)}>
      <div className="pl-recorder__head">
        <strong>{title ?? L.title}</strong>
        {date && <time dateTime={date.toISOString()}>{formatDate(date, locale, { day: 'numeric', month: 'short', year: 'numeric' })}</time>}
      </div>
      <div className="pl-recorder__wave" aria-hidden="true">
        {Array.from({ length: BARS }, (_, i) => {
          const v = levels[levels.length - BARS + i];
          return <span key={i} data-on={v !== undefined || undefined} style={cssVars({ '--pl-h': round(v ?? 0.06) })} />;
        })}
      </div>
      <div className="pl-recorder__foot">
        <span className="pl-recorder__time" dir="ltr">{clockText(seconds, locale)}</span>
        <button type="button" className="pl-recorder__main" aria-label={state === 'recording' ? L.pause : state === 'paused' ? L.resume : L.record} onClick={toggle}>
          {state === 'recording' ? <Glyph name="pause" size={22} /> : <span className="pl-recorder__dot" aria-hidden="true" />}
        </button>
        <button type="button" className="pl-btn pl-btn--ghost pl-btn--sm" disabled={!busy} onClick={finish}>{L.finish}</button>
      </div>
      <span role="status" className="pl-sr-only">{state === 'idle' ? '' : L[state]}</span>
      {error && <p role="alert" className="pl-error-text">{error}</p>}
    </div>
  );
}

/* ---------- DeviceStatus ---------- */

const DEVICE = {
  en: { connected: 'Connected', disconnected: 'Not connected', battery: '{name}: {n}' },
  ar: { connected: 'متصلة', disconnected: 'غير متصلة', battery: '{name}: {n}' },
};
export type DeviceStatusLabels = typeof DEVICE.en;
export interface DeviceStatusProps extends LocaleProps {
  name: string;
  connected?: boolean;
  /** Battery per part, 0–100: e.g. left, right and case. */
  batteries?: Array<{ label: string; level: number }>;
  /** Replaces the built-in earbuds drawing. */
  art?: ReactNode;
  labels?: Partial<DeviceStatusLabels>;
  className?: string;
}

/** Paired device card: earbuds by default, with a battery ring for each part. */
export function DeviceStatus({ name, connected = true, batteries = [], art, locale, labels, className }: DeviceStatusProps) {
  const L = pickText(locale, DEVICE, labels);
  return (
    <div className={cx('pl-tile pl-device-status', className)} data-on={connected || undefined} {...langProps(locale)}>
      <span className="pl-device-status__art" aria-hidden="true">
        {art ?? (
          <svg viewBox="0 0 120 80" width="120" height="80">
            {[0, 1].map((i) => (
              <g key={i} transform={i ? 'translate(120 0) scale(-1 1)' : undefined}>
                <path className="pl-device-status__bud" d="M50 17c-1-9-10-13-19-10-10 3-14 14-9 22 4 6 9 7 12 6l3 31c1 6 10 6 10 0l-2-33c4-4 6-10 5-16z" />
                <ellipse className="pl-device-status__mesh" cx="28" cy="21" rx="5" ry="7.500" transform="rotate(-18 28 21)" />
                <path className="pl-device-status__shine" d="M42 40l1.500 22" />
              </g>
            ))}
          </svg>
        )}
      </span>
      <strong className="pl-device-status__name">{name}</strong>
      <span className="pl-device-status__state"><span aria-hidden="true" />{connected ? L.connected : L.disconnected}</span>
      {connected && batteries.length > 0 && (
        <ul className="pl-device-status__list">
          {batteries.map((b) => {
            const v = Math.min(100, Math.max(0, b.level));
            const text = formatNumber(v / 100, locale, { style: 'percent' });
            return (
              <li key={b.label} data-low={v <= 20 || undefined}>
                <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="15" pathLength="100" /><circle className="pl-device-status__ring" cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${v} 100`} /></svg>
                <span className="pl-sr-only">{fill(L.battery, { name: b.label, n: text })}</span>
                <span aria-hidden="true">{b.label}<b>{text}</b></span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- LocationCard ---------- */

export interface LocationCardProps extends LocaleProps {
  city: string;
  /** Country, street or "2 km away". */
  detail?: string;
  /** Makes the whole card a link, e.g. to a map. */
  href?: string;
  /** Varies the drawn streets. Default: from the city name. */
  seed?: number;
  /** Replaces the drawn map, e.g. with your map image. */
  map?: ReactNode;
  className?: string;
}

/** A pin on a small drawn map. The streets are decoration, not real geography. */
export function LocationCard({ city, detail, href, seed, map, locale, className }: LocationCardProps) {
  const s = seed ?? [...city].reduce((n, c) => n + c.charCodeAt(0), 0);
  const lines = useMemo(() => {
    const r = (n: number, a: number, b: number) => round(a + seeded(s + n) * (b - a));
    return {
      minor: Array.from({ length: 7 }, (_, i) => `M${r(i, -20, 220)} -10 L${r(i + 20, -20, 220)} 130`).concat(Array.from({ length: 4 }, (_, i) => `M-10 ${r(i + 40, 0, 120)} L210 ${r(i + 60, 0, 120)}`)),
      major: `M-10 ${r(80, 20, 100)} C60 ${r(81, 0, 120)} 130 ${r(82, 0, 120)} 210 ${r(83, 20, 100)}`,
      water: `M-10 ${r(90, 90, 118)} C50 ${r(91, 70, 110)} 110 ${r(92, 100, 124)} 210 ${r(93, 84, 112)} V130 H-10z`,
      park: { x: r(95, 10, 120), y: r(96, 5, 40), w: r(97, 30, 56), h: r(98, 20, 34) },
    };
  }, [s]);
  const body = (
    <>
      <span className="pl-location__map" aria-hidden="true">
        {map ?? (
          <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">
            <rect className="pl-location__park" x={lines.park.x} y={lines.park.y} width={lines.park.w} height={lines.park.h} rx="6" />
            <path className="pl-location__water" d={lines.water} />
            {lines.minor.map((d) => <path key={d} className="pl-location__road" d={d} />)}
            <path className="pl-location__road pl-location__road--major" d={lines.major} />
          </svg>
        )}
        <span className="pl-location__pin"><Glyph name="pin" size={26} /></span>
      </span>
      <span className="pl-location__text"><strong>{city}</strong>{detail && <span>{detail}</span>}</span>
    </>
  );
  const cls = cx('pl-tile pl-location', className);
  return href ? <a className={cls} href={href} {...langProps(locale)}>{body}</a> : <div className={cls} {...langProps(locale)}>{body}</div>;
}

/* ---------- ConnectionToggle ---------- */

const CONNECTION = { en: { on: 'On', off: 'Off', secure: 'Secured' }, ar: { on: 'يعمل', off: 'متوقف', secure: 'شبكة محمية' } };
export type ConnectionToggleLabels = typeof CONNECTION.en;
export interface ConnectionToggleProps extends LocaleProps {
  /** "Wi-Fi", "Hotspot"… */
  label: string;
  /** Shown while on, e.g. the network name. */
  network?: string;
  icon?: GlyphName;
  /** 0–3 bars, drawn next to the network name. */
  strength?: 0 | 1 | 2 | 3;
  secured?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (on: boolean) => void;
  disabled?: boolean;
  labels?: Partial<ConnectionToggleLabels>;
  className?: string;
}

/** Control-panel row for Wi-Fi and similar: icon, network, signal and a switch. */
export function ConnectionToggle({ label, network, icon = 'wifi', strength, secured = false, checked, defaultChecked = false, onChange, disabled, locale, labels, className }: ConnectionToggleProps) {
  const L = pickText(locale, CONNECTION, labels);
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  return (
    <div className={cx('pl-tile pl-connection', className)} data-on={on || undefined} {...langProps(locale)}>
      <span className="pl-connection__icon" aria-hidden="true"><Glyph name={icon} size={22} /></span>
      <span className="pl-connection__text">
        <strong>{label}</strong>
        <span className="pl-connection__net">
          <span>{on ? network ?? L.on : L.off}</span>
          {on && secured && <><Glyph name="lock" size={13} /><span className="pl-sr-only">{L.secure}</span></>}
          {on && strength !== undefined && <span className="pl-connection__bars" role="img" aria-label={`${formatNumber(strength, locale)} / ${formatNumber(3, locale)}`}>{[1, 2, 3].map((n) => <i key={n} data-on={n <= strength || undefined} />)}</span>}
        </span>
      </span>
      <Switch label={label} checked={on} onChange={setOn} disabled={disabled} />
    </div>
  );
}

/* ---------- FlightTracker ---------- */

const FLIGHT = {
  en: { title: 'Flight {n}', scheduled: 'Departs in {t}', air: 'Lands in {t}', landed: 'Landed', delayed: 'Delayed', h: '{h} h {m} min', m: '{m} min', progress: 'Flight progress' },
  ar: { title: 'رحلة {n}', scheduled: 'تقلع خلال {t}', air: 'تهبط خلال {t}', landed: 'وصلت', delayed: 'متأخرة', h: '{h} س {m} د', m: '{m} د', progress: 'تقدّم الرحلة' },
};
export type FlightTrackerLabels = typeof FLIGHT.en;
export interface FlightStop { code: string; city: string; time: Date; timeZone?: string }
export interface FlightTrackerProps extends LocaleProps {
  flight: string;
  from: FlightStop;
  to: FlightStop;
  delayed?: boolean;
  /** Fixed "now", for tests and screenshots. */
  now?: Date;
  labels?: Partial<FlightTrackerLabels>;
  className?: string;
}

/** Countdown to landing with a plane that moves along the route as time passes. */
export function FlightTracker({ flight, from, to, delayed = false, now: fixed, locale, labels, className }: FlightTrackerProps) {
  const L = pickText(locale, FLIGHT, labels);
  const now = useNow(30000, fixed);
  const start = from.time.getTime();
  const end = to.time.getTime();
  const at = now?.getTime() ?? start;
  const p = Math.min(1, Math.max(0, (at - start) / Math.max(1, end - start)));
  const span = (ms: number) => {
    const min = Math.max(0, Math.ceil(ms / 60000));
    const vars = { h: formatNumber(Math.floor(min / 60), locale), m: formatNumber(min % 60, locale) };
    return fill(min >= 60 ? L.h : L.m, vars);
  };
  const status = at < start ? fill(L.scheduled, { t: span(start - at) }) : at < end ? fill(L.air, { t: span(end - at) }) : L.landed;
  const stop = (s: FlightStop) => (
    <span className="pl-flight__stop">
      <strong dir="ltr">{s.code}</strong>
      <span>{s.city}</span>
      <time dateTime={s.time.toISOString()}>{now ? formatDate(s.time, locale, { hour: 'numeric', minute: '2-digit', timeZone: s.timeZone }) : '–'}</time>
    </span>
  );
  return (
    <section className={cx('pl-tile pl-flight', className)} aria-label={fill(L.title, { n: flight })} {...langProps(locale)}>
      <div className="pl-flight__head">
        <span>{fill(L.title, { n: flight })}</span>
        {delayed && <span className="pl-badge pl-badge--warning">{L.delayed}</span>}
        <strong className="pl-flight__status">{now ? status : '\u00a0'}</strong>
      </div>
      <div className="pl-flight__route">
        {stop(from)}
        <div className="pl-flight__line" role="progressbar" aria-label={L.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} style={cssVars({ '--pl-p': round(p) })}>
          <svg className="pl-flight__plane" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M22 12c0-1-1.200-1.600-2.600-1.600h-5L9 3H7l2.500 7.400H5L3.200 8H2l1.200 4L2 16h1.200L5 13.600h4.500L7 21h2l5.400-7.400h5C20.800 13.600 22 13 22 12z" fill="currentColor" /></svg>
        </div>
        {stop(to)}
      </div>
    </section>
  );
}

/* ---------- RideSummary ---------- */

const RIDE = {
  en: { distance: 'Distance', speed: 'Average', duration: 'Time', km: '{n} km', kmh: '{n} km/h', min: '{n} min' },
  ar: { distance: 'المسافة', speed: 'المعدل', duration: 'المدة', km: '{n} كم', kmh: '{n} كم/س', min: '{n} د' },
};
export type RideSummaryLabels = typeof RIDE.en;
export interface RideSummaryProps extends LocaleProps {
  title: string;
  /** Kilometres. */
  distance: number;
  /** Minutes. The average speed is worked out from both. */
  minutes: number;
  /** Line with a leaf, e.g. "1.2 kg CO₂ saved". You supply the claim. */
  note?: string;
  /** Replaces the scooter drawing. */
  art?: ReactNode;
  labels?: Partial<RideSummaryLabels>;
  className?: string;
}

/** End-of-ride card for scooters, bikes and runs. */
export function RideSummary({ title, distance, minutes, note, art, locale, labels, className }: RideSummaryProps) {
  const L = pickText(locale, RIDE, labels);
  const n = (v: number, d = 1) => formatNumber(v, locale, { maximumFractionDigits: d });
  const stats = [
    [L.distance, fill(L.km, { n: n(distance) })],
    [L.speed, fill(L.kmh, { n: n(minutes > 0 ? distance / (minutes / 60) : 0) })],
    [L.duration, fill(L.min, { n: n(minutes, 0) })],
  ];
  return (
    <section className={cx('pl-tile pl-ride', className)} aria-label={title} {...langProps(locale)}>
      <div className="pl-ride__art" aria-hidden="true">
        {art ?? (
          <svg viewBox="0 0 200 110">
            <path className="pl-ride__ground" d="M0 98h200" />
            <g className="pl-ride__speed"><path d="M8 52h26M2 66h20M14 80h16" /></g>
            <path className="pl-ride__frame" d="M62 86h66c10 0 12-4 14-12L152 24M141 22h20" />
            <path className="pl-ride__deck" d="M70 82h58" />
            {[56, 148].map((x) => <g key={x} className="pl-ride__wheel" style={{ transformOrigin: `${x}px 86px` }}><circle cx={x} cy="86" r="12" /><path d={`M${x - 8} 86h16M${x} 78v16`} /></g>)}
            <circle className="pl-ride__light" cx="156" cy="34" r="4" />
          </svg>
        )}
      </div>
      <strong className="pl-ride__title">{title}</strong>
      <dl className="pl-ride__stats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {note && <p className="pl-ride__note"><Glyph name="leaf" size={16} />{note}</p>}
    </section>
  );
}

/* ---------- AgendaWidget ---------- */

const AGENDA = { en: { title: 'Today', progress: '{d} of {n} done', empty: 'Nothing planned' }, ar: { title: 'اليوم', progress: 'أُنجز {d} من {n}', empty: 'لا شيء مخطط' } };
export type AgendaWidgetLabels = typeof AGENDA.en;
export interface AgendaItem { id: string; title: string; time?: string; done?: boolean }
export interface AgendaWidgetProps extends LocaleProps {
  items: AgendaItem[];
  title?: string;
  /** Called with the new list after a tap. Without it the widget keeps its own state. */
  onChange?: (items: AgendaItem[]) => void;
  labels?: Partial<AgendaWidgetLabels>;
  className?: string;
}

/** The day's tasks with times. Tap a row to tick it off. */
export function AgendaWidget({ items, title, onChange, locale, labels, className }: AgendaWidgetProps) {
  const L = pickText(locale, AGENDA, labels);
  const [own, setOwn] = useListCopy(items);
  const done = own.filter((i) => i.done).length;
  const id = useId();
  const toggle = (key: string) => {
    const next = own.map((i) => (i.id === key ? { ...i, done: !i.done } : i));
    setOwn(next);
    onChange?.(next);
  };
  return (
    <section className={cx('pl-tile pl-agenda', className)} aria-labelledby={id} {...langProps(locale)}>
      <div className="pl-agenda__head">
        <strong id={id}>{title ?? L.title}</strong>
        <span role="status">{fill(L.progress, { d: formatNumber(done, locale), n: formatNumber(own.length, locale) })}</span>
      </div>
      <span className="pl-agenda__bar" aria-hidden="true" style={cssVars({ '--pl-p': own.length ? round(done / own.length) : 0 })} />
      {own.length === 0 && <p className="pl-hint">{L.empty}</p>}
      <ul className="pl-agenda__list">
        {own.map((i) => (
          <li key={i.id}>
            <label className="pl-agenda__row" data-done={i.done || undefined}>
              <input type="checkbox" className="pl-agenda__box" checked={!!i.done} onChange={() => toggle(i.id)} />
              <span className="pl-agenda__mark" aria-hidden="true"><Glyph name="check" size={14} /></span>
              <span className="pl-agenda__title">{i.title}</span>
              {i.time && <span className="pl-agenda__time">{i.time}</span>}
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- CountdownCard ---------- */

const COUNT = { en: { days: 'days', hours: 'hours', minutes: 'minutes', ended: 'It is time' }, ar: { days: 'يوم', hours: 'ساعة', minutes: 'دقيقة', ended: 'حان الوقت' } };
export type CountdownCardLabels = typeof COUNT.en;
export interface CountdownCardProps extends LocaleProps {
  title: string;
  /** When it happens. */
  date: Date;
  detail?: ReactNode;
  now?: Date;
  labels?: Partial<CountdownCardLabels>;
  className?: string;
}

/** Days, hours and minutes to an event. Updates by the minute, without ticking animations. */
export function CountdownCard({ title, date, detail, now: fixed, locale, labels, className }: CountdownCardProps) {
  const L = pickText(locale, COUNT, labels);
  const now = useNow(1000 * 15, fixed);
  const min = now ? Math.max(0, Math.ceil((date.getTime() - now.getTime()) / 60000)) : null;
  const parts: Array<[number | null, string]> = [
    [min === null ? null : Math.floor(min / 1440), L.days],
    [min === null ? null : Math.floor((min % 1440) / 60), L.hours],
    [min === null ? null : min % 60, L.minutes],
  ];
  return (
    <section className={cx('pl-tile pl-countdown', className)} aria-label={title} {...langProps(locale)}>
      <p className="pl-countdown__title">{title}</p>
      {min === 0 ? (
        <p className="pl-countdown__ended">{L.ended}</p>
      ) : (
        <div className="pl-countdown__parts" role="timer">
          {parts.map(([v, unit]) => (
            <span key={unit} className="pl-countdown__part">
              <strong>{v === null ? '–' : formatNumber(v, locale, { minimumIntegerDigits: 2 })}</strong> <span>{unit}</span>
            </span>
          ))}
        </div>
      )}
      <p className="pl-countdown__detail">{detail ?? <time dateTime={date.toISOString()}>{now ? formatDate(date, locale, { dateStyle: 'long' }) : '\u00a0'}</time>}</p>
    </section>
  );
}
