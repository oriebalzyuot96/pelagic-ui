// The stage for the library film and its cover: real components in the frame of Orieb Alzyuot's LinkedIn cards,
// driven by real mouse and keyboard events from record.mjs. skins.json holds the themes of the portfolio site.
import { useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  AgendaWidget, AnalogClock, BatteryBuddy, BlossomBackground, BluetoothBuddy, CommandBar, CopyButton, DigitalClock, Dropdown, FlightTracker, FocusBuddy, GlossyButton, KeycapButton, KoiPondBackground,
  MeadowBackground, NotificationBanner, OtpCard, PhoneInput, PixelFadeBackground, ProfileCard, QuantityStepper, SlideToConfirm, SnowfallBackground, SocialPost, SwitchField, TactileSwitch, TorchBuddy,
} from '@pelagic-ui/react';
import skins from './skins.json';
import { MapIcon, MoonIcon, PlusIcon, SearchIcon } from '@pelagic-ui/icons/react';

declare global { interface Window { film: { go(scene: number): void; set(patch: Partial<State>): void; skin(name: string): void } } }
type Skin = keyof typeof skins;
/** Dresses the page and Pelagic's own tokens in one of the portfolio's themes. */
function wear(name: Skin) {
  const s = skins[name];
  const root = document.documentElement;
  root.dataset.theme = s.mode;
  for (const [k, v] of Object.entries(s)) root.style.setProperty(`--o-${k}`, v);
  const pl = {
    canvas: s.bg, surface: s.surface, 'surface-raised': s.surface, 'surface-alt': s['surface-2'], 'surface-muted': s['bg-2'], text: s.ink, 'text-muted': s['ink-2'], border: s['line-2'],
    primary: s.accent, 'primary-hover': `color-mix(in srgb, ${s.accent} 86%, ${s.ink})`, 'primary-ink': s.accent, 'on-primary': s['accent-ink'], focus: s.accent, secondary: s.accent, 'secondary-hover': s.accent, 'secondary-ink': s.accent, 'on-secondary': s['accent-ink'],
  };
  for (const [k, v] of Object.entries(pl)) root.style.setProperty(`--pl-${k}`, v);
}
interface State { scene: number; step: number; lang: 'en' | 'ar' }

const Mark = ({ size }: { size: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--pl-primary)" />
    <path d="M16 5c-4.1 5.1-7.6 9.7-7.6 13.9a7.6 7.6 0 0 0 15.2 0C23.6 14.7 20.1 10.1 16 5z" fill="var(--pl-on-primary)" />
    <g fill="none" stroke="var(--pl-primary)" strokeWidth="1.7" strokeLinecap="round"><path d="M10.5 17.6q1.375-1.3 2.75 0t2.75 0 2.75 0 2.75 0" /><path d="M12 21.6q1.333-1.15 2.667 0t2.667 0 2.666 0" strokeOpacity="0.6" /></g>
  </svg>
);

const SITE = 'oriebalzyuot96.github.io/pelagic-ui';
const Logo = () => <div className="logo"><span>OG</span><p dir="ltr">Orieb<b>.dev</b></p></div>;

/** The LinkedIn card: also the film's first scene, so the thumbnail and the opening match. */
function Cover() {
  return (
    <main className="scene cover">
      <div className="dots" />
      <Logo />
      <div className="cover__say">
        <p className="kicker">Open-source UI library</p>
        <h1>Meet <em>Pelagic UI</em></h1>
        <p className="cover__ar" lang="ar" dir="rtl">عريب الزيوت · مكتبة مكونات مفتوحة المصدر</p>
        <p className="chips"><span className="hot">73 new components</span><span>React</span><span>EN / العربية</span><span>Themes</span></p>
      </div>
      <div className="photo"><img src="/photo.jpg" alt="" /></div>
      <p className="badge"><i />Free, MIT licence</p>
      <div className="float float--a"><FocusBuddy defaultChecked /></div>
      <div className="float float--b"><TactileSwitch label="Deck lights" size="lg" defaultChecked /></div>
      <p className="url" dir="ltr">{SITE}</p>
    </main>
  );
}

function Scene({ kicker, title, text, children, name }: { kicker: string; title: ReactNode; text: string; children: ReactNode; name: string }) {
  return (
    <main className={`scene scene--${name}`}>
      <div className="dots" />
      <Logo />
      <p className="url"><bdi>{SITE}</bdi></p>
      <header className="say"><p className="kicker">{kicker}</p><h1>{title}</h1><p className="say__t">{text}</p></header>
      <div className="board">{children}</div>
    </main>
  );
}

function Buttons() {
  const [n, setN] = useState(1);
  const [bold, setBold] = useState(false);
  const [on, setOn] = useState(false);
  return (
    <Scene name="buttons" kicker="Buttons" title={<>Buttons you can <em>feel</em></>} text="Mouse, touch, keyboard and screen reader.">
      <div className="line"><GlossyButton arrow>Start sailing</GlossyButton><GlossyButton variant="outline">See the map</GlossyButton></div>
      <div className="line"><KeycapButton data-t="key">Publish</KeycapButton><KeycapButton tone="neutral">Cancel</KeycapButton><KeycapButton tone="soft" iconOnly pressed={bold} onClick={() => setBold(!bold)} aria-label="Bold" data-t="bold">B</KeycapButton><TactileSwitch label="Deck lights" size="lg" checked={on} onChange={setOn} /></div>
      <div className="line"><QuantityStepper label="Seats" value={n} onChange={setN} min={1} max={9} /><CopyButton value="npm i @pelagic-ui/react" showValue /></div>
      <SlideToConfirm onConfirm={() => {}} labels={{ label: 'Slide to book' }} />
    </Scene>
  );
}
const CITIES = ['Amman', 'Aqaba', 'Irbid', 'Jerash'].map((c) => ({ value: c, label: c }));
function Forms() {
  return (
    <Scene name="forms" kicker="Fields and forms" title={<>Forms that <em>do the work</em></>} text="Checks, focus and errors are built in.">
      <div className="col">
        <Dropdown label="City" options={CITIES} placeholder="Choose a city" />
        <PhoneInput label="Mobile number" />
        <SwitchField label="Weather alerts" hint="Wind above 20 knots" />
      </div>
      <OtpCard destination="+962 79 ••• ••67" onVerify={async (c) => c === '123456'} />
    </Scene>
  );
}
function Widgets() {
  return (
    <Scene name="widgets" kicker="Widgets" title={<>Small things with <em>character</em></>} text="Five sea creatures, clocks, flights and more.">
      <AnalogClock timeZone="Asia/Amman" label="Amman" size={168} />
      <DigitalClock timeZone="America/New_York" label="New York" />
      <BluetoothBuddy deviceName="Deck speaker" />
      <TorchBuddy />
      <FlightTracker flight="PL 204" now={new Date(Date.UTC(2027, 2, 9, 11, 10))} from={{ code: 'AMM', city: 'Amman', time: new Date(Date.UTC(2027, 2, 9, 9, 0)), timeZone: 'Asia/Amman' }} to={{ code: 'LHR', city: 'London', time: new Date(Date.UTC(2027, 2, 9, 14, 30)), timeZone: 'Europe/London' }} />
      <FocusBuddy />
      <BatteryBuddy level={46} charging />
    </Scene>
  );
}
function Cards({ step }: { step: number }) {
  return (
    <Scene name="cards" kicker="Cards" title={<>Feeds, inboxes, <em>commands</em></>} text="Pass your data in. Nothing calls outside.">
      <div className="col">
        {step > 0 && <div className="drop"><NotificationBanner live="off" kind="deploy" app="Deploys" time="now" title="Production is live">Build finished in 48 s</NotificationBanner></div>}
        {step > 1 && <div className="drop"><NotificationBanner live="off" kind="payment" app="Wallet" time="now" title="Payment received">35.00 JD from Sara</NotificationBanner></div>}
        <SocialPost layout="short" author={{ name: 'Layla Haddad', handle: '@layla', verified: true }} time="12 m" text="Wind is up. Boat is out. #aqaba" likes={73} comments={9} />
      </div>
      <CommandBar items={[
        { id: 'map', label: 'Open the map', icon: <MapIcon size={18} />, group: 'Go', onSelect: () => {} }, { id: 'trip', label: 'New trip', description: 'Plan a route and invite people', icon: <PlusIcon size={18} />, group: 'Create', onSelect: () => {} },
        { id: 'theme', label: 'Switch theme', icon: <MoonIcon size={18} />, group: 'Settings', onSelect: () => {} }, { id: 'find', label: 'Find a boat', icon: <SearchIcon size={18} />, group: 'Go', onSelect: () => {} },
      ]} />
    </Scene>
  );
}
const Tile = ({ children }: { children: string }) => <span className="tile">{children}</span>;
function Backgrounds() {
  return (
    <main className="scene scene--grounds">
      <BlossomBackground pauseButton={false} veil={false}><Tile>Blossom</Tile></BlossomBackground>
      <KoiPondBackground pauseButton={false} veil={false}><Tile>Koi pond</Tile></KoiPondBackground>
      <MeadowBackground pauseButton={false} veil={false}><Tile>Meadow</Tile></MeadowBackground>
      <PixelFadeBackground pauseButton={false} veil={false}><Tile>Pixel fade</Tile></PixelFadeBackground>
      <p className="pill">Living backgrounds, drawn in code</p>
    </main>
  );
}
function Themes({ lang, step }: { lang: 'en' | 'ar'; step: number }) {
  const t = <T,>(en: T, ar: T) => (lang === 'ar' ? ar : en);
  const items = [
    { id: 'a', title: t('Check the weather', 'افحص الطقس'), time: '07:30', done: true }, { id: 'b', title: t('Pick up the crew', 'اصطحب الطاقم'), time: '09:00' }, { id: 'c', title: t('Reef dive', 'غوص عند الشعاب'), time: '10:30' },
  ];
  const text = [t('English and Arabic, both directions.', 'الإنجليزية والعربية، بالاتجاهين.'), 'الإنجليزية والعربية، بالاتجاهين.', 'فاتح وداكن.', 'ثيمات موقعي، والمكونات نفسها.'][step];
  return (
    <div dir={t('ltr', 'rtl')} lang={lang} style={{ display: 'contents' }}>
      <Scene name="themes" kicker={t('Languages and themes', 'اللغات والثيمات')} title={t(<>One prop to <em>Arabic</em></>, <>خاصية واحدة <em>للعربية</em></>)} text={text}>
        <ProfileCard key={lang + 'p'} locale={lang} name={t('Layla Haddad', 'ليلى حداد')} headline={t('Marine photographer', 'مصوّرة بحرية')} location={t('Aqaba, Jordan', 'العقبة، الأردن')} verified stats={[{ label: t('Followers', 'متابِع'), value: 12800 }, { label: t('Following', 'يتابع'), value: 312 }]} onFollowChange={() => {}} />
        <div className="col">
          <FlightTracker key={lang + 'f'} locale={lang} flight="PL 204" now={new Date(Date.UTC(2027, 2, 9, 11, 10))} from={{ code: 'AMM', city: t('Amman', 'عمّان'), time: new Date(Date.UTC(2027, 2, 9, 9, 0)), timeZone: 'Asia/Amman' }} to={{ code: 'LHR', city: t('London', 'لندن'), time: new Date(Date.UTC(2027, 2, 9, 14, 30)), timeZone: 'Europe/London' }} />
          <AgendaWidget key={lang + 'a'} locale={lang} items={items} />
        </div>
      </Scene>
    </div>
  );
}

function Film() {
  const [s, set] = useState<State>({ scene: 0, step: 0, lang: 'en' });
  useEffect(() => {
    wear('lavender');
    window.film = { skin: (n) => wear(n as Skin), go: (scene) => flushSync(() => set((v) => ({ ...v, scene, step: 0 }))), set: (patch) => flushSync(() => set((v) => ({ ...v, ...patch }))) };
  }, []);
  return (
    <>
      {s.scene === 0 && <Cover />}
      {s.scene === 1 && <Buttons />}
      {s.scene === 2 && <Forms />}
      {s.scene === 3 && <Widgets />}
      {s.scene === 4 && <Cards step={s.step} />}
      {s.scene === 5 && <Backgrounds />}
      {s.scene === 6 && <Themes lang={s.lang} step={s.step} />}
      {s.scene === 7 && <SnowfallBackground pauseButton={false} className="scene full"><div className="title title--end"><Mark size={84} /><h1>Pelagic UI</h1><p>Free and open source</p><p className="address">{SITE}</p><p className="by">Designed and built by Orieb Alzyuot</p></div></SnowfallBackground>}
      <svg id="cursor" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 2.500v17l4.600-4.300 2.900 6.600 3-1.300-2.900-6.500H19z" fill="#111" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" /></svg>
      <i id="ripple" />
    </>
  );
}
createRoot(document.getElementById('root')!).render(<Film />);
