import { useState } from 'react';
import {
  AgendaWidget, AnnotatedText, BrowserFrame, Button, Card, LaptopFrame, PhoneFrame, PlayerFrame, PolaroidFrame, SelectionFrame, TabletFrame, TicketFrame, WatchFrame,
} from '@pelagic-ui/react';
import { createDemoIsland, scene, useT } from './shared';

const pad = { padding: '3.25rem 1rem 1rem' };
const img = (hue: number, v: number, alt: string, width = 260) => <img src={scene('', hue, v)} alt={alt} width={width} height={Math.round(width / 1.5)} />;

function Screen({ tomorrow = false }) {
  const { t, locale } = useT();
  return <div style={pad}><AgendaWidget locale={locale} title={tomorrow ? t('Tomorrow', 'غداً') : undefined} items={[{ id: 'a', title: t('Check the weather', 'افحص الطقس'), done: true }, { id: 'b', title: t('Pick up the crew', 'اصطحب الطاقم') }, { id: 'c', title: t('Reef dive', 'غوص عند الشعاب') }]} /></div>;
}
function Phone() {
  return <><PhoneFrame visibleRatio={0.7} width="15rem"><Screen /></PhoneFrame><PhoneFrame finish="mint" cutout="dot" visibleRatio={0.7} width="15rem"><Screen tomorrow /></PhoneFrame></>;
}
function Tablet() {
  const { t } = useT();
  return <TabletFrame landscape finish="silver" width="30rem" label={t('Tablet showing a calm sea', 'جهاز لوحي يعرض بحراً هادئاً')}>{img(205, 2, '', 600)}</TabletFrame>;
}
function Laptop() {
  const { t } = useT();
  return (
    <LaptopFrame finish="silver" width="34rem">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: '1.5rem 1rem' }}>
        <Card><span className="muted">{t('Trips', 'الرحلات')}</span><br /><strong style={{ fontSize: '1.75rem' }}>{t('128', '١٢٨')}</strong></Card>
        <Card><span className="muted">{t('Guests', 'الضيوف')}</span><br /><strong style={{ fontSize: '1.75rem' }}>{t('946', '٩٤٦')}</strong></Card>
      </div>
    </LaptopFrame>
  );
}
function Watch() {
  const { t } = useT();
  const face = (n: string, l: string) => <div style={{ display: 'grid', placeContent: 'center', height: '100%', color: '#fff', textAlign: 'center' }}><strong style={{ fontSize: '2.25rem', lineHeight: 1 }}>{n}</strong><span>{l}</span></div>;
  return <><WatchFrame>{face(t('7.4', '٧٫٤'), t('km', 'كم'))}</WatchFrame><WatchFrame finish="sky">{face(t('62', '٦٢'), t('bpm', 'نبضة'))}</WatchFrame></>;
}
function Player() {
  const { t, locale } = useT();
  const songs = t(['Low Tide', 'Salt Road', 'Harbour Lights'], ['جَزْر', 'طريق الملح', 'أضواء الميناء']);
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const go = (d: number) => setI((n) => (n + d + songs.length) % songs.length);
  return (
    <PlayerFrame finish="sky" onNext={() => go(1)} onPrevious={() => go(-1)} onPlay={() => setOn(!on)} onMenu={() => setI(0)} locale={locale}>
      <div aria-live="polite" style={{ display: 'grid', placeContent: 'center', gap: '0.25rem', height: '100%', textAlign: 'center' }}>
        <strong>{songs[i]}</strong><span className="muted">{on ? t('Playing', 'يعمل') : t('Paused', 'متوقف')}</span>
      </div>
    </PlayerFrame>
  );
}
function Browser() {
  const { t } = useT();
  const page = <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', padding: '1.5rem' }}><strong style={{ fontSize: '1.5rem' }}>{t('Sail with us', 'أبحر معنا')}</strong><p style={{ margin: 0 }}>{t('Small boats, clear water, good guides.', 'قوارب صغيرة وماء صافٍ ومرشدون جيدون.')}</p><Button variant="primary">{t('Book a trip', 'احجز رحلة')}</Button></div>;
  return <div className="demo-col"><BrowserFrame url="example.com/trips" tabs={[t('Trips', 'الرحلات'), t('Prices', 'الأسعار')]}>{page}</BrowserFrame><BrowserFrame chrome="dark" url="example.com">{page}</BrowserFrame></div>;
}
function Ticket() {
  const { t } = useT();
  return <><TicketFrame>{img(150, 0, t('Green hills', 'تلال خضراء'))}</TicketFrame><TicketFrame notch={20} color="var(--pl-primary)" padding={22}>{img(260, 1, t('Purple mountains', 'جبال بنفسجية'))}</TicketFrame></>;
}
function Polaroid() {
  const { t } = useT();
  return (
    <>
      <PolaroidFrame tilt={-3} caption={t('First day', 'اليوم الأول')} note={{ title: t('Remember', 'تذكّر'), body: t('Print this one', 'اطبع هذه الصورة') }}>{img(205, 2, t('Calm sea', 'بحر هادئ'))}</PolaroidFrame>
      <PolaroidFrame variant="hard" caption={t('The hills', 'التلال')}>{img(28, 1, t('Desert mountains', 'جبال صحراوية'))}</PolaroidFrame>
    </>
  );
}
function Selection() {
  const { t } = useT();
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2.5rem', padding: '0.75rem 0.75rem 2rem' }}><SelectionFrame badge="240 × 160">{img(205, 2, t('Calm sea', 'بحر هادئ'), 240)}</SelectionFrame><SelectionFrame handles="plus">{img(150, 0, t('Green hills', 'تلال خضراء'), 240)}</SelectionFrame></div>;
}
function Annotated() {
  const { t } = useT();
  const [n, setN] = useState(0);
  return (
    <div className="demo-col">
      <p key={n} style={{ margin: 0, fontSize: '1.375rem', lineHeight: 2.6 }}>
        {t(<>We build <AnnotatedText>small boats</AnnotatedText> with <AnnotatedText variant="highlight" as="mark">great care</AnnotatedText>, in <AnnotatedText variant="circle">Aqaba</AnnotatedText>, for <AnnotatedText variant="strike" as="del">everyone</AnnotatedText> <AnnotatedText variant="wavy">people who love water</AnnotatedText> and <AnnotatedText variant="box">quiet mornings</AnnotatedText>.</>,
          <>نبني <AnnotatedText>قوارب صغيرة</AnnotatedText> <AnnotatedText variant="highlight" as="mark">بعناية كبيرة</AnnotatedText> في <AnnotatedText variant="circle">العقبة</AnnotatedText> من أجل <AnnotatedText variant="strike" as="del">الجميع</AnnotatedText> <AnnotatedText variant="wavy">من يحب الماء</AnnotatedText> و<AnnotatedText variant="box">الصباح الهادئ</AnnotatedText>.</>)}
      </p>
      <p style={{ margin: '0 0 2.5rem', fontSize: '1.375rem' }}><AnnotatedText variant="arrow" note={t('start here', 'ابدأ من هنا')}>{t('Your first trip', 'رحلتك الأولى')}</AnnotatedText></p>
      <div><Button size="sm" onClick={() => setN(n + 1)}>{t('Draw again', 'ارسم من جديد')}</Button></div>
    </div>
  );
}
export default createDemoIsland({ phoneframe: Phone, tabletframe: Tablet, laptopframe: Laptop, watchframe: Watch, playerframe: Player, browserframe: Browser, ticketframe: Ticket, polaroidframe: Polaroid, selectionframe: Selection, annotatedtext: Annotated });
