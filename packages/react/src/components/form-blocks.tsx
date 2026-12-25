// form-blocks — ready-made forms: LoginForm, SignupForm, ForgotPasswordForm, ContactForm, NewsletterForm, OtpCard.
// They validate, move focus to the first problem and show pending / error / success. No network code: `onSubmit` is yours.
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { cx } from '../utils';
import { Button } from './actions';
import { CheckboxField } from './fields';
import { Input, Textarea } from './forms';
import { InputOtp, Password } from './forms-advanced';
import { clockText, fill, formatNumber, Glyph, isArabic, pickText, type GlyphName, type LocaleProps } from './kit';

/* ---------- Shared ---------- */

/** What `onSubmit` may return: nothing (success), a message for the whole form, or messages per field. */
export type FormResult<K extends string> = void | string | Partial<Record<K, string>>;
type Errors<K extends string> = Partial<Record<K, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function useBlock<K extends string, V extends Record<K, unknown>>(initial: V, validate: (v: V) => Errors<K>, submit: ((v: V) => FormResult<K> | Promise<FormResult<K>>) | undefined, failed: string) {
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors<K>>({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState<'idle' | 'pending' | 'done'>('idle');
  const [attempt, setAttempt] = useState(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  // After a failed attempt, focus the first invalid control.
  useEffect(() => {
    if (attempt) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);
  const set = <F extends K>(field: F, value: V[F]) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  };
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'pending') return;
    setFormError('');
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    setStatus('pending');
    try {
      const result = await submit?.(values);
      if (!alive.current) return;
      if (result) {
        setStatus('idle');
        if (typeof result === 'string') setFormError(result);
        else {
          setErrors(result);
          setAttempt((n) => n + 1);
        }
        return;
      }
      setStatus('done');
    } catch (err) {
      if (!alive.current) return;
      setStatus('idle');
      setFormError(err instanceof Error && err.message ? err.message : failed);
    }
  };
  return { form, values, errors, formError, status, set, onSubmit, reset: () => { setValues(initial); setStatus('idle'); } };
}

export interface FormBlockProps extends LocaleProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Above the title, e.g. a logo. */
  logo?: ReactNode;
  /** Under the form. */
  footer?: ReactNode;
  /** Heading level of the title. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

interface ShellProps extends FormBlockProps {
  icon?: GlyphName;
  fallbackTitle: string;
  fallbackDescription?: string;
  formRef?: RefObject<HTMLFormElement>;
  onSubmit?: (e: FormEvent) => void;
  error?: string;
  busy?: boolean;
  children: ReactNode;
}

function Shell({ title, description, logo, footer, headingLevel = 2, className, locale, icon, fallbackTitle, fallbackDescription, formRef, onSubmit, error, busy, children }: ShellProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as 'h2';
  const text = description ?? fallbackDescription;
  return (
    <div className={cx('pl-formcard', className)} lang={locale} dir={locale ? (isArabic(locale) ? 'rtl' : 'ltr') : undefined}>
      {logo ?? (icon && <span className="pl-formcard__icon" aria-hidden="true"><Glyph name={icon} size={22} /></span>)}
      <Heading id={id} className="pl-formcard__title">{title ?? fallbackTitle}</Heading>
      {text && <p className="pl-formcard__desc">{text}</p>}
      <form ref={formRef} noValidate aria-labelledby={id} aria-busy={busy || undefined} className="pl-formcard__form" onSubmit={onSubmit}>
        <div role="alert" className="pl-formcard__alert" data-empty={!error || undefined}>
          {error && <><Glyph name="alert" size={18} /><span>{error}</span></>}
        </div>
        {children}
      </form>
      {footer && <div className="pl-formcard__footer">{footer}</div>}
    </div>
  );
}

/** Success screen that replaces a form. It takes focus, so the change is announced and Tab continues from here. */
function Done({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} role="group" aria-label={title} className="pl-formcard__done">
      <span className="pl-formcard__tick" aria-hidden="true"><Glyph name="check" size={28} /></span>
      <p className="pl-formcard__donetitle">{title}</p>
      {children && <p className="pl-formcard__desc">{children}</p>}
      {action}
    </div>
  );
}

const COMMON = {
  en: { email: 'Email', password: 'Password', showPassword: 'Show password', needEmail: 'Enter your email', badEmail: 'Enter an email like name@example.com', needPassword: 'Enter your password', failed: 'That did not work. Please try again.' },
  ar: { email: 'البريد الإلكتروني', password: 'كلمة المرور', showPassword: 'إظهار كلمة المرور', needEmail: 'أدخل بريدك الإلكتروني', badEmail: 'أدخل بريداً مثل name@example.com', needPassword: 'أدخل كلمة المرور', failed: 'لم تنجح العملية. حاول مرة أخرى.' },
};
const emailError = (v: string, L: typeof COMMON.en) => (!v.trim() ? L.needEmail : !EMAIL.test(v.trim()) ? L.badEmail : undefined);

/* ---------- LoginForm ---------- */

const LOGIN = {
  en: { ...COMMON.en, title: 'Welcome back', description: 'Sign in to your account.', remember: 'Keep me signed in', forgot: 'Forgot password?', submit: 'Sign in', done: 'You are signed in' },
  ar: { ...COMMON.ar, title: 'أهلاً بعودتك', description: 'سجّل الدخول إلى حسابك.', remember: 'أبقني مسجّلاً', forgot: 'نسيت كلمة المرور؟', submit: 'تسجيل الدخول', done: 'تم تسجيل الدخول' },
};
export type LoginFormLabels = typeof LOGIN.en;
export interface LoginValues { email: string; password: string; remember: boolean }
export interface LoginFormProps extends FormBlockProps {
  onSubmit?: (values: LoginValues) => FormResult<'email' | 'password'> | Promise<FormResult<'email' | 'password'>>;
  /** Shows the "Forgot password?" button. */
  onForgot?: () => void;
  /** Other ways to sign in, above the fields. */
  providers?: ReactNode;
  labels?: Partial<LoginFormLabels>;
}

export function LoginForm({ onSubmit, onForgot, providers, labels, ...shell }: LoginFormProps) {
  const L = pickText(shell.locale, LOGIN, labels);
  const f = useBlock<'email' | 'password' | 'remember', LoginValues & Record<string, unknown>>({ email: '', password: '', remember: false }, (v) => ({ email: emailError(v.email, L), password: v.password ? undefined : L.needPassword }), onSubmit, L.failed);
  return (
    <Shell {...shell} icon="lock" fallbackTitle={L.title} fallbackDescription={L.description} formRef={f.form} onSubmit={f.onSubmit} error={f.formError} busy={f.status === 'pending'}>
      {providers}
      <Input label={L.email} type="email" autoComplete="email" dir="ltr" value={f.values.email} error={f.errors.email} onChange={(e) => f.set('email', e.target.value)} />
      <Password label={L.password} showLabel={L.showPassword} feedback={false} autoComplete="current-password" value={f.values.password} error={f.errors.password} onChange={(e) => f.set('password', e.target.value)} />
      <div className="pl-formcard__row">
        <CheckboxField label={L.remember} checked={f.values.remember} onChange={(e) => f.set('remember', e.target.checked)} />
        {onForgot && <button type="button" className="pl-formcard__link" onClick={onForgot}>{L.forgot}</button>}
      </div>
      <Button type="submit" block size="lg" loading={f.status === 'pending'}>{L.submit}</Button>
      <span role="status" className="pl-formcard__ok">{f.status === 'done' && <><Glyph name="check" size={16} /> {L.done}</>}</span>
    </Shell>
  );
}

/* ---------- SignupForm ---------- */

const SIGNUP = {
  en: { ...COMMON.en, met: 'met', notMet: 'not met', title: 'Create your account', description: 'It takes less than a minute.', name: 'Full name', confirm: 'Confirm password', terms: 'I agree to the terms and the privacy policy', submit: 'Create account', needName: 'Enter your name', weak: 'Choose a password that meets every rule', mismatch: 'The passwords do not match', needTerms: 'Accept the terms to continue', done: 'Account created', doneText: 'We sent a confirmation link to {email}.', rules: 'Password requirements', r1: 'At least 8 characters', r2: 'A letter', r3: 'A number' },
  ar: { ...COMMON.ar, met: 'تحقق', notMet: 'لم يتحقق', title: 'أنشئ حسابك', description: 'لن يستغرق الأمر دقيقة.', name: 'الاسم الكامل', confirm: 'تأكيد كلمة المرور', terms: 'أوافق على الشروط وسياسة الخصوصية', submit: 'إنشاء الحساب', needName: 'أدخل اسمك', weak: 'اختر كلمة مرور تحقق كل الشروط', mismatch: 'كلمتا المرور غير متطابقتين', needTerms: 'وافق على الشروط للمتابعة', done: 'تم إنشاء الحساب', doneText: 'أرسلنا رابط التأكيد إلى {email}.', rules: 'شروط كلمة المرور', r1: '٨ أحرف على الأقل', r2: 'حرف واحد على الأقل', r3: 'رقم واحد على الأقل' },
};
export type SignupFormLabels = typeof SIGNUP.en;
type SignupKey = 'name' | 'email' | 'password' | 'confirm' | 'terms';
export interface SignupValues { name: string; email: string; password: string; confirm: string; terms: boolean }
export interface SignupFormProps extends FormBlockProps {
  onSubmit?: (values: SignupValues) => FormResult<SignupKey> | Promise<FormResult<SignupKey>>;
  /** Replaces the terms sentence, e.g. with links. */
  terms?: ReactNode;
  providers?: ReactNode;
  labels?: Partial<SignupFormLabels>;
}

export function SignupForm({ onSubmit, terms, providers, labels, ...shell }: SignupFormProps) {
  const L = pickText(shell.locale, SIGNUP, labels);
  const rules = [
    { label: L.r1, test: (v: string) => v.length >= 8 },
    { label: L.r2, test: (v: string) => /\p{L}/u.test(v) },
    { label: L.r3, test: (v: string) => /\p{N}/u.test(v) },
  ];
  const f = useBlock<SignupKey, SignupValues>(
    { name: '', email: '', password: '', confirm: '', terms: false },
    (v) => ({
      name: v.name.trim() ? undefined : L.needName,
      email: emailError(v.email, L),
      password: rules.every((r) => r.test(v.password)) ? undefined : L.weak,
      confirm: v.confirm === v.password ? undefined : L.mismatch,
      terms: v.terms ? undefined : L.needTerms,
    }),
    onSubmit,
    L.failed,
  );
  if (f.status === 'done') {
    return (
      <div className={cx('pl-formcard', shell.className)} lang={shell.locale}>
        <Done title={L.done}>{fill(L.doneText, { email: f.values.email.trim() })}</Done>
      </div>
    );
  }
  return (
    <Shell {...shell} icon="user" fallbackTitle={L.title} fallbackDescription={L.description} formRef={f.form} onSubmit={f.onSubmit} error={f.formError} busy={f.status === 'pending'}>
      {providers}
      <Input label={L.name} autoComplete="name" value={f.values.name} error={f.errors.name} onChange={(e) => f.set('name', e.target.value)} />
      <Input label={L.email} type="email" autoComplete="email" dir="ltr" value={f.values.email} error={f.errors.email} onChange={(e) => f.set('email', e.target.value)} />
      <Password label={L.password} showLabel={L.showPassword} feedback={false} requirements={rules} requirementsLabel={L.rules} metLabel={L.met} notMetLabel={L.notMet} autoComplete="new-password" value={f.values.password} error={f.errors.password} onChange={(e) => f.set('password', e.target.value)} />
      <Password label={L.confirm} showLabel={L.showPassword} feedback={false} autoComplete="new-password" value={f.values.confirm} error={f.errors.confirm} onChange={(e) => f.set('confirm', e.target.value)} />
      <CheckboxField label={terms ?? L.terms} checked={f.values.terms} error={f.errors.terms} onChange={(e) => f.set('terms', e.target.checked)} />
      <Button type="submit" block size="lg" loading={f.status === 'pending'}>{L.submit}</Button>
    </Shell>
  );
}

/* ---------- ForgotPasswordForm ---------- */

const FORGOT = {
  en: { ...COMMON.en, title: 'Reset your password', description: 'Enter your email and we will send you a reset link.', submit: 'Send the link', back: 'Back to sign in', done: 'Check your inbox', doneText: 'If {email} has an account, a reset link is on its way.', again: 'Use another email' },
  ar: { ...COMMON.ar, title: 'إعادة تعيين كلمة المرور', description: 'أدخل بريدك وسنرسل لك رابط إعادة التعيين.', submit: 'أرسل الرابط', back: 'العودة لتسجيل الدخول', done: 'تفقّد بريدك', doneText: 'إذا كان لـ {email} حساب، فالرابط في الطريق.', again: 'استخدم بريداً آخر' },
};
export type ForgotPasswordFormLabels = typeof FORGOT.en;
export interface ForgotPasswordFormProps extends FormBlockProps {
  onSubmit?: (values: { email: string }) => FormResult<'email'> | Promise<FormResult<'email'>>;
  /** Shows "Back to sign in". */
  onBack?: () => void;
  labels?: Partial<ForgotPasswordFormLabels>;
}

export function ForgotPasswordForm({ onSubmit, onBack, labels, ...shell }: ForgotPasswordFormProps) {
  const L = pickText(shell.locale, FORGOT, labels);
  const f = useBlock<'email', { email: string }>({ email: '' }, (v) => ({ email: emailError(v.email, L) }), onSubmit, L.failed);
  const back = onBack && <button type="button" className="pl-formcard__link" onClick={onBack}>{L.back}</button>;
  if (f.status === 'done') {
    return (
      <div className={cx('pl-formcard', shell.className)} lang={shell.locale}>
        <Done title={L.done} action={<div className="pl-formcard__row pl-formcard__row--center"><button type="button" className="pl-formcard__link" onClick={f.reset}>{L.again}</button>{back}</div>}>
          {fill(L.doneText, { email: f.values.email.trim() })}
        </Done>
      </div>
    );
  }
  return (
    <Shell {...shell} icon="mail" fallbackTitle={L.title} fallbackDescription={L.description} formRef={f.form} onSubmit={f.onSubmit} error={f.formError} busy={f.status === 'pending'}>
      <Input label={L.email} type="email" autoComplete="email" dir="ltr" value={f.values.email} error={f.errors.email} onChange={(e) => f.set('email', e.target.value)} />
      <Button type="submit" block size="lg" loading={f.status === 'pending'}>{L.submit}</Button>
      {back && <div className="pl-formcard__row pl-formcard__row--center">{back}</div>}
    </Shell>
  );
}

/* ---------- ContactForm ---------- */

const CONTACT = {
  en: { ...COMMON.en, title: 'Get in touch', description: 'We usually reply within one working day.', name: 'Name', message: 'Message', left: '{n} characters left', submit: 'Send message', needName: 'Enter your name', needMessage: 'Write a message of at least {n} characters', done: 'Message sent', doneText: 'Thank you, {name}. We will reply to {email}.', again: 'Send another message', trap: 'Leave this field empty' },
  ar: { ...COMMON.ar, title: 'تواصل معنا', description: 'نرد عادةً خلال يوم عمل واحد.', name: 'الاسم', message: 'الرسالة', left: 'بقي {n} حرفاً', submit: 'إرسال الرسالة', needName: 'أدخل اسمك', needMessage: 'اكتب رسالة من {n} أحرف على الأقل', done: 'تم إرسال الرسالة', doneText: 'شكراً {name}. سنرد على {email}.', again: 'إرسال رسالة أخرى', trap: 'اترك هذا الحقل فارغاً' },
};
export type ContactFormLabels = typeof CONTACT.en;
export interface ContactValues { name: string; email: string; message: string }
export interface ContactFormProps extends FormBlockProps {
  onSubmit?: (values: ContactValues) => FormResult<keyof ContactValues> | Promise<FormResult<keyof ContactValues>>;
  minLength?: number;
  maxLength?: number;
  labels?: Partial<ContactFormLabels>;
}

/** Contact form with a live counter and a hidden trap field: bots that fill it see "sent", and `onSubmit` never runs. */
export function ContactForm({ onSubmit, minLength = 10, maxLength = 500, labels, ...shell }: ContactFormProps) {
  const L = pickText(shell.locale, CONTACT, labels);
  const trap = useRef<HTMLInputElement>(null);
  const f = useBlock<keyof ContactValues, ContactValues & Record<string, unknown>>(
    { name: '', email: '', message: '' },
    (v) => ({ name: v.name.trim() ? undefined : L.needName, email: emailError(v.email, L), message: v.message.trim().length >= minLength ? undefined : fill(L.needMessage, { n: formatNumber(minLength, shell.locale) }) }),
    (v) => (trap.current?.value ? undefined : onSubmit?.(v)),
    L.failed,
  );
  if (f.status === 'done') {
    return (
      <div className={cx('pl-formcard', shell.className)} lang={shell.locale}>
        <Done title={L.done} action={<Button variant="secondary" onClick={f.reset}>{L.again}</Button>}>
          {fill(L.doneText, { name: f.values.name.trim(), email: f.values.email.trim() })}
        </Done>
      </div>
    );
  }
  return (
    <Shell {...shell} icon="comment" fallbackTitle={L.title} fallbackDescription={L.description} formRef={f.form} onSubmit={f.onSubmit} error={f.formError} busy={f.status === 'pending'}>
      <Input label={L.name} autoComplete="name" value={f.values.name} error={f.errors.name} onChange={(e) => f.set('name', e.target.value)} />
      <Input label={L.email} type="email" autoComplete="email" dir="ltr" value={f.values.email} error={f.errors.email} onChange={(e) => f.set('email', e.target.value)} />
      <Textarea label={L.message} rows={4} maxLength={maxLength} showCount remainingLabel={L.left} value={f.values.message} error={f.errors.message} onChange={(e) => f.set('message', e.target.value)} />
      <div className="pl-formcard__trap" aria-hidden="true">
        <label>{L.trap}<input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <Button type="submit" block size="lg" loading={f.status === 'pending'}>{L.submit}</Button>
    </Shell>
  );
}

/* ---------- NewsletterForm ---------- */

const NEWS = {
  en: { ...COMMON.en, title: 'Stay in the loop', description: 'One short email a month.', submit: 'Subscribe', note: 'No spam. Unsubscribe any time.', done: 'You are subscribed. Check your inbox to confirm.' },
  ar: { ...COMMON.ar, title: 'ابقَ على اطلاع', description: 'رسالة قصيرة واحدة كل شهر.', submit: 'اشترك', note: 'بلا رسائل مزعجة. ألغِ الاشتراك متى شئت.', done: 'تم الاشتراك. تفقّد بريدك للتأكيد.' },
};
export type NewsletterFormLabels = typeof NEWS.en;
export interface NewsletterFormProps extends FormBlockProps {
  onSubmit?: (values: { email: string }) => FormResult<'email'> | Promise<FormResult<'email'>>;
  labels?: Partial<NewsletterFormLabels>;
}

export function NewsletterForm({ onSubmit, labels, ...shell }: NewsletterFormProps) {
  const L = pickText(shell.locale, NEWS, labels);
  const id = useId();
  const f = useBlock<'email', { email: string }>({ email: '' }, (v) => ({ email: emailError(v.email, L) }), onSubmit, L.failed);
  const done = f.status === 'done';
  return (
    <Shell {...shell} className={cx('pl-formcard--news', shell.className)} fallbackTitle={L.title} fallbackDescription={L.description} formRef={f.form} onSubmit={f.onSubmit} error={f.formError} busy={f.status === 'pending'}>
      {!done && (
        <div className="pl-news__row">
          <div className={cx('pl-field', f.errors.email && 'pl-field--error')}>
            <label htmlFor={id} className="pl-sr-only">{L.email}</label>
            <input id={id} className="pl-input" type="email" autoComplete="email" dir="ltr" placeholder="name@example.com" value={f.values.email} aria-invalid={f.errors.email ? true : undefined} aria-describedby={`${id}-msg`} onChange={(e) => f.set('email', e.target.value)} />
          </div>
          <Button type="submit" loading={f.status === 'pending'}>{L.submit}</Button>
        </div>
      )}
      <span role="status" className="pl-formcard__ok">{done && <><Glyph name="check" size={16} /> {L.done}</>}</span>
      {!done && <span id={`${id}-msg`} className={f.errors.email ? 'pl-error-text' : 'pl-hint'}>{f.errors.email ?? L.note}</span>}
    </Shell>
  );
}

/* ---------- OtpCard ---------- */

const OTP = {
  en: { title: 'Check your messages', description: 'We sent a {n}-digit code to {to}.', code: 'Verification code', digit: 'Digit {i} of {n}', wrong: 'That code is not right. Try again.', ok: 'Verified', checking: 'Checking…', resend: 'Send a new code', countdown: 'New code in {time}' },
  ar: { title: 'تفقّد رسائلك', description: 'أرسلنا رمزاً من {n} أرقام إلى {to}.', code: 'رمز التحقق', digit: 'الرقم {i} من {n}', wrong: 'الرمز غير صحيح. حاول مرة أخرى.', ok: 'تم التحقق', checking: 'جارٍ التحقق…', resend: 'أرسل رمزاً جديداً', countdown: 'رمز جديد خلال {time}' },
};
export type OtpCardLabels = typeof OTP.en;
export interface OtpCardProps extends FormBlockProps {
  /** Where the code went: an email or phone number, shown left to right. */
  destination: string;
  length?: number;
  variant?: 'boxed' | 'underline';
  /** Called when every digit is in. Resolve to false (or throw) for a wrong code. */
  onVerify?: (code: string) => boolean | Promise<boolean>;
  onResend?: () => void;
  /** Seconds before a new code can be requested. */
  resendAfter?: number;
  labels?: Partial<OtpCardLabels>;
}

/** The whole "enter the code we sent you" step around InputOtp. */
export function OtpCard({ destination, length = 6, variant = 'boxed', onVerify, onResend, resendAfter = 30, labels, ...shell }: OtpCardProps) {
  const L = pickText(shell.locale, OTP, labels);
  const [code, setCode] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'wrong' | 'ok'>('idle');
  const run = useRef(0);
  const verify = async (value: string) => {
    const mine = ++run.current;
    setState('checking');
    let ok = false;
    try {
      ok = (await onVerify?.(value)) ?? true;
    } catch {
      ok = false;
    }
    if (mine !== run.current) return;
    setState(ok ? 'ok' : 'wrong');
  };
  useEffect(() => () => void (run.current = -1), []);
  const [before, after] = fill(L.description, { n: formatNumber(length, shell.locale), to: '\u0000' }).split('\u0000');
  return (
    <Shell
      {...shell}
      className={cx('pl-formcard--otp', shell.className)}
      icon={variant === 'boxed' ? 'mail' : undefined}
      fallbackTitle={L.title}
      description={shell.description ?? <>{before}<bdi dir="ltr" className="pl-formcard__to">{destination}</bdi>{after}</>}
      onSubmit={(e) => e.preventDefault()}
      busy={state === 'checking'}
    >
      <InputOtp
        length={length}
        variant={variant}
        integerOnly
        label={L.code}
        cellLabel={(i, n) => fill(L.digit, { i: formatNumber(i, shell.locale), n: formatNumber(n, shell.locale) })}
        value={code}
        onChange={(v) => {
          setCode(v);
          if (state === 'wrong') setState('idle');
        }}
        onComplete={verify}
        error={state === 'wrong' ? L.wrong : undefined}
        success={state === 'ok' ? L.ok : undefined}
        disabled={state === 'ok'}
        resendAfter={state === 'ok' ? undefined : resendAfter}
        onResend={onResend && (() => { setCode(''); setState('idle'); onResend(); })}
        labels={{ resend: L.resend, resendIn: (s) => fill(L.countdown, { time: clockText(s, shell.locale) }) }}
      />
      <span role="status" className="pl-hint">{state === 'checking' ? L.checking : ''}</span>
    </Shell>
  );
}
