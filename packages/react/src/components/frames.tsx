// frames — device mock-ups, picture frames and hand-drawn annotations. They hold any content.
import { type CSSProperties, type ReactNode } from 'react';
import { cx } from '../utils';
import { cssVars, Glyph, pickText, type LocaleProps } from './kit';

/* ---------- Device frames ---------- */

export type DeviceFinish = 'graphite' | 'silver' | 'sand' | 'sky' | 'mint' | 'rose' | 'plum';
export interface DeviceFrameProps {
  children?: ReactNode;
  finish?: DeviceFinish;
  /** 0–1: how much of the screen shows from the top. Below 1 the device is cropped with a soft edge. */
  visibleRatio?: number;
  /** CSS width. */
  width?: CSSProperties['width'];
  /** Describes the screen when it is a picture. Leave out when the content speaks for itself. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

function Device({ kind, children, finish = 'graphite', visibleRatio = 1, width, label, className, style, before, after }: DeviceFrameProps & { kind: string; before?: ReactNode; after?: ReactNode }) {
  const cropped = visibleRatio < 1;
  return (
    <div className={cx('pl-device', `pl-device--${kind}`, `pl-device--${finish}`, className)} role={label ? 'group' : undefined} aria-label={label} data-cropped={cropped || undefined} style={cssVars({ '--pl-device-w': typeof width === 'number' ? `${width}px` : width, '--pl-device-show': Math.min(1, Math.max(0.1, visibleRatio)) }, style)}>
      <div className="pl-device__body">
        {before}
        <div className="pl-device__screen">{children}</div>
        {after}
      </div>
    </div>
  );
}

export interface PhoneFrameProps extends DeviceFrameProps { /** Camera cut-out. */ cutout?: 'pill' | 'dot' | 'none' }
/** Phone with rounded glass, side buttons and a camera cut-out. */
export function PhoneFrame({ cutout = 'pill', ...rest }: PhoneFrameProps) {
  return <Device kind="phone" {...rest} before={<><i className="pl-device__key pl-device__key--a" aria-hidden="true" /><i className="pl-device__key pl-device__key--b" aria-hidden="true" />{cutout !== 'none' && <i className={`pl-device__cam pl-device__cam--${cutout}`} aria-hidden="true" />}</>} />;
}
/** Tablet, portrait or landscape. */
export function TabletFrame({ landscape = false, ...rest }: DeviceFrameProps & { landscape?: boolean }) {
  return <Device kind={landscape ? 'tablet pl-device--landscape' : 'tablet'} {...rest} before={<><i className="pl-device__key pl-device__key--a" aria-hidden="true" /><i className="pl-device__cam pl-device__cam--lens" aria-hidden="true" /></>} />;
}
/** Laptop with a hinge and a front lip. */
export function LaptopFrame(props: DeviceFrameProps) {
  return <Device kind="laptop" {...props} before={<i className="pl-device__cam pl-device__cam--lens" aria-hidden="true" />} after={<i className="pl-device__base" aria-hidden="true" />} />;
}
/** Smart watch with a band and a crown. */
export function WatchFrame(props: DeviceFrameProps) {
  return <Device kind="watch" {...props} before={<><i className="pl-device__band pl-device__band--top" aria-hidden="true" /><i className="pl-device__crown" aria-hidden="true" /></>} after={<i className="pl-device__band pl-device__band--bottom" aria-hidden="true" />} />;
}
const PLAYER = { en: { menu: 'Menu', previous: 'Previous', next: 'Next', play: 'Play or pause' }, ar: { menu: 'القائمة', previous: 'السابق', next: 'التالي', play: 'تشغيل أو إيقاف' } };
export interface PlayerFrameProps extends DeviceFrameProps, LocaleProps { onPrevious?: () => void; onNext?: () => void; onPlay?: () => void; onMenu?: () => void; labels?: Partial<typeof PLAYER.en> }
/** Pocket music player with a working control wheel. */
export function PlayerFrame({ onPrevious, onNext, onPlay, onMenu, locale, labels, ...rest }: PlayerFrameProps) {
  const L = pickText(locale, PLAYER, labels);
  return (
    <Device
      kind="player"
      {...rest}
      after={
        <div className="pl-device__wheel" dir="ltr">
          <button type="button" className="pl-device__w pl-device__w--n" aria-label={L.menu} onClick={onMenu}><Glyph name="settings" size={18} /></button>
          <button type="button" className="pl-device__w pl-device__w--w" aria-label={L.previous} onClick={onPrevious}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 6v12l-8-6zM11 6v12l-8-6z" fill="currentColor" /></svg></button>
          <button type="button" className="pl-device__w pl-device__w--e" aria-label={L.next} onClick={onNext}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 6v12l8-6zM13 6v12l8-6z" fill="currentColor" /></svg></button>
          <button type="button" className="pl-device__w pl-device__w--s" aria-label={L.play} onClick={onPlay}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 6v12l9-6zM15 6h2.500v12H15zM19.500 6H22v12h-2.500z" fill="currentColor" /></svg></button>
          <span className="pl-device__hub" aria-hidden="true" />
        </div>
      }
    />
  );
}

export interface BrowserFrameProps {
  children?: ReactNode;
  /** Shown in the address bar. */
  url?: string;
  /** 'auto' follows the page theme. */
  chrome?: 'auto' | 'light' | 'dark' | 'clear';
  /** Tab titles above the address bar. The first one is active. */
  tabs?: string[];
  /** Fade the bottom edge out. */
  fade?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}
/** Browser window for screenshots and live previews. */
export function BrowserFrame({ children, url, chrome = 'auto', tabs = [], fade = false, label, className, style }: BrowserFrameProps) {
  return (
    <div className={cx('pl-browser', `pl-browser--${chrome}`, className)} data-theme={chrome === 'light' || chrome === 'dark' ? chrome : undefined} data-fade={fade || undefined} role={label ? 'group' : undefined} aria-label={label} style={style}>
      {tabs.length > 0 && <div className="pl-browser__tabs" aria-hidden="true">{tabs.map((t, i) => <span key={t} data-active={i === 0 || undefined}>{t}</span>)}</div>}
      <div className="pl-browser__bar" aria-hidden="true">
        <span className="pl-browser__dots"><i /><i /><i /></span>
        <span className="pl-browser__url" dir="ltr">{url && <><Glyph name="lock" size={12} />{url}</>}</span>
      </div>
      <div className="pl-browser__view">{children}</div>
    </div>
  );
}

/* ---------- Picture frames ---------- */

export interface TicketFrameProps { children?: ReactNode; /** Bite size in px. */ notch?: number; /** CSS color. Default: the raised surface. */ color?: string; padding?: number; className?: string; style?: CSSProperties }
/** A frame with round bites along every edge, like a stamp or a ticket. */
export function TicketFrame({ children, notch = 14, color, padding = 14, className, style }: TicketFrameProps) {
  return <div className={cx('pl-ticket', className)} style={cssVars({ '--pl-notch': `${notch}px`, '--pl-ticket-bg': color, '--pl-ticket-pad': `${padding}px` }, style)}><div className="pl-ticket__inner">{children}</div></div>;
}

export interface PolaroidFrameProps {
  children?: ReactNode;
  caption?: ReactNode;
  /** hard: crisp offset shadow. soft: lifted print. */
  variant?: 'hard' | 'soft';
  /** Degrees of tilt. */
  tilt?: number;
  /** A sticky note clipped to the corner. */
  note?: { title?: ReactNode; body?: ReactNode; footer?: ReactNode };
  className?: string;
  style?: CSSProperties;
}
/** Instant-photo frame with a caption, and an optional clipped note. */
export function PolaroidFrame({ children, caption, variant = 'soft', tilt = 0, note, className, style }: PolaroidFrameProps) {
  return (
    <figure className={cx('pl-polaroid', `pl-polaroid--${variant}`, className)} style={cssVars({ '--pl-tilt': `${tilt}deg` }, style)}>
      <div className="pl-polaroid__photo">{children}</div>
      {caption && <figcaption className="pl-polaroid__caption">{caption}</figcaption>}
      {note && (
        <div className="pl-polaroid__note">
          <svg className="pl-polaroid__clip" viewBox="0 0 16 34" width="16" height="34" aria-hidden="true"><path d="M4 11v14a4 4 0 0 0 8 0V7a3 3 0 0 0-6 0v16" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" /></svg>
          {note.title && <strong>{note.title}</strong>}
          {note.body && <span>{note.body}</span>}
          {note.footer && <em>{note.footer}</em>}
        </div>
      )}
    </figure>
  );
}

export interface SelectionFrameProps { children?: ReactNode; handles?: 'square' | 'round' | 'plus'; /** CSS colors. */ lineColor?: string; handleColor?: string; /** Small tag at the bottom, e.g. "320 × 180". */ badge?: ReactNode; className?: string; style?: CSSProperties }
/** The selection box of a design tool: outline, eight handles or corner pluses. */
export function SelectionFrame({ children, handles = 'square', lineColor, handleColor, badge, className, style }: SelectionFrameProps) {
  const spots = handles === 'plus' ? ['tl', 'tr', 'bl', 'br'] : ['tl', 't', 'tr', 'l', 'r', 'bl', 'b', 'br'];
  return (
    <div className={cx('pl-selection', `pl-selection--${handles}`, className)} style={cssVars({ '--pl-sel-line': lineColor, '--pl-sel-handle': handleColor }, style)}>
      {children}
      {spots.map((s) => <i key={s} className="pl-selection__h" data-at={s} aria-hidden="true" />)}
      {badge && <span className="pl-selection__badge">{badge}</span>}
    </div>
  );
}

/* ---------- AnnotatedText ---------- */

export type AnnotationVariant = 'underline' | 'wavy' | 'highlight' | 'circle' | 'box' | 'strike' | 'bracket' | 'arrow';
export interface AnnotatedTextProps {
  children: ReactNode;
  variant?: AnnotationVariant;
  /** CSS color of the ink. */
  color?: string;
  /** A handwritten remark next to the arrow (or under the other marks). */
  note?: ReactNode;
  /** Draw the mark in when it first shows. */
  animate?: boolean;
  /** Use <mark> or <del> semantics when the mark means something. */
  as?: 'span' | 'mark' | 'del' | 'em' | 'strong';
  className?: string;
}
const INK: Record<Exclude<AnnotationVariant, 'arrow'>, string> = {
  underline: 'M2 92C30 86 62 97 98 89',
  wavy: 'M1 92q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0 13-3',
  highlight: 'M2 55C30 50 68 60 98 52',
  circle: 'M58 4C22-2-2 22 2 52s34 48 62 45 38-30 34-56S70 2 38 8',
  box: 'M3 6C32 3 68 7 97 4c2 30-1 60 1 91-32 3-64-1-96 1C4 66 1 36 4 3',
  strike: 'M1 54C34 47 66 60 99 50',
  bracket: 'M7 3C1 4 2 8 2 30s0 62 5 67M93 3c6 1 5 5 5 27s0 62-5 67',
};
/** Pen marks for a word or a phrase. The drawing is decoration; the text stays plain text. */
export function AnnotatedText({ children, variant = 'underline', color, note, animate = true, as: Tag = 'span', className }: AnnotatedTextProps) {
  return (
    <Tag className={cx('pl-annot', `pl-annot--${variant}`, className)} data-animate={animate || undefined} style={cssVars({ '--pl-ink': color })}>
      {variant !== 'arrow' && <svg className="pl-annot__ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={INK[variant]} pathLength="1" vectorEffect="non-scaling-stroke" /></svg>}
      <span className="pl-annot__text">{children}</span>
      {(note || variant === 'arrow') && (
        <span className="pl-annot__note" lang={typeof note === 'string' && /[\u0600-\u06ff]/.test(note) ? 'ar' : undefined}>
          {variant === 'arrow' && <svg viewBox="0 0 44 30" width="44" height="30" aria-hidden="true" focusable="false"><path d="M41 26C30 28 14 24 7 7M3 15 6 5l9 5" pathLength="1" /></svg>}
          {note}
        </span>
      )}
    </Tag>
  );
}
