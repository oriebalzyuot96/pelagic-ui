import { category, entry } from './bilingual';

type P = [string, string, string, string];
const toggle: P = ['checked / defaultChecked / onChange', 'boolean', 'Controlled or not.', 'متحكَّم به أو لا.'];
const time: P[] = [
  ['timeZone', 'string', 'IANA zone, e.g. "Asia/Amman".', 'المنطقة الزمنية مثل "Asia/Amman".'],
  ['value', 'Date', 'A fixed time. Default: now, ticking.', 'وقت ثابت. الافتراضي: الآن مع التحديث.'],
  ['label', 'string', 'Caption, e.g. a city.', 'نص توضيحي مثل اسم مدينة.'],
];
const buddyA11y: [string, string] = ['The whole card is one switch; the drawing is decoration and the state is written in text.', 'البطاقة كلها مفتاح واحد، والرسم للزينة، والحالة مكتوبة نصاً.'];

export const widgets = category(
  'widgets',
  'grid',
  {
    nav: 'Widgets',
    title: 'React widgets — clocks, compass, flight tracker, recorder, countdown',
    h1: 'Widgets',
    description: 'Accessible React widgets with live demos: analog and digital clocks, compass, streak calendar, voice assistant, audio recorder, flight tracker, agenda, countdown and sea-creature toggles.',
    intro: 'Small, glanceable tiles for dashboards, phones and home screens. The five “buddies” are sea creatures drawn for this library.',
  },
  {
    nav: 'الويدجت',
    title: 'ويدجت React — ساعات وبوصلة ومتابعة رحلات ومسجّل وعد تنازلي',
    h1: 'الويدجت',
    description: 'ويدجت React سهلة الوصول مع معاينات حية: ساعات وبوصلة وتقويم نشاط ومساعد صوتي ومسجّل ومتابعة رحلة وجدول يوم وعد تنازلي ومفاتيح بكائنات بحرية.',
    intro: 'بطاقات صغيرة تُقرأ بنظرة واحدة للوحات والهواتف. و«الأصدقاء» الخمسة كائنات بحرية رُسمت لهذه المكتبة.',
  },
  [
    entry('AnalogClock', ['A clock face for any time zone, with numbers, Roman numerals or no numbers.', 'ساعة بعقارب لأي منطقة زمنية، بأرقام أو أرقام رومانية أو دون أرقام.'], [
      ['dial', "'numeric' | 'roman' | 'minimal'", 'Style of the face.', 'شكل الميناء.'], ...time, ['size / showSeconds', 'number / boolean', 'Pixels; second hand.', 'الحجم بالبكسل وعقرب الثواني.'],
    ], `<AnalogClock dial="roman" timeZone="Europe/London" label="London" />`, { a11y: ['Read as an image with the time in words. It is not re-announced every second.', 'تُقرأ كصورة مع الوقت كتابةً، ولا يُعاد إعلانها كل ثانية.'] }),
    entry('DigitalClock', ['Big numbers inside a ring of ticks that fills with the seconds.', 'أرقام كبيرة داخل حلقة علامات تمتلئ مع الثواني.'], [...time, ['hour12', 'boolean', '12-hour clock.', 'نظام 12 ساعة.']], `<DigitalClock timeZone="Asia/Amman" label="Amman" />`),
    entry('CalendarTile', ['Today as a tear-off page: weekday, day and month.', 'اليوم كورقة تقويم: اسم اليوم ورقمه والشهر.'], [['value', 'Date', 'Another day. Default: today.', 'يوم آخر. الافتراضي: اليوم.'], ['locale', 'string', 'Language of the names and digits.', 'لغة الأسماء والأرقام.']], `<CalendarTile locale="ar" />`),
    entry('StreakCalendar', ['A month with your active days marked and the current streak counted.', 'شهر مع الأيام النشطة وعدد الأيام المتتالية.'], [
      ['activeDates', 'Date[]', 'Days with activity, any month.', 'أيام النشاط من أي شهر.'], ['month / today', 'Date', 'Month to show; fixed today.', 'الشهر المعروض، ويوم ثابت.'], ['weekStartsOn', 'number', '0 is Sunday.', '0 هو الأحد.'],
    ], `<StreakCalendar activeDates={workouts} weekStartsOn={0} />`, { a11y: ['A real table; active days say so in text.', 'جدول حقيقي، والأيام النشطة مذكورة نصاً.'] }),
    entry('Compass', ['A compass rose that turns to the heading, or to the phone itself.', 'بوصلة تدور حسب الاتجاه أو حسب الهاتف نفسه.'], [
      ['heading', 'number', 'Degrees clockwise from north.', 'الدرجات من الشمال باتجاه الساعة.'], ['device', 'boolean', 'Offer a button that reads the phone sensor.', 'زر يقرأ حسّاس الهاتف.'], ['size', 'number', 'Pixels.', 'الحجم بالبكسل.'],
    ], `<Compass heading={bearing} device />`, { a11y: ['The heading is also written as text, e.g. “38° North-east”.', 'الاتجاه مكتوب نصاً أيضاً.'], note: ['Phones ask for permission before sharing the sensor.', 'يطلب الهاتف الإذن قبل مشاركة الحسّاس.'] }),
    entry('BatteryBuddy', ['A jellyfish that fills up with the battery and gets worried when it is low.', 'قنديل بحر يمتلئ مع البطارية ويقلق عندما تنخفض.'], [
      ['level', 'number', '0 to 100.', 'من 0 إلى 100.'], ['charging', 'boolean', 'Shows the bolt.', 'يعرض علامة الشحن.'], ['hoursLeft', 'number', 'Adds the time left.', 'يضيف الوقت المتبقي.'],
    ], `<BatteryBuddy level={82} hoursLeft={9} />`),
    entry('BluetoothBuddy', ['A whale whose spout sends signal waves while connected.', 'حوت تخرج من نافورته موجات أثناء الاتصال.'], [toggle, ['deviceName', 'string', 'Name of the connected device.', 'اسم الجهاز المتصل.']], `<BluetoothBuddy checked={on} onChange={setOn} deviceName="Deck speaker" />`, { keys: [['Space / Enter', 'Toggle', 'تبديل']], a11y: buddyA11y }),
    entry('TorchBuddy', ['An anglerfish that lights its lamp.', 'سمكة صيّادة تضيء مصباحها.'], [toggle], `<TorchBuddy checked={torch} onChange={setTorch} />`, { keys: [['Space / Enter', 'Toggle', 'تبديل']], a11y: buddyA11y }),
    entry('FocusBuddy', ['An octopus that falls asleep in do-not-disturb mode.', 'أخطبوط ينام في وضع عدم الإزعاج.'], [toggle], `<FocusBuddy checked={focus} onChange={setFocus} />`, { keys: [['Space / Enter', 'Toggle', 'تبديل']], a11y: buddyA11y }),
    entry('RecorderBuddy', ['A pufferfish that puffs up while recording, with a running timer.', 'سمكة منتفخة تكبر أثناء التسجيل مع عدّاد وقت.'], [
      ['recording / defaultRecording', 'boolean', 'Controlled or not.', 'متحكَّم به أو لا.'], ['onChange', '(recording, seconds) => void', 'Start and pause.', 'البدء والإيقاف.'],
    ], `<RecorderBuddy onChange={(on, seconds) => (on ? start() : stop(seconds))} />`, { note: ['It is only the control. Use AudioRecorder to capture sound.', 'هذا زر التحكم فقط. استخدم AudioRecorder لالتقاط الصوت.'] }),
    entry('VoiceAssistant', ['Bars that breathe, listen, think and speak, with the transcript under them.', 'أعمدة تتنفس وتستمع وتفكر وتتكلم، والنص تحتها.'], [
      ['state / defaultState / onStateChange', "'idle' | 'listening' | 'thinking' | 'speaking'", 'Controlled or not.', 'متحكَّم به أو لا.'], ['level', 'number', 'Live input level, 0 to 1.', 'مستوى الصوت الحي من 0 إلى 1.'], ['transcript', 'string', 'What was heard or said.', 'ما سُمع أو قيل.'],
    ], `<VoiceAssistant state={state} level={mic} transcript={text} onStateChange={setState} />`, { a11y: ['State changes and the transcript are announced politely.', 'تُعلن الحالة والنص بهدوء.'] }),
    entry('AudioRecorder', ['Record, pause and finish, with a live waveform from the microphone.', 'تسجيل وإيقاف وإنهاء مع موجة حية من الميكروفون.'], [
      ['capture', 'boolean', 'Record the microphone. Off by default: interface only.', 'تسجيل الميكروفون. مطفأ افتراضياً: الواجهة فقط.'], ['onFinish', '({ audio, seconds }) => void', 'Gives you a Blob when capture is on.', 'يعطيك ملفاً صوتياً عند تفعيل capture.'], ['title / date', 'string / Date', 'Header.', 'العنوان والتاريخ.'],
    ], `<AudioRecorder capture title="Voice note"
  onFinish={({ audio, seconds }) => audio && upload(audio, seconds)} />`, { note: ['This demo does not touch your microphone: the waveform here is simulated.', 'هذه المعاينة لا تستخدم الميكروفون، والموجة هنا تجريبية.'] }),
    entry('DeviceStatus', ['A connected device with the battery of each part.', 'جهاز متصل مع بطارية كل جزء.'], [
      ['name / connected', 'string / boolean', 'Device and its state.', 'الجهاز وحالته.'], ['batteries', '{ label, level }[]', 'For example left, right and case.', 'مثل اليسار واليمين والعلبة.'], ['art', 'ReactNode', 'Replaces the earbuds drawing.', 'يستبدل رسم السماعات.'],
    ], `<DeviceStatus name="Layla’s earbuds" batteries={[{ label: 'Left', level: 86 }, { label: 'Case', level: 18 }]} />`),
    entry('LocationCard', ['A place with a small drawn map. No map service and no request.', 'مكان مع خريطة صغيرة مرسومة، دون خدمة خرائط ودون أي طلب.'], [
      ['city / detail', 'string', 'The text.', 'النصوص.'], ['href', 'string', 'Makes the card a link.', 'يجعل البطاقة رابطاً.'], ['map', 'ReactNode', 'Your own map picture.', 'صورة خريطتك الخاصة.'], ['seed', 'number', 'Varies the drawn streets.', 'يغيّر الشوارع المرسومة.'],
    ], `<LocationCard city="Aqaba" detail="Jordan" href="https://maps.example.com" />`, { note: ['The streets are a drawing, not the real city.', 'الشوارع رسم تزييني وليست المدينة الحقيقية.'] }),
    entry('ConnectionToggle', ['A Wi-Fi or Bluetooth row with network name, signal and switch.', 'صف واي فاي أو بلوتوث باسم الشبكة والإشارة ومفتاح.'], [
      ['label / network', 'string', 'Name and current network.', 'الاسم والشبكة الحالية.'], ['icon', "'wifi' | 'bluetooth' | …", 'Icon.', 'الأيقونة.'], ['strength / secured', '0–3 / boolean', 'Bars and lock.', 'الأعمدة والقفل.'], toggle,
    ], `<ConnectionToggle label="Wi-Fi" network="Harbour-5G" strength={3} secured checked={on} onChange={setOn} />`),
    entry('FlightTracker', ['Where the plane is between two airports, from the two times you pass.', 'موقع الطائرة بين مطارين حسب الوقتين اللذين تمررهما.'], [
      ['flight', 'string', 'Flight number.', 'رقم الرحلة.'], ['from / to', '{ code, city, time, timeZone? }', 'Departure and arrival.', 'المغادرة والوصول.'], ['delayed', 'boolean', 'Marks a delay.', 'يوضّح التأخير.'], ['now', 'Date', 'A fixed time, for tests.', 'وقت ثابت للاختبارات.'],
    ], `<FlightTracker flight="PL 204"
  from={{ code: 'AMM', city: 'Amman', time: departs, timeZone: 'Asia/Amman' }}
  to={{ code: 'LHR', city: 'London', time: lands, timeZone: 'Europe/London' }} />`, { note: ['It draws the times you give it; it does not fetch live flights.', 'يرسم الأوقات التي تعطيها له، ولا يجلب رحلات حقيقية.'] }),
    entry('RideSummary', ['Distance, time and average speed after a ride.', 'المسافة والوقت ومتوسط السرعة بعد الجولة.'], [
      ['distance / minutes', 'number', 'Kilometres and minutes; the speed is worked out.', 'كيلومترات ودقائق، والسرعة تُحسب.'], ['note', 'string', 'A line under the numbers.', 'سطر تحت الأرقام.'], ['art', 'ReactNode', 'Replaces the scooter.', 'يستبدل رسم السكوتر.'],
    ], `<RideSummary title="Evening ride" distance={7.4} minutes={26} />`),
    entry('AgendaWidget', ['Today’s tasks with a progress line; tap one to finish it.', 'مهام اليوم مع خط تقدم، والضغط على مهمة ينهيها.'], [['items', '{ id, title, time?, done? }[]', 'The tasks.', 'المهام.'], ['onChange', '(items) => void', 'The new list after a tap.', 'القائمة الجديدة بعد الضغط.']], `<AgendaWidget items={tasks} onChange={setTasks} />`, { keys: [['Space', 'Finish or reopen a task', 'إنهاء المهمة أو إعادتها']], a11y: ['Each row is a real checkbox.', 'كل صف مربع اختيار حقيقي.'] }),
    entry('CountdownCard', ['Days, hours and minutes to an event.', 'الأيام والساعات والدقائق حتى الموعد.'], [['title / detail', 'string / ReactNode', 'The event.', 'الحدث.'], ['date', 'Date', 'When it happens.', 'موعده.']], `<CountdownCard title="Launch day" date={new Date('2027-05-01T09:00')} />`, { a11y: ['Read as one sentence, not as a ticking list.', 'يُقرأ كجملة واحدة لا كقائمة تتغير.'] }),
  ],
);
