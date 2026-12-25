// buttons — GlossyButton, KeycapButton, CopyButton, QuantityStepper, SlideToConfirm, TactileSwitch.
import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { cssVars, formatNumber, Glyph, isRtl, pickText, useValue, type LocaleProps } from './kit';

/* ---------- GlossyButton ---------- */

export interface GlossyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'neutral' | 'soft' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  /** Arrow after the label: a chevron that grows a tail on hover and focus. Points the reading way in RTL. */
  arrow?: boolean;
  icon?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

/** A call-to-action button with a lit top edge and an arrow that stretches on hover. */
export const GlossyButton = forwardRef<HTMLButtonElement, GlossyButtonProps>(function GlossyButton(
  { variant = 'primary', size = 'md', arrow = false, icon, loading = false, block = false, disabled, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('pl-gloss', `pl-gloss--${variant}`, size !== 'md' && `pl-gloss--${size}`, block && 'pl-gloss--block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="pl-spinner" aria-hidden="true" /> : icon && <span className="pl-gloss__icon" aria-hidden="true">{icon}</span>}
      <span className="pl-gloss__label">{children}</span>
      {arrow && (
        <svg className="pl-gloss__arrow" viewBox="0 0 20 16" width="20" height="16" aria-hidden="true" focusable="false">
          <path className="pl-gloss__tail" d="M3 8h12" />
          <path className="pl-gloss__head" d="M11 3.500 15.500 8 11 12.500" />
        </svg>
      )}
    </button>
  );
});

/* ---------- KeycapButton ---------- */

export interface KeycapButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'solid' | 'soft' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  /** Square key for one icon. Pass aria-label. */
  iconOnly?: boolean;
  /** Turns the key into a toggle that stays down (aria-pressed). */
  pressed?: boolean;
}

/** A raised key with real depth: it travels down when pressed and stays down while `pressed`. */
export const KeycapButton = forwardRef<HTMLButtonElement, KeycapButtonProps>(function KeycapButton(
  { tone = 'solid', size = 'md', iconOnly = false, pressed, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('pl-keycap', `pl-keycap--${tone}`, size !== 'md' && `pl-keycap--${size}`, iconOnly && 'pl-keycap--icon', className)}
      aria-pressed={pressed}
      {...rest}
    >
      <span className="pl-keycap__face">{children}</span>
    </button>
  );
});

/* ---------- CopyButton ---------- */

const COPY_TEXT = {
  en: { copy: 'Copy', copied: 'Copied', failed: 'Could not copy' },
  ar: { copy: 'نسخ', copied: 'تم النسخ', failed: 'تعذّر النسخ' },
};
export type CopyButtonLabels = typeof COPY_TEXT.en;

export interface CopyButtonProps extends LocaleProps {
  /** Text placed on the clipboard. */
  value: string;
  /** Show the value itself next to the button, in the mono face. */
  showValue?: boolean;
  /** Only the icon; the label becomes the accessible name. */
  iconOnly?: boolean;
  /** Milliseconds before the button returns to "Copy". */
  resetAfter?: number;
  onCopy?: (value: string) => void;
  labels?: Partial<CopyButtonLabels>;
  disabled?: boolean;
  className?: string;
}

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* blocked (permissions, insecure page): fall through to the selection route */
    }
  }
  const area = document.createElement('textarea');
  const active = document.activeElement as HTMLElement | null;
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(area);
  area.select();
  const ok = document.execCommand?.('copy');
  area.remove();
  active?.focus?.();
  if (!ok) throw new Error('copy failed');
}

/** Copies text and says so: the icon turns into a check and the result is announced. */
export function CopyButton({ value, showValue = false, iconOnly = false, resetAfter = 2000, onCopy, locale, labels, disabled, className }: CopyButtonProps) {
  const L = pickText(locale, COPY_TEXT, labels);
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), resetAfter);
    return () => window.clearTimeout(t);
  }, [state, resetAfter]);
  const text = state === 'copied' ? L.copied : state === 'failed' ? L.failed : L.copy;
  return (
    <span className={cx('pl-copy', showValue && 'pl-copy--value', className)} data-state={state}>
      {showValue && (
        <code className="pl-copy__value" dir="ltr">
          {value}
        </code>
      )}
      <button
        type="button"
        className="pl-copy__btn"
        aria-label={iconOnly || showValue ? (showValue ? `${L.copy} ${value}` : L.copy) : undefined}
        disabled={disabled}
        onClick={() =>
          writeClipboard(value).then(
            () => {
              setState('copied');
              onCopy?.(value);
            },
            () => setState('failed'),
          )
        }
      >
        <span className="pl-copy__icons" aria-hidden="true">
          <Glyph name="copy" size={16} className="pl-copy__idle" />
          <Glyph name={state === 'failed' ? 'x' : 'check'} size={16} className="pl-copy__done" />
        </span>
        {!iconOnly && <span className="pl-copy__label">{text}</span>}
      </button>
      <span className="pl-sr-only" role="status">
        {state === 'idle' ? '' : text}
      </span>
    </span>
  );
}

/* ---------- QuantityStepper ---------- */

const STEP_TEXT = {
  en: { decrease: 'Decrease', increase: 'Increase', remove: 'Remove' },
  ar: { decrease: 'إنقاص', increase: 'زيادة', remove: 'إزالة' },
};
export type QuantityStepperLabels = typeof STEP_TEXT.en;

export interface QuantityStepperProps extends LocaleProps {
  /** Accessible name, e.g. "Quantity of Olive oil". */
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md';
  /** At `min`, the minus becomes a remove button that calls this. */
  onRemove?: () => void;
  labels?: Partial<QuantityStepperLabels>;
  disabled?: boolean;
  /** Adds a hidden input for form posts. */
  name?: string;
  className?: string;
}

/** Minus, count and plus for carts and forms. The count is a spinbutton, so arrow keys work too. */
export function QuantityStepper({ label, value, defaultValue = 1, onChange, min = 0, max = 99, step = 1, size = 'md', onRemove, locale, labels, disabled, name, className }: QuantityStepperProps) {
  const L = pickText(locale, STEP_TEXT, labels);
  const [count, setCount] = useValue(value, defaultValue, onChange);
  const dir = useRef(1);
  const go = (next: number) => {
    const v = Math.min(max, Math.max(min, next));
    if (disabled || v === count) return;
    dir.current = v > count ? 1 : -1;
    setCount(v);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const jump: Record<string, number> = { ArrowUp: count + step, ArrowDown: count - step, PageUp: count + step * 10, PageDown: count - step * 10, Home: min, End: max };
    if (!(e.key in jump)) return;
    e.preventDefault();
    go(jump[e.key]);
  };
  const atMin = count <= min;
  const atMax = count >= max;
  const removable = atMin && !!onRemove;
  return (
    <div role="group" aria-label={label} className={cx('pl-qty', size === 'sm' && 'pl-qty--sm', disabled && 'pl-qty--disabled', className)}>
      <button type="button" className="pl-qty__btn" aria-label={removable ? L.remove : L.decrease} aria-disabled={disabled || (atMin && !removable) || undefined} onClick={() => (removable && !disabled ? onRemove?.() : go(count - step))}>
        <Glyph name={removable ? 'x' : 'minus'} size={16} />
      </button>
      <span
        className="pl-qty__count"
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuenow={count}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={formatNumber(count, locale)}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
      >
        <span key={count} className="pl-qty__num" data-dir={dir.current > 0 ? 'up' : 'down'}>
          {formatNumber(count, locale)}
        </span>
      </span>
      <button type="button" className="pl-qty__btn" aria-label={L.increase} aria-disabled={disabled || atMax || undefined} onClick={() => go(count + step)}>
        <Glyph name="plus" size={16} />
      </button>
      {name && <input type="hidden" name={name} value={count} />}
    </div>
  );
}

/* ---------- SlideToConfirm ---------- */

const SLIDE_TEXT = {
  en: { label: 'Slide to confirm', pending: 'Working…', done: 'Confirmed', error: 'Something went wrong. Try again.', help: 'Drag to the end, or hold the arrow key. End confirms at once.' },
  ar: { label: 'اسحب للتأكيد', pending: 'جارٍ التنفيذ…', done: 'تم التأكيد', error: 'حدث خطأ. حاول مرة أخرى.', help: 'اسحب حتى النهاية، أو اضغط مفتاح السهم باستمرار. مفتاح End يؤكد فوراً.' },
};
export type SlideToConfirmLabels = typeof SLIDE_TEXT.en;

export interface SlideToConfirmProps extends LocaleProps {
  /** Runs once the handle reaches the end. Return a promise to show the pending state; reject to slide back. */
  onConfirm?: () => void | Promise<unknown>;
  labels?: Partial<SlideToConfirmLabels>;
  tone?: 'primary' | 'success' | 'danger';
  /** Return to the start this many ms after success. 0 (default) stays confirmed. */
  resetAfter?: number;
  disabled?: boolean;
  className?: string;
}

/** Drag the handle across to confirm: hard to trigger by accident, still fully usable from the keyboard. */
export function SlideToConfirm({ onConfirm, locale, labels, tone = 'primary', resetAfter = 0, disabled, className }: SlideToConfirmProps) {
  const L = pickText(locale, SLIDE_TEXT, labels);
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; from: number; width: number; rtl: boolean } | null>(null);
  const [pos, setPos] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [state, setState] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');
  const locked = disabled || state === 'pending' || state === 'done';
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (state !== 'done' || !resetAfter) return;
    const t = window.setTimeout(() => {
      setState('idle');
      setPos(0);
    }, resetAfter);
    return () => window.clearTimeout(t);
  }, [state, resetAfter]);

  const confirm = async () => {
    setPos(1);
    setState('pending');
    try {
      await onConfirm?.();
      if (alive.current) setState('done');
    } catch {
      if (!alive.current) return;
      setState('error');
      setPos(0);
    }
  };
  const onDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (locked || !track.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, from: pos, width: Math.max(1, track.current.clientWidth - e.currentTarget.offsetWidth), rtl: isRtl(track.current) };
    setDragging(true);
    if (state === 'error') setState('idle');
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (d) setPos(Math.min(1, Math.max(0, d.from + ((e.clientX - d.x) * (d.rtl ? -1 : 1)) / d.width)));
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (pos > 0.92) void confirm();
    else setPos(0);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (locked) return;
    const rtl = isRtl(track.current);
    const forward = e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const back = e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    if (!forward && !back && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    if (state === 'error') setState('idle');
    const next = e.key === 'End' ? 1 : e.key === 'Home' ? 0 : Math.round((pos + (forward ? 0.1 : -0.1)) * 10) / 10;
    if (next >= 1) void confirm();
    else setPos(Math.max(0, next));
  };
  const text = state === 'idle' ? L.label : L[state];
  return (
    <div className={cx('pl-slide', `pl-slide--${tone}`, disabled && 'pl-slide--disabled', className)} data-state={state} data-dragging={dragging || undefined} style={cssVars({ '--pl-slide-p': pos })}>
      <div ref={track} className="pl-slide__track">
        <span className="pl-slide__fill" aria-hidden="true" />
        <span className="pl-slide__label" aria-hidden="true">
          {text}
        </span>
        <span
          className="pl-slide__handle"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={L.label}
          aria-describedby={`${id}-help`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos * 100)}
          aria-valuetext={state === 'idle' ? `${formatNumber(Math.round(pos * 100), locale)}%` : text}
          aria-disabled={locked || undefined}
          aria-busy={state === 'pending' || undefined}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
            setPos(0);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => !drag.current && state === 'idle' && setPos(0)}
        >
          {state === 'pending' ? <span className="pl-spinner" aria-hidden="true" /> : <Glyph name={state === 'done' ? 'check' : 'arrow'} size={20} />}
        </span>
      </div>
      <span id={`${id}-help`} hidden>
        {L.help}
      </span>
      <span className="pl-sr-only" role="status">
        {state === 'idle' ? '' : text}
      </span>
    </div>
  );
}

/* ---------- TactileSwitch ---------- */

export interface TactileSwitchProps {
  /** Accessible name. */
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  size?: 'md' | 'lg';
  disabled?: boolean;
  /** Adds a hidden checkbox-like input for form posts. */
  name?: string;
  id?: string;
  className?: string;
}

/** A machined-looking switch: brushed track, dimpled knob and a lit channel when on. */
export function TactileSwitch({ label, checked, defaultChecked = false, onChange, size = 'md', disabled, name, id, className }: TactileSwitchProps) {
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  return (
    <>
      <button id={id} type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={cx('pl-tactile', size === 'lg' && 'pl-tactile--lg', className)} onClick={() => setOn(!on)}>
        <span className="pl-tactile__channel" aria-hidden="true" />
        <span className="pl-tactile__knob" aria-hidden="true">
          <span className="pl-tactile__dimples" />
        </span>
      </button>
      {name && on && <input type="hidden" name={name} value="on" />}
    </>
  );
}

