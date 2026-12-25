import { useMemo, useState } from 'react';
import {
  AvatarStack, Button, ChatNotification, CommandBar, ContributionGraph, IncomingCall, JournalCard, NotepadCard, NotificationBanner, NotificationCenter, ProfileCard, ReceiptCard,
  RepoCard, ResourceLinks, SocialPost, TextLoader, toast, UserMenu, type NotificationKind,
} from '@pelagic-ui/react';
import { HelpIcon, LogOutIcon, MapIcon, MoonIcon, PlusIcon, SettingsIcon, UserIcon } from '@pelagic-ui/icons/react';
import { createDemoIsland, scene, useT } from './shared';

function Banner() {
  const { t, locale } = useT();
  const all: Array<{ kind: NotificationKind; title: string; body: string; app: string; avatar?: string }> = [
    { kind: 'message', title: t('Omar sent a photo', 'أرسل عمر صورة'), body: t('“Look at this water!”', '«شوف هالمي!»'), app: t('Messages', 'الرسائل') },
    { kind: 'email', title: t('Your booking is ready', 'حجزك جاهز'), body: t('Two seats, Friday 9:00', 'مقعدان، الجمعة ٩:٠٠'), app: t('Mail', 'البريد'), avatar: t('Layla Haddad', 'ليلى حداد') },
    { kind: 'calendar', title: t('Reef dive in 15 minutes', 'الغوص بعد ١٥ دقيقة'), body: t('Pier 4', 'الرصيف ٤'), app: t('Calendar', 'التقويم') },
    { kind: 'delivery', title: t('Out for delivery', 'الشحنة في الطريق'), body: t('Arriving before 6 pm', 'تصل قبل السادسة مساءً'), app: t('Parcels', 'الشحنات') },
    { kind: 'deploy', title: t('Production is live', 'نُشرت النسخة'), body: t('Build finished in 48 s', 'انتهى البناء في ٤٨ ثانية'), app: t('Deploys', 'النشر') },
    { kind: 'payment', title: t('Payment received', 'وصلت الدفعة'), body: t('35.00 JD from Sara', '٣٥٫٠٠ د.أ من سارة'), app: t('Wallet', 'المحفظة') },
    { kind: 'alert', title: t('Storage almost full', 'المساحة شبه ممتلئة'), body: t('2 GB left on this device', 'بقي ٢ غيغابايت على الجهاز'), app: t('System', 'النظام') },
    { kind: 'success', title: t('Backup complete', 'اكتمل النسخ الاحتياطي'), body: t('All 214 files are safe', 'كل الملفات الـ٢١٤ محفوظة'), app: t('System', 'النظام') },
  ];
  const [gone, setGone] = useState<string[]>([]);
  return (
    <>
      {all.filter((n) => !gone.includes(n.kind)).map((n) => (
        <NotificationBanner key={n.kind} locale={locale} live="off" kind={n.kind} app={n.app} time={t('now', 'الآن')} title={n.title} avatar={n.avatar} onDismiss={() => setGone((g) => [...g, n.kind])}
          actions={n.kind === 'calendar' ? [{ label: t('Join', 'انضم'), primary: true, onClick: () => toast(t('Joined', 'انضممت')) }, { label: t('Later', 'لاحقاً'), onClick: () => setGone((g) => [...g, n.kind]) }] : undefined}>
          {n.body}
        </NotificationBanner>
      ))}
      {gone.length > 0 && <Button size="sm" onClick={() => setGone([])}>{t('Bring them back', 'أعدها')}</Button>}
    </>
  );
}
function Chat() {
  const { t, locale } = useT();
  return (
    <div className="demo-col">
      <ChatNotification locale={locale} name={t('Omar Nasser', 'عمر ناصر')} time={t('2 min', 'دقيقتان')}>{t('We saved you a seat by the window.', 'حجزنا لك مقعداً عند الشباك.')}</ChatNotification>
      <ChatNotification locale={locale} name={t('Sara Khalil', 'سارة خليل')} typing>{null}</ChatNotification>
    </div>
  );
}
function Call() {
  const { t, locale } = useT();
  return <IncomingCall locale={locale} name={t('Layla Haddad', 'ليلى حداد')} onAccept={() => toast.success(t('Call answered', 'تم الرد'))} onDecline={() => toast(t('Call declined', 'رُفضت المكالمة'))} />;
}
function Center() {
  const { t, locale } = useT();
  const items = useMemo(() => [
    { id: '1', kind: 'message' as const, title: t('Omar replied to you', 'ردّ عليك عمر'), text: t('“See you at the pier”', '«نلتقي عند الرصيف»'), time: t('2 min ago', 'قبل دقيقتين') },
    { id: '2', kind: 'payment' as const, title: t('Payment received', 'وصلت الدفعة'), text: t('35.00 JD', '٣٥٫٠٠ د.أ'), time: t('1 hour ago', 'قبل ساعة') },
    { id: '3', kind: 'deploy' as const, title: t('Production is live', 'نُشرت النسخة'), time: t('Yesterday', 'أمس'), read: true },
  ], [locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return <NotificationCenter locale={locale} items={items} />;
}
function Social() {
  const { t, locale } = useT();
  const layla = { name: t('Layla Haddad', 'ليلى حداد'), handle: 'layla.sails', headline: t('Marine photographer', 'مصوّرة بحرية'), verified: true };
  return (
    <>
      <SocialPost locale={locale} layout="feed" author={layla} time={t('3 h', '٣ س')} text={t('First light over the reef. #aqaba', 'أول ضوء فوق الشعاب. #العقبة')} image={{ src: scene('', 205, 2), alt: t('Calm sea at sunrise', 'بحر هادئ عند الشروق') }} likes={248} comments={31} shares={12} />
      <SocialPost locale={locale} layout="photo" author={layla} time={t('3 h', '٣ س')} text={t('Hills after the rain', 'التلال بعد المطر')} image={{ src: scene('', 150, 0), alt: t('Green hills', 'تلال خضراء') }} likes={1840} />
      <SocialPost locale={locale} layout="professional" author={layla} time={t('1 d', 'يوم')} text={t('I am looking for two divers for a coral survey this spring.', 'أبحث عن غوّاصَين لمسح المرجان هذا الربيع.')} link={{ href: '#socialpost', title: t('Coral survey 2027', 'مسح المرجان ٢٠٢٧'), site: 'example.com' }} likes={96} comments={14} shares={7} />
      <SocialPost locale={locale} layout="thread" author={layla} time={t('5 h', '٥ س')} text={t('Three things I learned from a month at sea:', 'ثلاثة أشياء تعلمتها من شهر في البحر:')} likes={412} comments={38} shares={20} />
      <SocialPost locale={locale} layout="short" author={layla} time={t('12 m', '١٢ د')} text={t('Wind is up. Boat is out. @omar bring coffee', 'الريح قوية والقارب خرج. @omar جيب القهوة')} likes={73} comments={9} shares={4} />
    </>
  );
}
function Profile() {
  const { t, locale } = useT();
  const stats = [{ label: t('Followers', 'متابِع'), value: 12840 }, { label: t('Following', 'يتابع'), value: 312 }];
  return (
    <>
      <ProfileCard locale={locale} name={t('Layla Haddad', 'ليلى حداد')} headline={t('Marine photographer and dive guide', 'مصوّرة بحرية ومرشدة غوص')} location={t('Aqaba, Jordan', 'العقبة، الأردن')} website={{ href: 'https://example.com', label: 'example.com' }} stats={stats} onMessage={() => toast(t('Opens a chat', 'يفتح محادثة'))} />
      <ProfileCard locale={locale} layout="social" name={t('Omar Nasser', 'عمر ناصر')} handle="@omar" verified bio={t('Boats, maps and bad coffee.', 'قوارب وخرائط وقهوة سيئة.')} location={t('Amman', 'عمّان')} stats={stats} />
    </>
  );
}
function Repo() {
  const { t, locale } = useT();
  return <RepoCard locale={locale} owner="harbour" name="tide-charts" href="#repocard" description={t('Small, tested tide tables for the browser.', 'جداول مد وجزر صغيرة ومختبَرة للمتصفح.')} language="TypeScript" languageColor="#3178c6" stars={1284} forks={96} license="MIT" />;
}
const DAYS = [2026, 2025].flatMap((y) => Array.from({ length: 365 }, (_, i) => ({ date: new Date(y, 0, i + 1), count: Math.max(0, Math.round(5 * Math.sin(i / 9 + y) * Math.cos(i / 23) + ((i * 7919) % 5) - 1)) })));
function Contrib() {
  const { locale } = useT();
  return <div className="demo-wide"><ContributionGraph locale={locale} data={DAYS} /></div>;
}
function Receipt() {
  const { t, locale } = useT();
  return <ReceiptCard locale={locale} merchant={t('Harbour Café', 'مقهى الميناء')} address={t('Pier 4, Aqaba', 'الرصيف ٤، العقبة')} date={new Date(2027, 2, 9, 9, 42)} reference="A-20418" taxRate={0.16}
    items={[{ name: t('Cardamom coffee', 'قهوة بالهيل'), price: 2.25, quantity: 2 }, { name: t('Cheese manakeesh', 'منقوشة جبنة'), price: 1.75 }, { name: t('Date cake', 'كعكة التمر'), price: 3 }]} />;
}
function Journal() {
  const { t, locale } = useT();
  return <JournalCard locale={locale} title={t('Morning at sea', 'صباح في البحر')} date={new Date(2027, 2, 9)} defaultValue={t('The water was flat until ten. We saw two turtles near the old pier.', 'كان الماء ساكناً حتى العاشرة. رأينا سلحفاتين قرب الرصيف القديم.')} onSave={() => new Promise((r) => setTimeout(r, 500))} />;
}
function Notepad() {
  const { t, locale } = useT();
  const tasks = useMemo(() => [{ id: 'a', label: t('Pack the masks', 'جهّز الأقنعة'), done: true }, { id: 'b', label: t('Charge the camera', 'اشحن الكاميرا') }, { id: 'c', label: t('Tell the crew', 'أخبر الطاقم') }], [locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <NotepadCard locale={locale} title={t('Before the trip', 'قبل الرحلة')} tasks={tasks} />
      <NotepadCard locale={locale} tone="accent" title={t('Note to self', 'ملاحظة لنفسي')} quote={t('Slow is smooth and smooth is fast.', 'التأنّي سلاسة، والسلاسة سرعة.')} />
    </>
  );
}
function Links() {
  const { t, locale } = useT();
  return <ResourceLinks locale={locale} newTab title={t('Useful while building', 'مفيد أثناء البناء')} items={[
    { name: 'MDN Web Docs', href: 'https://developer.mozilla.org/', description: t('Reference for the web platform', 'مرجع منصة الويب') },
    { name: 'WCAG 2.2', href: 'https://www.w3.org/TR/WCAG22/', description: t('The accessibility guidelines', 'إرشادات إمكانية الوصول') },
    { name: 'React', href: 'https://react.dev/', description: t('Learn and reference', 'الدليل والمرجع') },
  ]} />;
}
function User() {
  const { t, locale } = useT();
  const say = (s: string) => () => { toast(s); };
  const model = [
    { label: t('Profile', 'الملف الشخصي'), icon: <UserIcon size={16} />, command: say(t('Profile', 'الملف الشخصي')) },
    { label: t('Settings', 'الإعدادات'), icon: <SettingsIcon size={16} />, command: say(t('Settings', 'الإعدادات')) },
    { separator: true },
    { label: t('Sign out', 'تسجيل الخروج'), icon: <LogOutIcon size={16} />, danger: true, command: say(t('Signed out', 'تم الخروج')) },
  ];
  return <><UserMenu locale={locale} name={t('Layla Haddad', 'ليلى حداد')} email="layla@example.com" model={model} /><UserMenu locale={locale} compact name={t('Omar Nasser', 'عمر ناصر')} model={model} /></>;
}
function Command() {
  const { t, locale } = useT();
  return (
    <CommandBar locale={locale} onSelect={(i) => toast(i.label)} items={[
      { id: 'map', label: t('Open the map', 'افتح الخريطة'), group: t('Go', 'انتقال'), icon: <MapIcon size={18} /> },
      { id: 'trip', label: t('New trip', 'رحلة جديدة'), description: t('Plan a route and invite people', 'خطط مساراً وادعُ أصدقاءك'), group: t('Create', 'إنشاء'), icon: <PlusIcon size={18} />, shortcut: 'N' },
      { id: 'theme', label: t('Switch theme', 'بدّل الثيم'), group: t('Settings', 'الإعدادات'), icon: <MoonIcon size={18} />, keywords: 'dark light داكن فاتح' },
      { id: 'help', label: t('Get help', 'المساعدة'), group: t('Go', 'انتقال'), icon: <HelpIcon size={18} /> },
    ]} />
  );
}
function Stack() {
  const { t, locale } = useT();
  const people = t(['Layla Haddad', 'Omar Nasser', 'Sara Khalil', 'Yousef Amin', 'Dana Saleh'], ['ليلى حداد', 'عمر ناصر', 'سارة خليل', 'يوسف أمين', 'دانا صالح']).map((name) => ({ name }));
  return <><AvatarStack locale={locale} people={people} total={48} title={t('48 sailors joined', 'انضم ٤٨ بحّاراً')} description={t('Three of them this week', 'ثلاثة منهم هذا الأسبوع')} /><AvatarStack locale={locale} size="sm" people={people} max={3} /></>;
}
function Loader() {
  const { t, locale } = useT();
  return <><TextLoader locale={locale} text={t(['Reading the charts…', 'Checking the wind…', 'Plotting a route…'], ['أقرأ الخرائط…', 'أفحص الرياح…', 'أرسم المسار…'])} /><TextLoader locale={locale} variant="dots" size="sm" /></>;
}

export default createDemoIsland({
  notificationbanner: Banner, chatnotification: Chat, incomingcall: Call, notificationcenter: Center, socialpost: Social, profilecard: Profile, repocard: Repo, contributiongraph: Contrib,
  receiptcard: Receipt, journalcard: Journal, notepadcard: Notepad, resourcelinks: Links, usermenu: User, commandbar: Command, avatarstack: Stack, textloader: Loader,
});
