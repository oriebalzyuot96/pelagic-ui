import { category, entry } from './bilingual';

type P = [string, string, string, string];
const device: P[] = [
  ['children', 'ReactNode', 'Anything: a live component, an image or a video.', 'أي شيء: مكوّن حي أو صورة أو فيديو.'],
  ['finish', "'graphite' | 'silver' | 'sand' | 'sky' | 'mint' | 'rose' | 'plum'", 'Color of the body.', 'لون الهيكل.'],
  ['visibleRatio', 'number', '0 to 1: crop the bottom with a soft edge.', 'من 0 إلى 1: قص الأسفل بحافة ناعمة.'],
  ['width / label', 'CSS width / string', 'Size, and a description for pictures.', 'الحجم، ووصف للصور.'],
];
const a11y: [string, string] = ['The frame is decoration; screen readers go straight to the content.', 'الإطار للزينة، وقارئ الشاشة يصل إلى المحتوى مباشرة.'];

export const frames = category(
  'frames',
  'desktop',
  {
    nav: 'Frames & marks',
    title: 'React device frames — phone, laptop, watch, browser, polaroid',
    h1: 'Frames & marks',
    description: 'React frames with live demos: phone, tablet, laptop, watch, music player, browser window, ticket, polaroid, selection box and hand-drawn text annotations.',
    intro: 'Show your work inside something. The frames are drawn in CSS, so they stay sharp at any size, and what is inside keeps working.',
  },
  {
    nav: 'الإطارات والعلامات',
    title: 'إطارات أجهزة React — هاتف ولابتوب وساعة ومتصفح وبولارويد',
    h1: 'الإطارات والعلامات',
    description: 'إطارات React مع معاينات حية: هاتف وجهاز لوحي ولابتوب وساعة ومشغّل موسيقى ونافذة متصفح وتذكرة وبولارويد ومربع تحديد وعلامات مرسومة على النص.',
    intro: 'اعرض عملك داخل إطار. الإطارات مرسومة بـ CSS فتبقى حادة بأي حجم، وما بداخلها يبقى يعمل.',
  },
  [
    entry('PhoneFrame', ['A phone around live content.', 'هاتف حول محتوى حي.'], [...device, ['cutout', "'pill' | 'dot' | 'none'", 'Camera cut-out.', 'شكل فتحة الكاميرا.']], `<PhoneFrame finish="mint" visibleRatio={0.7}>
  <YourApp />
</PhoneFrame>`, { a11y }),
    entry('TabletFrame', ['A tablet, upright or on its side.', 'جهاز لوحي عمودي أو أفقي.'], [...device, ['landscape', 'boolean', 'Turn it on its side.', 'وضع أفقي.']], `<TabletFrame landscape label="Trip planner"><img src="/planner.png" alt="" /></TabletFrame>`, { a11y }),
    entry('LaptopFrame', ['A laptop with a 16:10 screen.', 'لابتوب بشاشة 16:10.'], device, `<LaptopFrame finish="silver"><Dashboard /></LaptopFrame>`, { a11y }),
    entry('WatchFrame', ['A watch with a strap and a crown.', 'ساعة بسوار وتاج.'], device, `<WatchFrame finish="sky"><Steps /></WatchFrame>`, { a11y }),
    entry('PlayerFrame', ['A pocket music player with a wheel that works.', 'مشغّل موسيقى صغير بعجلة تعمل.'], [...device.slice(0, 2), ['onPlay / onNext / onPrevious / onMenu', '() => void', 'The four buttons.', 'الأزرار الأربعة.'], ['labels', 'object', 'Names of the buttons.', 'أسماء الأزرار.']], `<PlayerFrame onPlay={toggle} onNext={next} onPrevious={previous}><Song /></PlayerFrame>`, { a11y: ['Four real, named buttons.', 'أربعة أزرار حقيقية لها أسماء.'] }),
    entry('BrowserFrame', ['A browser window with an address, tabs and a light, dark or clear bar.', 'نافذة متصفح بعنوان وتبويبات وشريط فاتح أو داكن أو شفاف.'], [['url / tabs', 'string / string[]', 'Address and tab names.', 'العنوان وأسماء التبويبات.'], ['chrome', "'auto' | 'light' | 'dark' | 'clear'", 'auto follows the page theme.', 'auto يتبع ثيم الصفحة.'], ['fade', 'boolean', 'Fade the bottom out.', 'تلاشي الأسفل.']], `<BrowserFrame url="example.com/trips" tabs={['Trips', 'Prices']}><Page /></BrowserFrame>`, { a11y }),
    entry('TicketFrame', ['A frame with round bites along the edge, like a stamp or a ticket.', 'إطار بحواف مقضومة مثل الطابع أو التذكرة.'], [['notch', 'number', 'Size of a bite in pixels.', 'حجم الفتحة بالبكسل.'], ['color', 'string', 'Any CSS color.', 'أي لون CSS.'], ['padding', 'number', 'Space around the content.', 'المسافة حول المحتوى.']], `<TicketFrame notch={16}><img src="/reef.jpg" alt="Reef" /></TicketFrame>`),
    entry('PolaroidFrame', ['An instant photo with a caption, a tilt and an optional sticky note.', 'صورة فورية مع تعليق وميلان وملاحظة لاصقة اختيارية.'], [['caption', 'ReactNode', 'Text under the photo.', 'النص تحت الصورة.'], ['variant', "'soft' | 'hard'", 'Lifted print, or a crisp offset shadow.', 'ظل ناعم أو ظل حاد مزاح.'], ['tilt', 'number', 'Degrees.', 'الميلان بالدرجات.'], ['note', '{ title, body, footer }', 'A clipped note.', 'ملاحظة مثبتة.']], `<PolaroidFrame tilt={-3} caption="First day" note={{ title: 'Print this one' }}>
  <img src="/day-1.jpg" alt="Calm sea" />
</PolaroidFrame>`, { a11y: ['A figure with a caption. It straightens on hover.', 'عنصر figure مع تعليق، ويعتدل عند المرور عليه.'] }),
    entry('SelectionFrame', ['The selection box of a design tool, with handles or corner pluses.', 'مربع التحديد في أدوات التصميم بمقابض أو علامات زائد.'], [['handles', "'square' | 'round' | 'plus'", 'Style of the handles.', 'شكل المقابض.'], ['lineColor / handleColor', 'string', 'Any CSS color.', 'أي لون CSS.'], ['badge', 'ReactNode', 'For example the size.', 'مثل المقاس.']], `<SelectionFrame badge="240 × 160"><img src="/reef.jpg" alt="Reef" /></SelectionFrame>`, { a11y }),
    entry('AnnotatedText', ['Eight hand-drawn marks for words: underline, wave, highlight, circle, box, strike, bracket and arrow.', 'ثماني علامات مرسومة باليد على الكلمات: خط وموجة وتظليل ودائرة ومربع وشطب وقوس وسهم.'], [['variant', "'underline' | 'wavy' | 'highlight' | 'circle' | 'box' | 'strike' | 'bracket' | 'arrow'", 'The mark.', 'العلامة.'], ['color', 'string', 'Ink color.', 'لون الحبر.'], ['note', 'ReactNode', 'A handwritten remark.', 'ملاحظة بخط اليد.'], ['animate', 'boolean', 'Draw it in. Default true.', 'رسمها تدريجياً. مفعّل افتراضياً.'], ['as', "'span' | 'mark' | 'del' | 'em' | 'strong'", 'Meaning for screen readers.', 'المعنى لقارئ الشاشة.']], `We build <AnnotatedText variant="highlight" as="mark">small boats</AnnotatedText>
in <AnnotatedText variant="circle">Aqaba</AnnotatedText>.`, { a11y: ['Use `as` when the mark means something, such as a removed word.', 'استخدم as عندما يكون للعلامة معنى، مثل كلمة محذوفة.'] }),
  ],
);
