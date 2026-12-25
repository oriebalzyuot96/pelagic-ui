// Every kit component, rendered in English and in Arabic: axe finds nothing, and the Arabic one has no English left in it.
// Contrast and target size need a real browser; tests/e2e covers them on the docs pages.
import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as P from '../index';

const day = new Date(2027, 2, 9, 9, 42);
const later = new Date(2027, 2, 14);
const img = <svg viewBox="0 0 4 3" role="img" aria-label="بحر" />;
const opts = [{ value: '1', label: 'أول' }, { value: '2', label: 'ثانٍ' }];
const who = { name: 'ليلى حداد', headline: 'مصوّرة' };

const CASES: Record<string, (locale: 'en' | 'ar') => ReactNode> = {
  GlossyButton: () => <P.GlossyButton>ابدأ</P.GlossyButton>,
  KeycapButton: () => <P.KeycapButton pressed>نشر</P.KeycapButton>,
  CopyButton: (locale) => <P.CopyButton locale={locale} value="1" />,
  QuantityStepper: (locale) => <P.QuantityStepper locale={locale} label="القارب" defaultValue={1} min={1} onRemove={() => {}} />,
  SlideToConfirm: (locale) => <P.SlideToConfirm locale={locale} onConfirm={() => {}} />,
  TactileSwitch: () => <P.TactileSwitch label="الضوء" defaultChecked />,
  Dropdown: (locale) => <P.Dropdown locale={locale} label="المدينة" options={opts} defaultValue="1" clearable searchable />,
  PhoneInput: (locale) => <P.PhoneInput locale={locale} label="الهاتف" />,
  SearchInput: (locale) => <P.SearchInput locale={locale} aria-label="بحث" defaultValue="قارب" />,
  RadioCards: () => <P.RadioCards label="الخطة" options={opts} defaultValue="1" />,
  CheckboxField: () => <P.CheckboxField label="أوافق" error="مطلوب" />,
  SwitchField: () => <P.SwitchField label="التنبيهات" hint="عند الرياح" />,
  DateRangeCard: (locale) => <P.DateRangeCard locale={locale} defaultValue={[day, later]} />,
  LoginForm: (locale) => <P.LoginForm locale={locale} onSubmit={() => {}} />,
  SignupForm: (locale) => <P.SignupForm locale={locale} onSubmit={() => {}} />,
  ForgotPasswordForm: (locale) => <P.ForgotPasswordForm locale={locale} onSubmit={() => {}} />,
  ContactForm: (locale) => <P.ContactForm locale={locale} onSubmit={() => {}} />,
  NewsletterForm: (locale) => <P.NewsletterForm locale={locale} onSubmit={() => {}} />,
  OtpCard: (locale) => <P.OtpCard locale={locale} destination="٠٧٩" onVerify={() => true} />,
  AnalogClock: (locale) => <P.AnalogClock locale={locale} value={day} label="عمّان" />,
  DigitalClock: (locale) => <P.DigitalClock locale={locale} value={day} hour12 />,
  CalendarTile: (locale) => <P.CalendarTile locale={locale} value={day} />,
  StreakCalendar: (locale) => <P.StreakCalendar locale={locale} month={day} today={day} activeDates={[day]} />,
  Compass: (locale) => <P.Compass locale={locale} heading={38} device />,
  BatteryBuddy: (locale) => <P.BatteryBuddy locale={locale} level={12} />,
  BluetoothBuddy: (locale) => <P.BluetoothBuddy locale={locale} defaultChecked />,
  TorchBuddy: (locale) => <P.TorchBuddy locale={locale} />,
  FocusBuddy: (locale) => <P.FocusBuddy locale={locale} defaultChecked />,
  RecorderBuddy: (locale) => <P.RecorderBuddy locale={locale} />,
  VoiceAssistant: (locale) => <P.VoiceAssistant locale={locale} defaultState="listening" />,
  AudioRecorder: (locale) => <P.AudioRecorder locale={locale} title="ملاحظة" date={day} />,
  DeviceStatus: (locale) => <P.DeviceStatus locale={locale} name="سماعات" batteries={[{ label: 'يمين', level: 91 }]} />,
  LocationCard: (locale) => <P.LocationCard locale={locale} city="العقبة" detail="الأردن" />,
  ConnectionToggle: (locale) => <P.ConnectionToggle locale={locale} label="واي فاي" network="الميناء" strength={3} secured defaultChecked />,
  FlightTracker: (locale) => <P.FlightTracker locale={locale} flight="٢٠٤" now={day} from={{ code: '١', city: 'عمّان', time: day }} to={{ code: '٢', city: 'لندن', time: later }} />,
  RideSummary: (locale) => <P.RideSummary locale={locale} title="جولة" distance={7.4} minutes={26} />,
  AgendaWidget: (locale) => <P.AgendaWidget locale={locale} items={[{ id: 'a', title: 'افحص الطقس', done: true }]} />,
  CountdownCard: (locale) => <P.CountdownCard locale={locale} title="الرحلة" date={new Date(2099, 1, 1)} />,
  NotificationBanner: (locale) => <P.NotificationBanner locale={locale} kind="alert" title="المساحة قليلة" onDismiss={() => {}} />,
  ChatNotification: (locale) => <P.ChatNotification locale={locale} name="عمر" typing>أهلاً</P.ChatNotification>,
  IncomingCall: (locale) => <P.IncomingCall locale={locale} name="ليلى" onAccept={() => {}} onDecline={() => {}} />,
  NotificationCenter: (locale) => <P.NotificationCenter locale={locale} items={[{ id: '1', title: 'رسالة' }]} />,
  SocialPost: (locale) => <>{(['feed', 'photo', 'professional', 'thread', 'short'] as const).map((l) => <P.SocialPost key={l} locale={locale} layout={l} author={who} text="صباح الخير" likes={2} comments={3} />)}</>,
  ProfileCard: (locale) => <P.ProfileCard locale={locale} {...who} stats={[{ label: 'متابع', value: 12 }]} onMessage={() => {}} />,
  RepoCard: (locale) => <P.RepoCard locale={locale} owner="ميناء" name="مدّ" stars={1300} forks={96} />,
  ContributionGraph: (locale) => <P.ContributionGraph locale={locale} data={[{ date: day, count: 3 }, { date: new Date(2026, 1, 1), count: 1 }]} />,
  ReceiptCard: (locale) => <P.ReceiptCard locale={locale} merchant="المقهى" items={[{ name: 'قهوة', price: 2.25, quantity: 2 }]} taxRate={0.16} date={day} />,
  JournalCard: (locale) => <P.JournalCard locale={locale} date={day} defaultValue="كان البحر هادئاً" />,
  NotepadCard: (locale) => <P.NotepadCard locale={locale} title="قبل الرحلة" tasks={[{ id: 'a', label: 'الأقنعة', done: true }]} />,
  ResourceLinks: (locale) => <P.ResourceLinks locale={locale} title="روابط" items={[{ name: 'دليل', href: '#دليل' }]} />,
  UserMenu: (locale) => <P.UserMenu locale={locale} name="ليلى" model={[{ label: 'الملف' }]} />,
  CommandBar: (locale) => <P.CommandBar locale={locale} items={[{ id: 'm', label: 'الخريطة', onSelect: () => {} }]} />,
  AvatarStack: (locale) => <P.AvatarStack locale={locale} people={[{ name: 'ليلى' }, { name: 'عمر' }]} total={9} />,
  TextLoader: (locale) => <P.TextLoader locale={locale} />,
  PhoneFrame: () => <P.PhoneFrame>محتوى</P.PhoneFrame>,
  TabletFrame: () => <P.TabletFrame>محتوى</P.TabletFrame>,
  LaptopFrame: () => <P.LaptopFrame>محتوى</P.LaptopFrame>,
  WatchFrame: () => <P.WatchFrame>محتوى</P.WatchFrame>,
  PlayerFrame: (locale) => <P.PlayerFrame locale={locale} onPlay={() => {}}>أغنية</P.PlayerFrame>,
  BrowserFrame: () => <P.BrowserFrame>صفحة</P.BrowserFrame>,
  TicketFrame: () => <P.TicketFrame>{img}</P.TicketFrame>,
  PolaroidFrame: () => <P.PolaroidFrame caption="اليوم الأول">{img}</P.PolaroidFrame>,
  SelectionFrame: () => <P.SelectionFrame>{img}</P.SelectionFrame>,
  AnnotatedText: () => <p>نبني <P.AnnotatedText variant="circle">قوارب</P.AnnotatedText></p>,
  SnowfallBackground: (locale) => <P.SnowfallBackground locale={locale}>ثلج</P.SnowfallBackground>,
  BlossomBackground: (locale) => <P.BlossomBackground locale={locale}>ربيع</P.BlossomBackground>,
  MeadowBackground: (locale) => <P.MeadowBackground locale={locale}>حديقة</P.MeadowBackground>,
  KoiPondBackground: (locale) => <P.KoiPondBackground locale={locale}>ماء</P.KoiPondBackground>,
  PaperPlanesBackground: (locale) => <P.PaperPlanesBackground locale={locale}>طائرات</P.PaperPlanesBackground>,
  AsciiBackground: (locale) => <P.AsciiBackground locale={locale}>حروف</P.AsciiBackground>,
  PixelFadeBackground: (locale) => <P.PixelFadeBackground locale={locale}>مربعات</P.PixelFadeBackground>,
  CarbonSpotlight: () => <P.CarbonSpotlight>ضوء</P.CarbonSpotlight>,
  SunriseBackground: () => <P.SunriseBackground>صباح</P.SunriseBackground>,
};

const audit = async () => {
  const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false }, region: { enabled: false } }, resultTypes: ['violations'] });
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`);
};

/** Everything a person reads or hears. */
const words = (root: Element) =>
  [root.textContent ?? '', ...[...root.querySelectorAll('*')].flatMap((e) => ['aria-label', 'placeholder', 'title', 'alt', 'aria-valuetext', 'aria-roledescription'].map((a) => e.getAttribute(a) ?? ''))].join(' ');

beforeEach(() => void vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null));
afterEach(cleanup);

describe('kit components in English and Arabic', () => {
  it('covers all 73', () => expect(Object.keys(CASES)).toHaveLength(73));

  it.each(Object.entries(CASES))('%s', async (_, make) => {
    const { container, unmount } = render(<>{make('en')}</>);
    expect(await audit()).toEqual([]);
    unmount();
    const ar = render(<div dir="rtl" lang="ar">{make('ar')}</div>);
    expect(await audit()).toEqual([]);
    // Latin on purpose: a sample email address, key names and country codes.
    expect(words(ar.container).replace(/\S+@\S+|\b(?:Home|End|Escape|JO)\b/g, '').match(/[A-Za-z]{2,}/g) ?? []).toEqual([]);
    expect(container).toBeDefined();
  });
});
