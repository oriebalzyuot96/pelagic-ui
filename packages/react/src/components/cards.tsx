// cards — notifications, social posts and profiles, receipts, notes, menus and small content cards.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { Button } from './actions';
import { calendarHeatmapData, Heatmap } from './charts';
import { Avatar } from './display';
import { Dropdown } from './fields';
import { cssVars, digitLocale, fill, formatDate, formatNumber, Glyph, isArabic, pickText, seeded, useListCopy, useValue, type GlyphName, type LocaleProps } from './kit';
import { Menu, Popover, type MenuHandle, type MenuItem } from './menus-overlays';

const langProps = (locale?: string) => (locale ? { lang: locale, dir: isArabic(locale) ? 'rtl' : 'ltr' } : {});
const compact = (n: number, locale?: string) => formatNumber(n, locale, { notation: 'compact', maximumFractionDigits: 1 });

/* ---------- NotificationBanner ---------- */

export type NotificationKind = 'message' | 'email' | 'calendar' | 'delivery' | 'deploy' | 'payment' | 'alert' | 'success';
const KINDS: Record<NotificationKind, GlyphName> = { message: 'comment', email: 'mail', calendar: 'calendar', delivery: 'package', deploy: 'rocket', payment: 'card', alert: 'alert', success: 'check' };
const NOTE = { en: { dismiss: 'Dismiss' }, ar: { dismiss: 'إغلاق' } };
export interface NotificationBannerProps extends LocaleProps {
  /** Sets the icon tile and its color. */
  kind?: NotificationKind;
  title: ReactNode;
  children?: ReactNode;
  /** App or source name, in small text above the title. */
  app?: string;
  /** "now", "2 min ago"… */
  time?: ReactNode;
  /** A person's name: shows their avatar with the kind as a small badge. */
  avatar?: string;
  avatarSrc?: string;
  /** Replaces the kind's icon. */
  icon?: ReactNode;
  actions?: Array<{ label: string; onClick: () => void; primary?: boolean }>;
  onDismiss?: () => void;
  /** Announce when it appears: 'polite' (default), 'assertive' for problems, 'off' when it is static content. */
  live?: 'polite' | 'assertive' | 'off';
  labels?: Partial<typeof NOTE.en>;
  className?: string;
}

/** One notification, eight kinds: message, email, calendar, delivery, deploy, payment, alert and success. */
export function NotificationBanner({ kind = 'message', title, children, app, time, avatar, avatarSrc, icon, actions = [], onDismiss, live = 'polite', locale, labels, className }: NotificationBannerProps) {
  const L = pickText(locale, NOTE, labels);
  const [leaving, setLeaving] = useState(false);
  const dismiss = () => {
    setLeaving(true);
    window.setTimeout(() => onDismiss?.(), 200);
  };
  const glyph = icon ?? <Glyph name={KINDS[kind]} size={avatar ? 12 : 20} />;
  return (
    <div role={live === 'off' ? 'group' : live === 'assertive' ? 'alert' : 'status'} className={cx('pl-note', `pl-note--${kind}`, className)} data-leaving={leaving || undefined} onKeyDown={(e) => e.key === 'Escape' && onDismiss && dismiss()} {...langProps(locale)}>
      {avatar ? <span className="pl-note__person"><Avatar name={avatar} src={avatarSrc} /><span className="pl-note__badge" aria-hidden="true">{glyph}</span></span> : <span className="pl-note__tile" aria-hidden="true">{glyph}</span>}
      <div className="pl-note__body">
        {(app || time) && <p className="pl-note__meta"><span>{app}</span>{time && <span>{time}</span>}</p>}
        <p className="pl-note__title">{title}</p>
        {children && <div className="pl-note__text">{children}</div>}
        {actions.length > 0 && <div className="pl-note__actions">{actions.map((a) => <Button key={a.label} size="sm" variant={a.primary ? 'primary' : 'secondary'} onClick={a.onClick}>{a.label}</Button>)}</div>}
      </div>
      {onDismiss && <button type="button" className="pl-note__close" aria-label={L.dismiss} onClick={dismiss}><Glyph name="x" size={16} /></button>}
    </div>
  );
}

/* ---------- ChatNotification ---------- */

export interface ChatNotificationProps extends LocaleProps { name: string; avatarSrc?: string; children: ReactNode; time?: ReactNode; typing?: boolean; typingLabel?: string; className?: string }
/** A speech bubble with the sender beside it, and an optional "typing" state. */
export function ChatNotification({ name, avatarSrc, children, time, typing = false, typingLabel, locale, className }: ChatNotificationProps) {
  return (
    <div role="status" className={cx('pl-chatnote', className)} {...langProps(locale)}>
      <Avatar name={name} src={avatarSrc} size="sm" />
      <div className="pl-chatnote__col">
        <p className="pl-chatnote__meta"><strong>{name}</strong>{time && <span>{time}</span>}</p>
        <div className="pl-chatnote__bubble">{typing ? <span className="pl-chatnote__dots"><i /><i /><i /><span className="pl-sr-only">{typingLabel ?? (isArabic(locale) ? 'يكتب الآن' : 'is typing')}</span></span> : children}</div>
      </div>
    </div>
  );
}

/* ---------- IncomingCall ---------- */

const CALL = { en: { incoming: 'Incoming call', accept: 'Accept', decline: 'Decline' }, ar: { incoming: 'مكالمة واردة', accept: 'قبول', decline: 'رفض' } };
export type IncomingCallLabels = typeof CALL.en;
export interface IncomingCallProps extends LocaleProps { name: string; avatarSrc?: string; /** Line under the name. Default "Incoming call". */ detail?: string; onAccept?: () => void; onDecline?: () => void; labels?: Partial<IncomingCallLabels>; className?: string }
/** Caller card with accept and decline. It announces itself but never takes focus. */
export function IncomingCall({ name, avatarSrc, detail, onAccept, onDecline, locale, labels, className }: IncomingCallProps) {
  const L = pickText(locale, CALL, labels);
  return (
    <div role="group" aria-label={`${L.incoming}: ${name}`} className={cx('pl-call', className)} {...langProps(locale)}>
      <span className="pl-call__avatar"><Avatar name={name} src={avatarSrc} size="lg" /></span>
      <div className="pl-call__text" role="alert"><strong>{name}</strong><span>{detail ?? L.incoming}</span></div>
      <div className="pl-call__actions">
        <button type="button" className="pl-call__btn pl-call__btn--no" onClick={onDecline}><Glyph name="phone" size={20} filled /><span>{L.decline}</span></button>
        <button type="button" className="pl-call__btn pl-call__btn--yes" onClick={onAccept}><Glyph name="phone" size={20} filled /><span>{L.accept}</span></button>
      </div>
    </div>
  );
}

/* ---------- NotificationCenter ---------- */

const CENTER = { en: { title: 'Notifications', unread: '{n} unread', none: 'No unread', readAll: 'Mark all as read', empty: 'You are all caught up', isUnread: 'Unread', close: 'Close' }, ar: { title: 'الإشعارات', unread: '{n} غير مقروءة', none: 'لا جديد', readAll: 'تحديد الكل كمقروء', empty: 'لا إشعارات جديدة', isUnread: 'غير مقروء', close: 'إغلاق' } };
export type NotificationCenterLabels = typeof CENTER.en;
export interface NotificationItem { id: string; title: string; text?: string; time?: string; kind?: NotificationKind; read?: boolean }
export interface NotificationCenterProps extends LocaleProps { items: NotificationItem[]; onChange?: (items: NotificationItem[]) => void; onOpenItem?: (item: NotificationItem) => void; labels?: Partial<NotificationCenterLabels>; className?: string }
/** Bell with an unread count; the panel lists notifications and marks them read. */
export function NotificationCenter({ items, onChange, onOpenItem, locale, labels, className }: NotificationCenterProps) {
  const L = pickText(locale, CENTER, labels);
  const [own, setOwn] = useListCopy(items);
  const unread = own.filter((i) => !i.read).length;
  const count = unread ? fill(L.unread, { n: formatNumber(unread, locale) }) : L.none;
  const update = (next: NotificationItem[]) => {
    setOwn(next);
    onChange?.(next);
  };
  return (
    <Popover
      aria-label={L.title}
      closeLabel={L.close}
      align="end"
      className={cx('pl-center', className)}
      trigger={
        <button type="button" className="pl-bell" aria-label={`${L.title}, ${count}`}>
          <Glyph name="bell" size={20} />
          {unread > 0 && <span className="pl-bell__count" aria-hidden="true">{unread > 99 ? '99+' : formatNumber(unread, locale)}</span>}
        </button>
      }
    >
      <div {...langProps(locale)}>
        <div className="pl-center__head">
          <strong>{L.title}</strong>
          <button type="button" className="pl-formcard__link" disabled={!unread} onClick={() => update(own.map((i) => ({ ...i, read: true })))}>{L.readAll}</button>
        </div>
        {own.length === 0 ? <p className="pl-center__empty">{L.empty}</p> : (
          <ul className="pl-center__list">
            {own.map((i) => (
              <li key={i.id}>
                <button type="button" className={cx('pl-center__item', `pl-note--${i.kind ?? 'message'}`)} data-unread={!i.read || undefined} onClick={() => { if (!i.read) update(own.map((x) => (x.id === i.id ? { ...x, read: true } : x))); onOpenItem?.(i); }}>
                  <span className="pl-note__tile" aria-hidden="true"><Glyph name={KINDS[i.kind ?? 'message']} size={18} /></span>
                  <span className="pl-center__text">
                    <span className="pl-center__title">{!i.read && <span className="pl-sr-only">{L.isUnread}: </span>}{i.title}</span>
                    {i.text && <span>{i.text}</span>}
                    {i.time && <span className="pl-center__time">{i.time}</span>}
                  </span>
                  <span className="pl-center__dot" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Popover>
  );
}

/* ---------- SocialPost ---------- */

const POST = {
  en: { like: 'Like', comment: 'Comment', share: 'Share', repost: 'Repost', send: 'Send', save: 'Save', likes: '{n} likes', comments: '{n} comments', shares: '{n} shares', verified: 'Verified', more: 'More options' },
  ar: { like: 'إعجاب', comment: 'تعليق', share: 'مشاركة', repost: 'إعادة نشر', send: 'إرسال', save: 'حفظ', likes: '{n} إعجاب', comments: '{n} تعليق', shares: '{n} مشاركة', verified: 'موثّق', more: 'خيارات أخرى' },
};
export type SocialPostLabels = typeof POST.en;
/** feed: Facebook-like. photo: Instagram-like. professional: LinkedIn-like. thread: Threads-like. short: X-like. */
export type SocialLayout = 'feed' | 'photo' | 'professional' | 'thread' | 'short';
export type SocialAction = 'like' | 'comment' | 'share' | 'repost' | 'send' | 'save';
export interface SocialAuthor { name: string; handle?: string; headline?: string; avatarSrc?: string; verified?: boolean }
export interface SocialPostProps extends LocaleProps {
  layout?: SocialLayout;
  author: SocialAuthor;
  /** #tags, @mentions and links in a string are colored. */
  text?: string;
  time?: string;
  image?: { src: string; alt: string };
  /** Link preview under the text. */
  link?: { href: string; title: string; site: string; image?: string };
  likes?: number;
  comments?: number;
  shares?: number;
  liked?: boolean;
  onAction?: (action: SocialAction, active: boolean) => void;
  labels?: Partial<SocialPostLabels>;
  className?: string;
}
const ACTIONS: Record<SocialLayout, SocialAction[]> = { feed: ['like', 'comment', 'share'], photo: ['like', 'comment', 'send', 'save'], professional: ['like', 'comment', 'repost', 'send'], thread: ['like', 'comment', 'repost', 'send'], short: ['comment', 'repost', 'like', 'save', 'share'] };
const ACTION_ICON: Record<SocialAction, GlyphName> = { like: 'heart', comment: 'comment', share: 'share', repost: 'repost', send: 'send', save: 'bookmark' };
const TOGGLES: SocialAction[] = ['like', 'save', 'repost'];

function RichText({ children }: { children: string }) {
  return <>{children.split(/((?:^|(?<=\s))[#@][\p{L}\p{N}_]+|https?:\/\/\S+)/gu).map((part, i) => (/^(#|@|https?:)/.test(part) ? <span key={i} className="pl-post__tag" dir="auto">{part}</span> : part))}</>;
}

/** A social post in five familiar layouts, without any network's logo. For embeds, previews and mock-ups. */
export function SocialPost({ layout = 'feed', author, text, time, image, link, likes = 0, comments = 0, shares = 0, liked = false, onAction, locale, labels, className }: SocialPostProps) {
  const L = pickText(locale, POST, labels);
  const [on, setOn] = useState<Partial<Record<SocialAction, boolean>>>({ like: liked });
  const n = { like: likes + (Number(!!on.like) - Number(liked)), comment: comments, share: shares + (layout === 'feed' ? 0 : Number(!!on.repost)) };
  const press = (a: SocialAction) => {
    const next = TOGGLES.includes(a) ? !on[a] : true;
    if (TOGGLES.includes(a)) setOn((s) => ({ ...s, [a]: next }));
    onAction?.(a, next);
  };
  const inline = layout === 'short' || layout === 'thread';
  const named = layout === 'feed' || layout === 'professional';
  const countOf = (a: SocialAction) => (a === 'like' ? n.like : a === 'comment' ? n.comment : a === 'repost' ? n.share : null);
  const words = text && <p className="pl-post__text" dir="auto">{layout === 'photo' && <strong><bdi>{author.handle ?? author.name}</bdi> </strong>}<RichText>{text}</RichText></p>;
  const media = image && <img className="pl-post__image" src={image.src} alt={image.alt} loading="lazy" />;
  const actions = (
    <div className="pl-post__actions">
      {ACTIONS[layout].map((a) => {
        const c = countOf(a);
        const label = c !== null && !named ? `${L[a]}, ${formatNumber(c, locale)}` : L[a];
        return (
          <button key={a} type="button" className="pl-post__action" data-action={a} aria-pressed={TOGGLES.includes(a) ? !!on[a] : undefined} aria-label={named ? undefined : label} onClick={() => press(a)}>
            <Glyph name={ACTION_ICON[a]} size={20} filled={!!on[a] && a !== 'repost'} />
            {named ? <span>{L[a]}</span> : inline && c !== null && c > 0 && <span aria-hidden="true">{compact(c, locale)}</span>}
          </button>
        );
      })}
    </div>
  );
  return (
    <article className={cx('pl-post', `pl-post--${layout}`, className)} aria-label={author.name} {...langProps(locale)}>
      <div className="pl-post__rail"><Avatar name={author.name} src={author.avatarSrc} />{layout === 'thread' && <span className="pl-post__thread" aria-hidden="true" />}</div>
      <header className="pl-post__head">
        <span className="pl-post__name">
          <strong>{layout === 'photo' || layout === 'thread' ? author.handle ?? author.name : author.name}</strong>
          {author.verified && <span className="pl-post__verified" role="img" aria-label={L.verified}><Glyph name="check" size={10} /></span>}
        </span>
        <span className="pl-post__sub">
          {layout === 'professional' && author.headline && <span className="pl-post__headline">{author.headline}</span>}
          {layout === 'short' && author.handle && <bdi dir="ltr">{author.handle}</bdi>}
          {time && <span>{time}</span>}
        </span>
      </header>
      <div className="pl-post__body">
        {layout === 'photo' ? <>{media}{actions}<p className="pl-post__likes">{fill(L.likes, { n: formatNumber(n.like, locale) })}</p>{words}</> : (
          <>
            {words}
            {media}
            {link && <a className="pl-post__link" href={link.href}>{link.image && <img src={link.image} alt="" loading="lazy" />}<span><strong>{link.title}</strong><span>{link.site}</span></span></a>}
            {named && (
              <p className="pl-post__counts">
                <span className="pl-post__react"><span aria-hidden="true"><Glyph name="heart" size={11} filled /></span>{fill(L.likes, { n: formatNumber(n.like, locale) })}</span>
                <span>{fill(L.comments, { n: formatNumber(n.comment, locale) })}</span>
                <span>{fill(L.shares, { n: formatNumber(n.share, locale) })}</span>
              </p>
            )}
            {actions}
          </>
        )}
      </div>
    </article>
  );
}

/* ---------- ProfileCard ---------- */

const PROFILE = { en: { follow: 'Follow', following: 'Following', message: 'Message', connect: 'Connect', pending: 'Request sent', verified: 'Verified' }, ar: { follow: 'متابعة', following: 'تتابعه', message: 'رسالة', connect: 'تواصل', pending: 'أُرسل الطلب', verified: 'موثّق' } };
export type ProfileCardLabels = typeof PROFILE.en;
export interface ProfileCardProps extends LocaleProps {
  /** professional: headline and "Connect" (LinkedIn-like). social: handle and "Follow" (X-like). */
  layout?: 'professional' | 'social';
  name: string;
  handle?: string;
  headline?: string;
  bio?: string;
  avatarSrc?: string;
  /** Cover image. Default: a themed pattern. */
  coverSrc?: string;
  location?: string;
  website?: { href: string; label: string };
  stats?: Array<{ label: string; value: number }>;
  verified?: boolean;
  following?: boolean;
  onFollowChange?: (following: boolean) => void;
  onMessage?: () => void;
  labels?: Partial<ProfileCardLabels>;
  className?: string;
}
export function ProfileCard({ layout = 'professional', name, handle, headline, bio, avatarSrc, coverSrc, location, website, stats = [], verified, following, onFollowChange, onMessage, locale, labels, className }: ProfileCardProps) {
  const L = pickText(locale, PROFILE, labels);
  const [on, setOn] = useValue(following, false, onFollowChange);
  const pro = layout === 'professional';
  return (
    <article className={cx('pl-profile', `pl-profile--${layout}`, className)} aria-label={name} {...langProps(locale)}>
      <div className="pl-profile__cover" aria-hidden="true">
        {coverSrc ? <img src={coverSrc} alt="" loading="lazy" /> : <svg viewBox="0 0 400 110" preserveAspectRatio="none"><path d="M0 66c60-30 110 18 180-4s120-44 220-10v58H0z" /><path d="M0 86c80-22 130 10 210-4s120-22 190-4v32H0z" /></svg>}
      </div>
      <div className="pl-profile__top">
        <span className="pl-profile__avatar"><Avatar name={name} src={avatarSrc} size="lg" /></span>
        <div className="pl-profile__actions">
          {onMessage && <Button size="sm" variant="secondary" onClick={onMessage}>{L.message}</Button>}
          <Button size="sm" variant={on ? 'secondary' : 'primary'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? (pro ? L.pending : L.following) : pro ? L.connect : L.follow}</Button>
        </div>
      </div>
      <p className="pl-profile__name"><strong>{name}</strong>{verified && <span className="pl-post__verified" role="img" aria-label={L.verified}><Glyph name="check" size={10} /></span>}</p>
      {handle && <p className="pl-profile__handle"><bdi dir="ltr">{handle}</bdi></p>}
      {headline && <p className="pl-profile__headline">{headline}</p>}
      {bio && <p className="pl-profile__bio">{bio}</p>}
      {(location || website) && <p className="pl-profile__meta">{location && <span><Glyph name="pin" size={15} />{location}</span>}{website && <a href={website.href}><Glyph name="link" size={15} /><bdi dir="ltr">{website.label}</bdi></a>}</p>}
      {stats.length > 0 && <dl className="pl-profile__stats">{stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd title={formatNumber(s.value, locale)}>{compact(s.value, locale)}</dd></div>)}</dl>}
    </article>
  );
}

/* ---------- RepoCard ---------- */

const REPO = { en: { star: 'Star', starred: 'Starred', stars: 'Stars', forks: 'Forks', license: 'License', public: 'Public' }, ar: { star: 'تمييز', starred: 'مميّز', stars: 'النجوم', forks: 'التفرعات', license: 'الترخيص', public: 'عام' } };
export type RepoCardLabels = typeof REPO.en;
export interface RepoCardProps extends LocaleProps { owner: string; name: string; description?: string; href?: string; language?: string; /** Dot color. */ languageColor?: string; stars?: number; forks?: number; license?: string; starred?: boolean; onStarChange?: (starred: boolean) => void; labels?: Partial<RepoCardLabels>; className?: string }
/** Code repository card. Pass the numbers in: it makes no network requests. */
export function RepoCard({ owner, name, description, href, language, languageColor = 'var(--pl-primary)', stars = 0, forks = 0, license, starred, onStarChange, locale, labels, className }: RepoCardProps) {
  const L = pickText(locale, REPO, labels);
  const [on, setOn] = useValue(starred, false, onStarChange);
  const title = <><span>{owner} / </span><strong>{name}</strong></>;
  return (
    <article className={cx('pl-tile pl-repo', className)} aria-label={`${owner}/${name}`} {...langProps(locale)}>
      <div className="pl-repo__head">
        <Glyph name="file" size={18} />
        <p className="pl-repo__name" dir="ltr">{href ? <a href={href}>{title}</a> : title}</p>
        <span className="pl-tag">{L.public}</span>
        <button type="button" className="pl-repo__star" aria-pressed={on} onClick={() => setOn(!on)}><Glyph name="star" size={16} filled={on} />{on ? L.starred : L.star}</button>
      </div>
      {description && <p className="pl-repo__desc">{description}</p>}
      <ul className="pl-repo__meta">
        {language && <li><i aria-hidden="true" style={{ background: languageColor }} />{language}</li>}
        <li><Glyph name="star" size={15} /><span className="pl-sr-only">{L.stars}: </span>{compact(stars + (starred === undefined && on ? 1 : 0), locale)}</li>
        <li><Glyph name="fork" size={15} /><span className="pl-sr-only">{L.forks}: </span>{compact(forks, locale)}</li>
        {license && <li><span className="pl-sr-only">{L.license}: </span>{license}</li>}
      </ul>
    </article>
  );
}

/* ---------- ContributionGraph ---------- */

const CONTRIB = { en: { title: '{n} contributions in {y}', year: 'Year', less: 'Less', more: 'More', chart: 'chart', legend: 'Scale', noData: 'No data', busiest: 'Busiest day: {day}, {n}.', instructions: 'Use the arrow keys to move between days, Home and End to jump to the first or last one, Escape to hide the tooltip.' }, ar: { title: '{n} مساهمة في {y}', year: 'السنة', less: 'أقل', more: 'أكثر', chart: 'مخطط', legend: 'المقياس', noData: 'لا توجد بيانات', busiest: 'أكثر الأيام نشاطاً: {day}، {n}.', instructions: 'تنقّل بين الأيام بمفاتيح الأسهم، واضغط Home وEnd للانتقال إلى أول يوم أو آخره، وEscape لإخفاء التلميح.' } };
export type ContributionGraphLabels = typeof CONTRIB.en;
export interface ContributionGraphProps extends LocaleProps { /** Any number of days, any years. */ data: Array<{ date: Date; count: number }>; year?: number; onYearChange?: (year: number) => void; labels?: Partial<ContributionGraphLabels>; className?: string }
/** A year of activity as a keyboard-friendly heat map, with a year picker and the total. */
export function ContributionGraph({ data, year, onYearChange, locale, labels, className }: ContributionGraphProps) {
  const L = pickText(locale, CONTRIB, labels);
  const years = useMemo(() => [...new Set(data.map((d) => d.date.getFullYear()))].sort((a, b) => b - a), [data]);
  const [shown, setShown] = useValue(year, years[0] ?? 2026, onYearChange);
  const rows = useMemo(() => data.filter((d) => d.date.getFullYear() === shown), [data, shown]);
  const cal = useMemo(() => calendarHeatmapData(rows.map((d) => ({ date: d.date, value: d.count })), { locale: digitLocale(locale) }), [rows, locale]);
  const y = formatNumber(shown, locale, { useGrouping: false });
  const title = fill(L.title, { n: formatNumber(rows.reduce((s, d) => s + d.count, 0), locale), y });
  const top = rows.reduce<(typeof rows)[number] | null>((a, d) => (!a || d.count > a.count ? d : a), null);
  const summary = top ? fill(L.busiest, { day: formatDate(top.date, locale, { dateStyle: 'long' }), n: formatNumber(top.count, locale) }) : L.noData;
  return (
    <section className={cx('pl-tile pl-contrib', className)} aria-label={title} {...langProps(locale)}>
      <div className="pl-contrib__head">
        {years.length > 1 && <Dropdown aria-label={L.year} locale={locale} value={String(shown)} onChange={(v) => v && setShown(Number(v))} options={years.map((v) => ({ value: String(v), label: formatNumber(v, locale, { useGrouping: false }) }))} />}
      </div>
      <Heatmap data={cal.data} x="week" y="weekday" value="value" cellLabel="label" xCategories={cal.xCategories} yCategories={cal.yCategories} title={title} summary={summary} labels={{ chart: L.chart, legend: L.legend, noData: L.noData, instructions: L.instructions }} showSummary={false} table="none" locale={digitLocale(locale)} dir={isArabic(locale) ? 'rtl' : undefined} height={190} lessLabel={L.less} moreLabel={L.more} />
    </section>
  );
}

/* ---------- ReceiptCard ---------- */

const RECEIPT = { en: { receipt: 'Receipt', item: 'Item', qty: 'Qty', price: 'Price', subtotal: 'Subtotal', tax: 'Tax ({p})', total: 'Total', thanks: 'Thank you' }, ar: { receipt: 'إيصال', item: 'الصنف', qty: 'الكمية', price: 'السعر', subtotal: 'المجموع', tax: 'الضريبة ({p})', total: 'الإجمالي', thanks: 'شكراً لك' } };
export type ReceiptCardLabels = typeof RECEIPT.en;
export interface ReceiptItem { name: string; price: number; quantity?: number }
export interface ReceiptCardProps extends LocaleProps { merchant: string; address?: string; items: ReceiptItem[]; /** ISO 4217. */ currency?: string; /** 0.16 = 16 %. */ taxRate?: number; date?: Date; reference?: string; /** Replaces the decorative bars, e.g. with a real QR code. */ code?: ReactNode; labels?: Partial<ReceiptCardLabels>; className?: string }
/** A till receipt that does its own sums. The bars at the bottom are decoration; pass `code` for a scannable one. */
export function ReceiptCard({ merchant, address, items, currency = 'JOD', taxRate = 0, date, reference, code, locale, labels, className }: ReceiptCardProps) {
  const L = pickText(locale, RECEIPT, labels);
  const money = (v: number) => formatNumber(v, locale, { style: 'currency', currency });
  const subtotal = items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);
  const tax = subtotal * taxRate;
  const seed = [...(reference ?? merchant)].reduce((s, c) => s + c.charCodeAt(0), 0);
  return (
    <section className={cx('pl-receipt', className)} aria-label={`${L.receipt}, ${merchant}`} {...langProps(locale)}>
      <div className="pl-receipt__paper">
        <p className="pl-receipt__merchant">{merchant}</p>
        {address && <p className="pl-receipt__small">{address}</p>}
        {(date || reference) && <p className="pl-receipt__small pl-receipt__line">{date && <time dateTime={date.toISOString()}>{formatDate(date, locale, { dateStyle: 'medium', timeStyle: 'short' })}</time>}{reference && <bdi dir="ltr">#{reference}</bdi>}</p>}
        <table>
          <thead className="pl-sr-only"><tr><th scope="col">{L.item}</th><th scope="col">{L.qty}</th><th scope="col">{L.price}</th></tr></thead>
          <tbody>{items.map((i) => <tr key={i.name}><th scope="row">{i.name}</th><td>{(i.quantity ?? 1) > 1 ? `×${formatNumber(i.quantity!, locale)}` : <span className="pl-sr-only">{formatNumber(1, locale)}</span>}</td><td>{money(i.price * (i.quantity ?? 1))}</td></tr>)}</tbody>
          <tfoot>
            {taxRate > 0 && <><tr><th scope="row" colSpan={2}>{L.subtotal}</th><td>{money(subtotal)}</td></tr><tr><th scope="row" colSpan={2}>{fill(L.tax, { p: formatNumber(taxRate, locale, { style: 'percent', maximumFractionDigits: 1 }) })}</th><td>{money(tax)}</td></tr></>}
            <tr className="pl-receipt__total"><th scope="row" colSpan={2}>{L.total}</th><td>{money(subtotal + tax)}</td></tr>
          </tfoot>
        </table>
        <div className="pl-receipt__code">{code ?? <span className="pl-receipt__bars" aria-hidden="true">{Array.from({ length: 42 }, (_, i) => <i key={i} style={{ width: `${1 + Math.floor(seeded(seed + i) * 3)}px` }} />)}</span>}</div>
        <p className="pl-receipt__small">{L.thanks}</p>
      </div>
    </section>
  );
}

/* ---------- JournalCard ---------- */

const JOURNAL = { en: { title: 'Journal', placeholder: 'What stayed with you today?', words: '{n} words', saving: 'Saving…', saved: 'Saved', failed: 'Not saved. Keep this page open.' }, ar: { title: 'اليوميات', placeholder: 'ما الذي بقي معك اليوم؟', words: 'عدد الكلمات: {n}', saving: 'جارٍ الحفظ…', saved: 'تم الحفظ', failed: 'لم يُحفظ. أبقِ الصفحة مفتوحة.' } };
export type JournalCardLabels = typeof JOURNAL.en;
export interface JournalCardProps extends LocaleProps { title?: string; date?: Date; value?: string; defaultValue?: string; onChange?: (text: string) => void; /** Called after a pause in typing. Reject to show "Not saved". */ onSave?: (text: string) => void | Promise<unknown>; saveDelay?: number; labels?: Partial<JournalCardLabels>; className?: string }
/** A quiet writing card: dated header, word count and autosave. */
export function JournalCard({ title, date, value, defaultValue = '', onChange, onSave, saveDelay = 800, locale, labels, className }: JournalCardProps) {
  const L = pickText(locale, JOURNAL, labels);
  const id = useId();
  const [text, setText] = useValue(value, defaultValue, onChange);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const timer = useRef(0);
  const turn = useRef(0);
  const save = useRef(onSave);
  save.current = onSave;
  useEffect(() => () => { window.clearTimeout(timer.current); turn.current = -1; }, []);
  const type = (next: string) => {
    setText(next);
    if (!save.current) return;
    window.clearTimeout(timer.current);
    const mine = ++turn.current;
    setStatus('saving');
    timer.current = window.setTimeout(async () => {
      let result: 'saved' | 'failed' = 'saved';
      try {
        await save.current?.(next);
      } catch {
        result = 'failed';
      }
      if (mine === turn.current) setStatus(result);
    }, saveDelay);
  };
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <section className={cx('pl-tile pl-journal', className)} aria-labelledby={`${id}-t`} {...langProps(locale)}>
      {date && <time className="pl-journal__date" dateTime={date.toISOString()}>{formatDate(date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</time>}
      <p id={`${id}-t`} className="pl-journal__title">{title ?? L.title}</p>
      <textarea className="pl-journal__text" dir="auto" aria-labelledby={`${id}-t`} aria-describedby={`${id}-w`} placeholder={L.placeholder} rows={6} value={text} onChange={(e) => type(e.target.value)} />
      <div className="pl-journal__foot"><span id={`${id}-w`}>{fill(L.words, { n: formatNumber(words, locale) })}</span><span role="status" data-status={status}>{status === 'idle' ? '' : L[status]}</span></div>
    </section>
  );
}

/* ---------- NotepadCard ---------- */

export interface NotepadTask { id: string; label: string; done?: boolean }
export interface NotepadCardProps extends LocaleProps { title: string; quote?: string; author?: string; tasks?: NotepadTask[]; onTasksChange?: (tasks: NotepadTask[]) => void; tone?: 'accent' | 'warm' | 'plain'; className?: string }
/** A ribboned note with a quote and a checklist. */
export function NotepadCard({ title, quote, author, tasks = [], onTasksChange, tone = 'warm', locale, className }: NotepadCardProps) {
  const id = useId();
  const [own, setOwn] = useListCopy(tasks);
  return (
    <section className={cx('pl-notepad', `pl-notepad--${tone}`, className)} aria-labelledby={id} {...langProps(locale)}>
      <span className="pl-notepad__ribbon" aria-hidden="true" />
      <p id={id} className="pl-notepad__title">{title}</p>
      {quote && <figure className="pl-notepad__quote"><blockquote>{quote}</blockquote>{author && <figcaption>{author}</figcaption>}</figure>}
      {own.length > 0 && (
        <ul className="pl-notepad__tasks">
          {own.map((t) => (
            <li key={t.id}><label className="pl-check" data-done={t.done || undefined}><input type="checkbox" checked={!!t.done} onChange={() => { const next = own.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)); setOwn(next); onTasksChange?.(next); }} /><span>{t.label}</span></label></li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- ResourceLinks ---------- */

export interface ResourceLink { name: string; href: string; description?: string; /** Default: first letter on a tinted tile. */ icon?: ReactNode; /** Default: from the address. */ domain?: string }
export interface ResourceLinksProps extends LocaleProps { title: string; items: ResourceLink[]; /** Open in a new tab; the link text says so. */ newTab?: boolean; newTabLabel?: string; className?: string }
const hostOf = (href: string) => /^https?:\/\/(?:www\.)?([^/?#]+)/.exec(href)?.[1];
/** A tidy list of links with a logo, a line of text and the domain. */
export function ResourceLinks({ title, items, newTab = false, newTabLabel, locale, className }: ResourceLinksProps) {
  const id = useId();
  return (
    <section className={cx('pl-tile pl-links', className)} aria-labelledby={id} {...langProps(locale)}>
      <p id={id} className="pl-links__title">{title}</p>
      <ul>
        {items.map((i) => (
          <li key={i.href}>
            <a href={i.href} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>
              <span className="pl-links__icon" aria-hidden="true">{i.icon ?? [...i.name][0]}</span>
              <span className="pl-links__text"><strong>{i.name}</strong>{i.description && <span>{i.description}</span>}</span>
              <span className="pl-links__domain" dir="ltr">{i.domain ?? hostOf(i.href)}</span>
              {newTab && <><Glyph name="external" size={15} /><span className="pl-sr-only">{newTabLabel ?? (isArabic(locale) ? '(يفتح في تبويب جديد)' : '(opens in a new tab)')}</span></>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- UserMenu ---------- */

const USER = { en: { menu: 'Account menu' }, ar: { menu: 'قائمة الحساب' } };
export interface UserMenuProps extends LocaleProps { name: string; email?: string; avatarSrc?: string; /** Menu items: { label, icon, shortcut, command, danger, separator }. */ model: MenuItem[]; /** Only the avatar in the trigger. */ compact?: boolean; labels?: Partial<typeof USER.en>; className?: string }
/** Account pill that opens a menu. Arrow keys, type-ahead and Escape come from Menu. */
export function UserMenu({ name, email, avatarSrc, model, compact: small = false, locale, labels, className }: UserMenuProps) {
  const L = pickText(locale, USER, labels);
  const menu = useRef<MenuHandle>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className={cx('pl-usermenu', className)} {...langProps(locale)}>
      <button type="button" className={cx('pl-usermenu__pill', small && 'pl-usermenu__pill--small')} aria-haspopup="menu" aria-expanded={open} aria-label={`${L.menu}, ${name}`} onClick={(e) => menu.current?.toggle(e)}>
        <Avatar name={name} src={avatarSrc} size="sm" />
        {!small && <span className="pl-usermenu__text"><strong>{name}</strong>{email && <bdi dir="ltr">{email}</bdi>}</span>}
        <Glyph name="down" size={16} className="pl-usermenu__chevron" />
      </button>
      <Menu ref={menu} popup align="end" aria-label={L.menu} model={model} onOpenChange={setOpen} />
    </div>
  );
}

/* ---------- CommandBar ---------- */

const COMMAND = { en: { label: 'Search or run a command', empty: 'No matches for “{q}”', results: '{n} results', suggestions: 'Suggestions' }, ar: { label: 'ابحث أو نفّذ أمراً', empty: 'لا نتائج لـ «{q}»', results: 'النتائج: {n}', suggestions: 'اقتراحات' } };
export type CommandBarLabels = typeof COMMAND.en;
export interface CommandItem { id: string; label: string; description?: string; icon?: ReactNode; group?: string; keywords?: string; shortcut?: string; onSelect?: () => void }
export interface CommandBarProps extends LocaleProps { items: CommandItem[]; onSelect?: (item: CommandItem) => void; /** Rows shown before typing. 0 hides the list until there is a query. */ suggestions?: number; maxResults?: number; autoFocus?: boolean; labels?: Partial<CommandBarLabels>; className?: string }
/** Floating search bar for commands and pages: type, arrow, Enter. Put it in a Dialog for a ⌘K palette. */
export function CommandBar({ items, onSelect, suggestions = 4, maxResults = 8, autoFocus, locale, labels, className }: CommandBarProps) {
  const L = pickText(locale, COMMAND, labels);
  const id = useId();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const query = q.trim().toLocaleLowerCase();
  const found = useMemo(() => {
    if (!query) return items.slice(0, suggestions);
    const score = (i: CommandItem) => (i.label.toLocaleLowerCase().startsWith(query) ? 0 : i.label.toLocaleLowerCase().includes(query) ? 1 : `${i.description ?? ''} ${i.keywords ?? ''} ${i.group ?? ''}`.toLocaleLowerCase().includes(query) ? 2 : 9);
    return items.map((i) => [score(i), i] as const).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0]).slice(0, maxResults).map(([, i]) => i);
  }, [items, query, suggestions, maxResults]);
  const run = (i?: CommandItem) => {
    if (!i) return;
    i.onSelect?.();
    onSelect?.(i);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (found.length) setAt((n) => (n + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(found[at]);
    } else if (e.key === 'Escape' && q) {
      e.preventDefault();
      e.stopPropagation();
      setQ('');
      setAt(0);
    }
  };
  return (
    <div className={cx('pl-command', className)} role="search" {...langProps(locale)}>
      <div className="pl-command__field">
        <Glyph name="search" size={20} />
        <input type="text" role="combobox" aria-label={L.label} aria-expanded={found.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={found[at] ? `${id}-${at}` : undefined} autoComplete="off" spellCheck={false} autoFocus={autoFocus} placeholder={L.label} value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={onKeyDown} />
      </div>
      <div id={`${id}-list`} role="listbox" aria-label={query ? fill(L.results, { n: found.length }) : L.suggestions} className="pl-command__list">
        {found.map((i, n) => (
          <div key={i.id} id={`${id}-${n}`} role="option" aria-selected={n === at} className="pl-command__item" onMouseMove={() => n !== at && setAt(n)} onMouseDown={(e) => e.preventDefault()} onClick={() => run(i)}>
            <span className="pl-command__icon" aria-hidden="true">{i.icon ?? <Glyph name="arrow" size={16} />}</span>
            <span className="pl-command__text"><span>{i.label}</span>{i.description && <span>{i.description}</span>}</span>
            {i.group && <span className="pl-command__group">{i.group}</span>}
            {i.shortcut && <kbd>{i.shortcut}</kbd>}
          </div>
        ))}
      </div>
      <p className={query && !found.length ? 'pl-command__empty' : 'pl-sr-only'} role="status">{query ? (found.length ? fill(L.results, { n: formatNumber(found.length, locale) }) : fill(L.empty, { q: q.trim() })) : ''}</p>
    </div>
  );
}

/* ---------- AvatarStack ---------- */

export interface AvatarStackProps extends LocaleProps { people: Array<{ name: string; src?: string }>; /** Faces before "+N". */ max?: number; /** Real total when `people` is only a sample. */ total?: number; title?: ReactNode; description?: ReactNode; size?: 'sm' | 'md' | 'lg'; className?: string }
/** Overlapping faces with a "+N" and two lines of text. */
export function AvatarStack({ people, max = 4, total, title, description, size = 'md', locale, className }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const more = Math.max(0, (total ?? people.length) - shown.length);
  return (
    <div className={cx('pl-stack-avatars', `pl-stack-avatars--${size}`, className)} {...langProps(locale)}>
      <ul>
        {shown.map((p, i) => <li key={p.name} style={cssVars({ '--pl-i': i })}><Avatar name={p.name} src={p.src} size={size} /></li>)}
        {more > 0 && <li className="pl-stack-avatars__more" style={cssVars({ '--pl-i': shown.length })}>+{compact(more, locale)}</li>}
      </ul>
      {(title || description) && <p>{title && <strong>{title}</strong>}{description && <span>{description}</span>}</p>}
    </div>
  );
}

/* ---------- TextLoader ---------- */

export interface TextLoaderProps extends LocaleProps { /** Lines to rotate through, or one line. */ text?: string | string[]; /** Milliseconds per line. */ interval?: number; variant?: 'orb' | 'dots' | 'plain'; size?: 'sm' | 'md' | 'lg'; className?: string }
/** Shimmering status text for slow work, with a small orb. */
export function TextLoader({ text, interval = 2600, variant = 'orb', size = 'md', locale, className }: TextLoaderProps) {
  const lines = Array.isArray(text) ? text : [text ?? (isArabic(locale) ? 'جارٍ التفكير…' : 'Thinking…')];
  const [i, setI] = useState(0);
  const count = lines.length;
  useEffect(() => {
    if (count < 2) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % count), interval);
    return () => window.clearInterval(t);
  }, [count, interval]);
  const line = lines[i % count];
  return (
    <span role="status" className={cx('pl-textloader', `pl-textloader--${size}`, className)} {...langProps(locale)}>
      {variant === 'orb' && <span className="pl-textloader__orb" aria-hidden="true" />}
      <span key={line} className="pl-textloader__text">{line}</span>
      {variant === 'dots' && <span className="pl-chatnote__dots" aria-hidden="true"><i /><i /><i /></span>}
    </span>
  );
}

