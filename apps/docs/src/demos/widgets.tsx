import { useState } from 'react';
import {
  AgendaWidget, AnalogClock, AudioRecorder, BatteryBuddy, BluetoothBuddy, CalendarTile, Compass, ConnectionToggle, CountdownCard, DeviceStatus, DigitalClock,
  FlightTracker, FocusBuddy, LocationCard, RecorderBuddy, RideSummary, Slider, StreakCalendar, TorchBuddy, VoiceAssistant,
} from '@pelagic-ui/react';
import { ClientOnly, createDemoIsland, useT } from './shared';

function Analog() {
  const { t, locale } = useT();
  return (
    <>
      <AnalogClock locale={locale} timeZone="Asia/Amman" label={t('Amman', 'عمّان')} />
      <AnalogClock locale={locale} dial="roman" timeZone="Europe/London" label={t('London', 'لندن')} />
      <AnalogClock locale={locale} dial="minimal" timeZone="Asia/Tokyo" label={t('Tokyo', 'طوكيو')} />
    </>
  );
}
function Digital() {
  const { t, locale } = useT();
  return <><DigitalClock locale={locale} timeZone="Asia/Amman" label={t('Amman', 'عمّان')} /><DigitalClock locale={locale} hour12 timeZone="America/New_York" label={t('New York', 'نيويورك')} /></>;
}
function Tile() {
  const { locale } = useT();
  return <><CalendarTile locale={locale} /><CalendarTile locale={locale} value={new Date(2027, 4, 25)} /></>;
}
const ACTIVE = [1, 2, 3, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18].map((d) => new Date(2027, 2, d));
function Streak() {
  const { locale } = useT();
  return <StreakCalendar locale={locale} activeDates={ACTIVE} month={new Date(2027, 2, 1)} today={new Date(2027, 2, 18)} />;
}
function CompassDemo() {
  const { t, locale } = useT();
  const [h, setH] = useState(38);
  return (
    <>
      <Compass locale={locale} heading={h} device />
      <div style={{ flex: '1 1 14rem' }}><Slider label={t('Heading', 'الاتجاه')} min={0} max={359} value={h} onChange={setH} /></div>
    </>
  );
}
function Battery() {
  const { locale } = useT();
  return <><BatteryBuddy locale={locale} level={82} hoursLeft={9} /><BatteryBuddy locale={locale} level={46} charging /><BatteryBuddy locale={locale} level={12} /></>;
}
function Bluetooth() {
  const { t, locale } = useT();
  return <><BluetoothBuddy locale={locale} defaultChecked deviceName={t('Deck speaker', 'سماعة السطح')} /><BluetoothBuddy locale={locale} /></>;
}
function Torch() {
  const { locale } = useT();
  return <><TorchBuddy locale={locale} defaultChecked /><TorchBuddy locale={locale} /></>;
}
function Focus() {
  const { locale } = useT();
  return <><FocusBuddy locale={locale} defaultChecked /><FocusBuddy locale={locale} /></>;
}
function Recorder() {
  const { locale } = useT();
  return <RecorderBuddy locale={locale} />;
}
function Voice() {
  const { t, locale } = useT();
  return <VoiceAssistant locale={locale} defaultState="listening" transcript={t('“What is the tide in Aqaba tonight?”', '«كم ارتفاع المد في العقبة الليلة؟»')} />;
}
function Audio() {
  const { t, locale } = useT();
  return <AudioRecorder locale={locale} title={t('Voice note', 'ملاحظة صوتية')} date={new Date(2027, 2, 9, 18, 20)} />;
}
function Device() {
  const { t, locale } = useT();
  return (
    <>
      <DeviceStatus locale={locale} name={t('Layla’s earbuds', 'سماعات ليلى')} batteries={[{ label: t('Left', 'يسار'), level: 86 }, { label: t('Right', 'يمين'), level: 91 }, { label: t('Case', 'العلبة'), level: 18 }]} />
      <DeviceStatus locale={locale} name={t('Old earbuds', 'سماعات قديمة')} connected={false} />
    </>
  );
}
function Location() {
  const { t, locale } = useT();
  return <><LocationCard locale={locale} city={t('Aqaba', 'العقبة')} detail={t('Jordan', 'الأردن')} href="#locationcard" /><LocationCard locale={locale} city={t('Jerash', 'جرش')} detail={t('48 km away', 'على بعد ٤٨ كم')} /></>;
}
function Connection() {
  const { t, locale } = useT();
  return (
    <>
      <ConnectionToggle locale={locale} label={t('Wi-Fi', 'واي فاي')} network="Harbour-5G" strength={3} secured defaultChecked />
      <ConnectionToggle locale={locale} label={t('Bluetooth', 'بلوتوث')} icon="bluetooth" network={t('Deck speaker', 'سماعة السطح')} />
    </>
  );
}
function Flight() {
  const { t, locale } = useT();
  return (
    <FlightTracker locale={locale} flight="PL 204" now={new Date(Date.UTC(2027, 2, 9, 11, 10))}
      from={{ code: 'AMM', city: t('Amman', 'عمّان'), time: new Date(Date.UTC(2027, 2, 9, 9, 0)), timeZone: 'Asia/Amman' }}
      to={{ code: 'LHR', city: t('London', 'لندن'), time: new Date(Date.UTC(2027, 2, 9, 14, 30)), timeZone: 'Europe/London' }} />
  );
}
function Ride() {
  const { t, locale } = useT();
  return <RideSummary locale={locale} title={t('Evening ride', 'جولة المساء')} distance={7.4} minutes={26} note={t('Your longest ride this week', 'أطول جولة لك هذا الأسبوع')} />;
}
function Agenda() {
  const { t, locale } = useT();
  const items = [
    { id: 'a', title: t('Check the weather', 'افحص الطقس'), time: '07:30', done: true },
    { id: 'b', title: t('Fuel the boat', 'عبّئ القارب بالوقود'), time: '08:15', done: true },
    { id: 'c', title: t('Pick up the crew', 'اصطحب الطاقم'), time: '09:00' },
    { id: 'd', title: t('Reef dive', 'غوص عند الشعاب'), time: '10:30' },
  ];
  return <AgendaWidget locale={locale} items={items} />;
}
function Countdown() {
  const { t, locale } = useT();
  const [date] = useState(() => new Date(Date.now() + 12 * 864e5 + 5 * 36e5 + 40 * 6e4));
  return <ClientOnly fallback={<div style={{ height: '12rem' }} />}><CountdownCard locale={locale} title={t('Sail to the coral islands', 'رحلة إلى جزر المرجان')} date={date} detail={t('Pier 4, Aqaba', 'الرصيف ٤، العقبة')} /></ClientOnly>;
}

export default createDemoIsland({
  analogclock: Analog, digitalclock: Digital, calendartile: Tile, streakcalendar: Streak, compass: CompassDemo, batterybuddy: Battery, bluetoothbuddy: Bluetooth, torchbuddy: Torch,
  focusbuddy: Focus, recorderbuddy: Recorder, voiceassistant: Voice, audiorecorder: Audio, devicestatus: Device, locationcard: Location, connectiontoggle: Connection,
  flighttracker: Flight, ridesummary: Ride, agendawidget: Agenda, countdowncard: Countdown,
});
