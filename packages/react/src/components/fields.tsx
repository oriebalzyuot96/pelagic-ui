// fields — Dropdown, PhoneInput, SearchInput, RadioCards, CheckboxField, SwitchField, DateRangeCard.
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { Button } from './actions';
import { Switch, type FieldMetaProps } from './forms';
import { DatePicker, type DatePickerProps } from './forms-advanced';
import { digitLocale, fill, formatDate, formatNumber, Glyph, isArabic, pickText, useValue, type LocaleProps } from './kit';

function message(id: string, hint?: ReactNode, error?: ReactNode) {
  if (error) return { by: `${id}-err`, node: <span id={`${id}-err`} className="pl-error-text">{error}</span> };
  if (hint) return { by: `${id}-hint`, node: <span id={`${id}-hint`} className="pl-hint">{hint}</span> };
  return { by: undefined, node: null };
}

/* ---------- Dropdown ---------- */

const DROPDOWN_TEXT = {
  en: { placeholder: 'Choose…', search: 'Search options', empty: 'No matches', clear: 'Clear' },
  ar: { placeholder: 'اختر…', search: 'ابحث في الخيارات', empty: 'لا نتائج', clear: 'مسح' },
};
export type DropdownLabels = typeof DROPDOWN_TEXT.en;

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Extra words that match in search. */
  keywords?: string;
}

export interface DropdownProps extends FieldMetaProps, LocaleProps {
  options: DropdownOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null, option: DropdownOption | null) => void;
  placeholder?: string;
  /** Adds a filter box at the top of the list (a searchable combobox). */
  searchable?: boolean;
  clearable?: boolean;
  /** 'flush' joins the list to the trigger, for sort and filter bars. */
  variant?: 'default' | 'flush';
  /** Text before the value inside the trigger, e.g. "Sort by". */
  prefix?: string;
  /** What the closed trigger shows for the chosen option. Default: icon and label. */
  renderValue?: (option: DropdownOption) => ReactNode;
  labels?: Partial<DropdownLabels>;
  disabled?: boolean;
  required?: boolean;
  /** Adds a hidden input for form posts. */
  name?: string;
  id?: string;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  className?: string;
}

/** Single select with a styled list: keyboard, type-ahead, optional search, icons and descriptions. */
export function Dropdown({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder,
  searchable = false,
  clearable = false,
  variant = 'default',
  prefix,
  renderValue,
  label,
  hint,
  error,
  locale,
  labels,
  disabled,
  required,
  name,
  id,
  'aria-label': ariaLabel,
  className,
}: DropdownProps) {
  const L = pickText(locale, DROPDOWN_TEXT, labels);
  const autoId = useId();
  const base = id ?? autoId;
  const [chosen, setChosen] = useValue<string | null>(value, defaultValue, (v) => onChange?.(v, options.find((o) => o.value === v) ?? null));
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const msg = message(base, hint, error);
  const selected = options.find((o) => o.value === chosen) ?? null;
  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return q ? options.filter((o) => `${o.label} ${o.description ?? ''} ${o.keywords ?? ''}`.toLocaleLowerCase().includes(q)) : options;
  }, [options, query]);

  const move = (from: number, dir: 1 | -1, list = shown) => {
    for (let i = from + dir; i >= 0 && i < list.length; i += dir) if (!list[i].disabled) return i;
    return from >= 0 && from < list.length ? from : -1;
  };
  const show = (at?: number) => {
    if (disabled) return;
    setQuery('');
    const current = options.findIndex((o) => o.value === chosen);
    setActive(at ?? (current >= 0 ? current : move(-1, 1, options)));
    setOpen(true);
  };
  const close = (focus = true) => {
    setOpen(false);
    setActive(-1);
    if (focus) trigger.current?.focus();
  };
  const choose = (o: DropdownOption | undefined) => {
    if (!o || o.disabled) return;
    setChosen(o.value);
    close();
  };
  useEffect(() => {
    if (!open) return;
    if (searchable) search.current?.focus();
    const outside = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open, searchable]);
  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${base}-o${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, base]);

  const typeahead = (key: string) => {
    const now = Date.now();
    typed.current = { text: now - typed.current.at > 700 ? key : typed.current.text + key, at: now };
    const q = typed.current.text.toLocaleLowerCase();
    const start = q.length === 1 ? active + 1 : Math.max(0, active);
    for (let k = 0; k < options.length; k++) {
      const i = (start + k) % options.length;
      if (!options[i].disabled && options[i].label.toLocaleLowerCase().startsWith(q)) return i;
    }
    return -1;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const printable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        show();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        show(move(options.length, -1, options));
      } else if (printable) {
        const i = typeahead(e.key);
        if (i >= 0) show(i);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => move(i, e.key === 'ArrowDown' ? 1 : -1));
        break;
      case 'Home':
      case 'End':
        if (searchable) return;
        e.preventDefault();
        setActive(e.key === 'Home' ? move(-1, 1) : move(shown.length, -1));
        break;
      case 'Enter':
        e.preventDefault();
        choose(shown[active]);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case 'Tab':
        close(false);
        break;
      default:
        if (searchable || !printable) return;
        e.preventDefault();
        if (e.key === ' ' && Date.now() - typed.current.at > 700) choose(shown[active]);
        else {
          const i = typeahead(e.key);
          if (i >= 0) setActive(i);
        }
    }
  };
  const activeId = open && active >= 0 && shown[active] ? `${base}-o${active}` : undefined;
  const nameProps = label ? { 'aria-labelledby': `${base}-label ${base}` } : { 'aria-label': [ariaLabel, selected?.label].filter(Boolean).join(': ') || L.placeholder };
  return (
    <div className={cx('pl-field', error && 'pl-field--error', className)}>
      {label && (
        <span id={`${base}-label`} className="pl-label" onClick={() => trigger.current?.focus()}>
          {label}
        </span>
      )}
      <div ref={root} className={cx('pl-dropdown', 'pl-dd', variant === 'flush' && 'pl-dd--flush')} data-open={open || undefined} onBlur={(e) => open && !root.current?.contains(e.relatedTarget as Node | null) && e.relatedTarget && close(false)}>
        <button
          ref={trigger}
          id={base}
          type="button"
          role="combobox"
          className={cx('pl-select-trigger', open && 'is-open', disabled && 'is-disabled')}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${base}-list` : undefined}
          aria-activedescendant={searchable ? undefined : activeId}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={msg.by}
          disabled={disabled}
          onClick={() => (open ? close() : show())}
          onKeyDown={onKeyDown}
          {...nameProps}
        >
          <span className="pl-select-trigger__value">
            {prefix && <span className="pl-dd__prefix">{prefix}</span>}
            {selected ? (
              (renderValue?.(selected) ?? (
                <span className="pl-dd__value">
                  {selected.icon && <span className="pl-dd__icon" aria-hidden="true">{selected.icon}</span>}
                  {selected.label}
                </span>
              ))
            ) : (
              <span className="pl-select-trigger__placeholder">{placeholder ?? L.placeholder}</span>
            )}
          </span>
          <Glyph name="down" size={16} className="pl-select-trigger__icon" />
        </button>
        {clearable && selected && !disabled && (
          <button type="button" className="pl-dd__clear" aria-label={L.clear} onClick={() => { setChosen(null); trigger.current?.focus(); }}>
            <Glyph name="x" size={14} />
          </button>
        )}
        {open && (
          <div className="pl-popup pl-dd__panel" onMouseDown={(e) => (e.target as HTMLElement).tagName !== 'INPUT' && e.preventDefault()}>
            {searchable && (
              <div className="pl-dd__search">
                <Glyph name="search" size={16} />
                <input
                  ref={search}
                  type="text"
                  role="combobox"
                  className="pl-dd__query"
                  aria-label={L.search}
                  aria-expanded="true"
                  aria-autocomplete="list"
                  aria-controls={`${base}-list`}
                  aria-activedescendant={activeId}
                  autoComplete="off"
                  placeholder={L.search}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onKeyDown}
                />
              </div>
            )}
            <div id={`${base}-list`} role="listbox" aria-label={label ?? ariaLabel ?? L.placeholder} className="pl-optionlist">
              {shown.map((o, i) => (
                <div
                  key={o.value}
                  id={`${base}-o${i}`}
                  role="option"
                  aria-selected={o.value === chosen}
                  aria-disabled={o.disabled || undefined}
                  className={cx('pl-option', i === active && 'is-active')}
                  onMouseMove={() => !o.disabled && i !== active && setActive(i)}
                  onClick={() => choose(o)}
                >
                  {o.icon && <span className="pl-dd__icon" aria-hidden="true">{o.icon}</span>}
                  <span className="pl-dd__text">
                    <span>{o.label}</span>
                    {o.description && <span className="pl-dd__desc">{o.description}</span>}
                  </span>
                  {o.value === chosen && <Glyph name="check" size={16} className="pl-dd__check" />}
                </div>
              ))}
            </div>
            {shown.length === 0 && (
              <p className="pl-optionlist__message" role="status">
                {L.empty}
              </p>
            )}
          </div>
        )}
        {name && <input type="hidden" name={name} value={chosen ?? ''} />}
      </div>
      {msg.node}
    </div>
  );
}

/* ---------- PhoneInput ---------- */

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2. */
  code: string;
  dial: string;
  /** Digit groups of the national number, e.g. [1, 4, 4]. */
  groups: number[];
}

/** Dial codes and mobile-number grouping. Pass `countries` to change the list. */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: 'JO', dial: '962', groups: [1, 4, 4] },
  { code: 'SA', dial: '966', groups: [2, 3, 4] },
  { code: 'AE', dial: '971', groups: [2, 3, 4] },
  { code: 'EG', dial: '20', groups: [3, 3, 4] },
  { code: 'PS', dial: '970', groups: [2, 3, 4] },
  { code: 'LB', dial: '961', groups: [2, 3, 3] },
  { code: 'SY', dial: '963', groups: [3, 3, 3] },
  { code: 'IQ', dial: '964', groups: [3, 3, 4] },
  { code: 'KW', dial: '965', groups: [4, 4] },
  { code: 'QA', dial: '974', groups: [4, 4] },
  { code: 'BH', dial: '973', groups: [4, 4] },
  { code: 'OM', dial: '968', groups: [4, 4] },
  { code: 'MA', dial: '212', groups: [3, 6] },
  { code: 'TN', dial: '216', groups: [2, 3, 3] },
  { code: 'TR', dial: '90', groups: [3, 3, 2, 2] },
  { code: 'GB', dial: '44', groups: [4, 6] },
  { code: 'FR', dial: '33', groups: [1, 2, 2, 2, 2] },
  { code: 'US', dial: '1', groups: [3, 3, 4] },
];

const total = (c: PhoneCountry) => c.groups.reduce((a, b) => a + b, 0);
/** "791234567" → "7 9123 4567" for Jordan. */
export function formatPhone(digits: string, country: PhoneCountry): string {
  const out: string[] = [];
  let at = 0;
  for (const g of country.groups) {
    if (at >= digits.length) break;
    out.push(digits.slice(at, at + g));
    at += g;
  }
  return out.join(' ');
}
const latinDigits = (s: string) => s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

const PHONE_TEXT = {
  en: { label: 'Phone number', country: 'Country code' },
  ar: { label: 'رقم الهاتف', country: 'رمز الدولة' },
};
export type PhoneInputLabels = typeof PHONE_TEXT.en;

export interface PhoneValue {
  country: string;
  /** National digits without the leading zero. */
  digits: string;
  /** "+962791234567", or '' when empty. */
  e164: string;
  /** The number of digits matches the country's mobile format. */
  complete: boolean;
}

export interface PhoneInputProps extends FieldMetaProps, LocaleProps {
  countries?: PhoneCountry[];
  defaultCountry?: string;
  /** National digits. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: PhoneValue) => void;
  labels?: Partial<PhoneInputLabels>;
  disabled?: boolean;
  required?: boolean;
  /** Posts the E.164 value. */
  name?: string;
  id?: string;
  className?: string;
}

/** Dial code plus number: groups digits while typing and understands a pasted +international number. */
export function PhoneInput({ countries = PHONE_COUNTRIES, defaultCountry, value, defaultValue = '', onChange, label, hint, error, locale, labels, disabled, required, name, id, className }: PhoneInputProps) {
  const L = pickText(locale, PHONE_TEXT, labels);
  const autoId = useId();
  const base = id ?? autoId;
  const [code, setCode] = useState(defaultCountry ?? countries[0].code);
  const [inner, setInner] = useState(defaultValue);
  const country = countries.find((c) => c.code === code) ?? countries[0];
  const digits = value ?? inner;
  const msg = message(base, hint, error);
  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale ?? 'en'], { type: 'region' });
    } catch {
      return null;
    }
  }, [locale]);
  const emit = (c: PhoneCountry, d: string) => {
    setInner(d);
    onChange?.({ country: c.code, digits: d, e164: d ? `+${c.dial}${d}` : '', complete: d.length === total(c) });
  };
  const onText = (raw: string) => {
    const text = latinDigits(raw).trim();
    const all = text.replace(/\D/g, '');
    const intl = text.startsWith('+') ? all : text.startsWith('00') ? all.slice(2) : null;
    if (intl) {
      // Longest dial code first, so +970 is never read as +97.
      const match = [...countries].sort((a, b) => b.dial.length - a.dial.length).find((c) => intl.startsWith(c.dial));
      if (match) {
        setCode(match.code);
        emit(match, intl.slice(match.dial.length).replace(/^0+/, '').slice(0, total(match)));
        return;
      }
    }
    emit(country, all.replace(/^0+/, '').slice(0, total(country)));
  };
  // Grouping adds spaces, so put the caret back after the same digit instead of at the end.
  const field = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  useEffect(() => {
    const el = field.current;
    if (!el || caret.current === null) return;
    let left = caret.current;
    let at = 0;
    while (left > 0 && at < el.value.length) if (/\d/.test(el.value[at++])) left--;
    caret.current = null;
    el.setSelectionRange?.(at, at);
  });
  const example = formatPhone('7'.padEnd(total(country), '0'), country);
  return (
    <div className={cx('pl-field', error && 'pl-field--error', className)}>
      <label className="pl-label" htmlFor={base}>
        {label ?? L.label}
      </label>
      <div className="pl-phone" dir="ltr">
        <Dropdown
          aria-label={L.country}
          className="pl-phone__country"
          searchable
          locale={locale}
          disabled={disabled}
          value={country.code}
          onChange={(v) => {
            const next = countries.find((c) => c.code === v) ?? country;
            setCode(next.code);
            emit(next, digits.slice(0, total(next)));
          }}
          options={countries.map((c) => ({ value: c.code, label: names?.of(c.code) ?? c.code, description: `+${c.dial}`, keywords: `${c.code} ${c.dial}`, icon: <span className="pl-phone__iso">{c.code}</span> }))}
          renderValue={(o) => (
            <span className="pl-dd__value">
              <span className="pl-phone__iso">{o.value}</span>+{country.dial}
            </span>
          )}
        />
        <input
          ref={field}
          id={base}
          className="pl-input pl-phone__number"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={example.replace(/\d/g, '0')}
          value={formatPhone(digits, country)}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={msg.by}
          onChange={(e) => {
            const { value: raw, selectionStart } = e.target;
            const before = latinDigits(raw.slice(0, selectionStart ?? raw.length)).replace(/\D/g, '').length;
            caret.current = selectionStart !== null && selectionStart < raw.length ? before : null;
            onText(raw);
          }}
        />
      </div>
      {name && <input type="hidden" name={name} value={digits ? `+${country.dial}${digits}` : ''} />}
      {msg.node}
    </div>
  );
}

/* ---------- SearchInput ---------- */

const SEARCH_TEXT = { en: { label: 'Search', clear: 'Clear search' }, ar: { label: 'بحث', clear: 'مسح البحث' } };
export type SearchInputLabels = typeof SEARCH_TEXT.en;

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'>, LocaleProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called on Enter. */
  onSearch?: (value: string) => void;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** A single key that focuses the field from anywhere on the page, e.g. "/". Shown as a hint. */
  hotkey?: string;
  labels?: Partial<SearchInputLabels>;
}

/** Search box with an icon, a clear button, a busy state and an optional focus key. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, defaultValue = '', onChange, onSearch, loading = false, size = 'md', hotkey, locale, labels, className, placeholder, disabled, onKeyDown, ...rest },
  ref,
) {
  const L = pickText(locale, SEARCH_TEXT, labels);
  const [text, setText] = useValue(value, defaultValue, onChange);
  const input = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== hotkey || e.ctrlKey || e.metaKey || e.altKey || t?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hotkey]);
  return (
    <div role="search" className={cx('pl-search', size !== 'md' && `pl-search--${size}`, className)}>
      <span className="pl-search__icon" aria-hidden="true">
        {loading ? <span className="pl-spinner" /> : <Glyph name="search" size={18} />}
      </span>
      <input
        ref={(el) => {
          input.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        type="search"
        className="pl-input pl-search__input"
        aria-label={rest['aria-labelledby'] ? undefined : L.label}
        aria-busy={loading || undefined}
        aria-keyshortcuts={hotkey}
        placeholder={placeholder ?? L.label}
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === 'Enter') onSearch?.(text);
          if (e.key === 'Escape' && text) {
            e.preventDefault();
            e.stopPropagation();
            setText('');
          }
        }}
        {...rest}
      />
      {text && !disabled ? (
        <button type="button" className="pl-search__clear" aria-label={L.clear} onClick={() => { setText(''); input.current?.focus(); }}>
          <Glyph name="x" size={16} />
        </button>
      ) : (
        hotkey && <kbd className="pl-search__key" aria-hidden="true">{hotkey}</kbd>
      )}
    </div>
  );
});

/* ---------- RadioCards ---------- */

export interface RadioCardOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Shown at the end: a price, a badge. */
  meta?: ReactNode;
  disabled?: boolean;
}

export interface RadioCardsProps {
  /** Group label. */
  label: string;
  hideLabel?: boolean;
  options: RadioCardOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Horizontal cards wrap when they run out of room. */
  orientation?: 'vertical' | 'horizontal';
  hint?: string;
  error?: string;
  name?: string;
  className?: string;
}

/** Radio buttons as cards, for plans, delivery and payment choices. Native radios underneath. */
export function RadioCards({ label, hideLabel = false, options, value, defaultValue = '', onChange, orientation = 'vertical', hint, error, name, className }: RadioCardsProps) {
  const id = useId();
  const [chosen, setChosen] = useValue(value, defaultValue, onChange);
  const msg = message(id, hint, error);
  return (
    <fieldset className={cx('pl-field', 'pl-rcards', error && 'pl-field--error', className)} aria-describedby={msg.by}>
      <legend className={hideLabel ? 'pl-sr-only' : 'pl-label'}>{label}</legend>
      <div className="pl-rcards__list" data-orientation={orientation}>
        {options.map((o) => (
          <label key={o.value} className="pl-rcard" data-checked={chosen === o.value || undefined} data-disabled={o.disabled || undefined}>
            <input
              type="radio"
              className="pl-rcard__input"
              name={name ?? id}
              value={o.value}
              checked={chosen === o.value}
              disabled={o.disabled}
              aria-describedby={o.description ? `${id}-${o.value}-d` : undefined}
              aria-labelledby={`${id}-${o.value}-l`}
              onChange={() => setChosen(o.value)}
            />
            {o.icon && <span className="pl-rcard__icon" aria-hidden="true">{o.icon}</span>}
            <span className="pl-rcard__text">
              <span id={`${id}-${o.value}-l`} className="pl-rcard__label">{o.label}</span>
              {o.description && <span id={`${id}-${o.value}-d`} className="pl-rcard__desc">{o.description}</span>}
            </span>
            {o.meta && <span className="pl-rcard__meta">{o.meta}</span>}
            <span className="pl-rcard__dot" aria-hidden="true" />
          </label>
        ))}
      </div>
      {msg.node}
    </fieldset>
  );
}

/* ---------- CheckboxField and SwitchField ---------- */

export interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

/** Checkbox with a hint and an error message wired to it. */
export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(function CheckboxField({ label, hint, error, id, className, disabled, ...rest }, ref) {
  const autoId = useId();
  const base = id ?? autoId;
  const msg = message(base, hint, error);
  return (
    <div className={cx('pl-field', 'pl-choicefield', !!error && 'pl-field--error', className)}>
      <label className={cx('pl-check', disabled && 'pl-check--disabled')} htmlFor={base}>
        <input ref={ref} id={base} type="checkbox" disabled={disabled} aria-invalid={error ? true : undefined} aria-describedby={msg.by} {...rest} />
        <span>{label}</span>
      </label>
      {msg.node && <div className="pl-choicefield__msg">{msg.node}</div>}
    </div>
  );
});

export interface SwitchFieldProps {
  label: string;
  hint?: ReactNode;
  error?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Adds a hidden input for form posts while on. */
  name?: string;
  className?: string;
}

/** A settings row: label and hint at the start, switch at the end. */
export function SwitchField({ label, hint, error, checked, defaultChecked = false, onChange, disabled, name, className }: SwitchFieldProps) {
  const id = useId();
  const [on, setOn] = useValue(checked, defaultChecked, onChange);
  const msg = message(id, hint, error);
  return (
    <div role="group" aria-label={label} aria-describedby={msg.by} className={cx('pl-switchfield', !!error && 'pl-field--error', disabled && 'pl-switchfield--disabled', className)}>
      <span className="pl-switchfield__text" onClick={() => !disabled && setOn(!on)}>
        <span className="pl-label" aria-hidden="true">{label}</span>
        {msg.node}
      </span>
      <Switch label={label} checked={on} onChange={setOn} disabled={disabled} />
      {name && on && <input type="hidden" name={name} value="on" />}
    </div>
  );
}

/* ---------- DateRangeCard ---------- */

const RANGE_TEXT = {
  en: { start: 'Check-in', end: 'Check-out', add: 'Add date', one: '1 night', other: '{n} nights', clear: 'Clear', apply: 'Apply', title: 'Choose your dates' },
  ar: { start: 'الوصول', end: 'المغادرة', add: 'أضف تاريخاً', one: 'ليلة واحدة', other: 'عدد الليالي: {n}', clear: 'مسح', apply: 'تطبيق', title: 'اختر التواريخ' },
};
const CALENDAR_AR = { chooseDate: 'اختر التاريخ', previousMonth: 'الشهر السابق', nextMonth: 'الشهر التالي', month: 'الشهر', year: 'السنة', today: 'اليوم', clear: 'مسح', done: 'تم', hour: 'الساعة', minute: 'الدقيقة' };
export type DateRangeCardLabels = typeof RANGE_TEXT.en;
export type DateRange = [Date | null, Date | null];

export interface DateRangeCardProps extends LocaleProps, Pick<DatePickerProps, 'minDate' | 'maxDate' | 'disabledDates' | 'disabledDays'> {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  /** Adds an Apply button. */
  onApply?: (range: DateRange) => void;
  labels?: Partial<DateRangeCardLabels>;
  className?: string;
}

/** Trip-style range picker: both dates and the number of nights on top, calendar below. */
export function DateRangeCard({ value, defaultValue = [null, null], onChange, onApply, locale, labels, className, ...picker }: DateRangeCardProps) {
  const L = pickText(locale, RANGE_TEXT, labels);
  const [range, setRange] = useValue(value, defaultValue, onChange);
  const [from, to] = range;
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  const nights = from && to ? day(to) - day(from) : 0;
  const text = (d: Date | null) => (d ? formatDate(d, locale, { weekday: 'short', day: 'numeric', month: 'short' }) : L.add);
  return (
    <section className={cx('pl-range', className)} aria-label={L.title}>
      <div className="pl-range__head">
        {([['start', from], ['end', to]] as const).map(([key, d]) => (
          <div key={key} className="pl-range__end" data-empty={!d || undefined}>
            <span className="pl-range__caption">{L[key]}</span>
            <strong>{text(d)}</strong>
          </div>
        ))}
      </div>
      <DatePicker inline selectionMode="range" locale={digitLocale(locale)} labels={isArabic(locale) ? CALENDAR_AR : undefined} value={from ? (to ? [from, to] : [from]) : []} onChange={(v) => setRange(Array.isArray(v) ? [v[0] ?? null, v[1] ?? null] : [null, null])} {...picker} />
      <div className="pl-range__foot">
        <span role="status" className="pl-range__nights">
          {nights > 0 ? (nights === 1 ? L.one : fill(L.other, { n: formatNumber(nights, locale) })) : ''}
        </span>
        <Button size="sm" variant="ghost" disabled={!from} onClick={() => setRange([null, null])}>
          {L.clear}
        </Button>
        {onApply && (
          <Button size="sm" disabled={!from || !to} onClick={() => onApply(range)}>
            {L.apply}
          </Button>
        )}
      </div>
    </section>
  );
}
