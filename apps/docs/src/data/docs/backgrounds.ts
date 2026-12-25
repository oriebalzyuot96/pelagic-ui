import { category, entry } from './bilingual';

const base = [
  ['children', 'ReactNode', 'Your content, on top.', 'المحتوى فوق الخلفية.'],
  ['density / speed', 'number', '0.25 to 2.', 'من 0.25 إلى 2.'],
  ['interactive', 'boolean', 'React to the pointer. Default true.', 'التفاعل مع المؤشر. مفعّل افتراضياً.'],
  ['veil', 'boolean', 'Soft glow behind the content that keeps text readable.', 'توهج ناعم خلف المحتوى يحافظ على وضوح النص.'],
  ['pauseButton', 'boolean', 'Pause / play button. Default true.', 'زر إيقاف وتشغيل. مفعّل افتراضياً.'],
] as [string, string, string, string][];
const scene = (name: string, en: string, ar: string, extra: typeof base = []) =>
  entry(name, [en, ar], [...extra, ...base], `<${name}${extra.length ? ' from="bottom"' : ''}>\n  <h1>Your headline</h1>\n</${name}>`, {
    a11y: ['The canvas is hidden from screen readers. It stops off screen and in background tabs, and shows one still frame under reduced motion.', 'اللوحة مخفية عن قارئ الشاشة، وتتوقف خارج الشاشة وفي التبويبات الخلفية، وتعرض إطاراً ثابتاً عند تقليل الحركة.'],
  });

export const backgrounds = category(
  'backgrounds',
  'image',
  {
    nav: 'Animated backgrounds',
    title: 'React animated backgrounds — snow, koi pond, meadow, ASCII, sunrise',
    h1: 'Animated backgrounds',
    description: 'Themed animated backgrounds for React heroes: snowfall, blossom, meadow, koi pond, paper planes, ASCII waves, pixels, carbon spotlight and sunrise, with a pause button.',
    intro: 'Living backgrounds for a hero section. They are drawn in code, with no images or videos to load, and they recolor with your theme.',
    callout: 'Every moving scene has a pause button and stops for people who prefer less motion.',
  },
  {
    nav: 'خلفيات متحركة',
    title: 'خلفيات React متحركة — ثلج وبركة كوي وحديقة ورموز وشروق',
    h1: 'خلفيات متحركة',
    description: 'خلفيات متحركة بألوان الثيم لواجهات React: ثلج وأزهار وحديقة وبركة كوي وطائرات ورقية ورموز وبكسل وكربون وشروق، مع زر إيقاف.',
    intro: 'خلفيات حية لقسم البداية. تُرسم بالكود دون صور أو فيديو، وتتغير ألوانها مع الثيم.',
    callout: 'لكل مشهد متحرك زر إيقاف، ويتوقف لمن يفضّل حركة أقل.',
  },
  [
    scene('SnowfallBackground', 'Snow in three depths that drifts around the pointer.', 'ثلج بثلاث طبقات عمق ينساب حول المؤشر.'),
    scene('BlossomBackground', 'Petals that fall, turn and catch the breeze.', 'بتلات تتساقط وتدور مع النسيم.'),
    scene('MeadowBackground', 'Swaying grass, flowers and butterflies.', 'عشب يتمايل وأزهار وفراشات.'),
    scene('KoiPondBackground', 'Koi that swim between lily pads and come to the pointer.', 'أسماك كوي تسبح بين أوراق الزنبق وتقترب من المؤشر.'),
    scene('PaperPlanesBackground', 'Paper planes on long loops with dotted trails.', 'طائرات ورقية بمسارات طويلة وخطوط منقّطة.'),
    scene('AsciiBackground', 'Waves drawn with plain characters.', 'أمواج مرسومة برموز بسيطة.'),
    scene('PixelFadeBackground', 'Twinkling squares that thin out from one edge.', 'مربعات تومض وتخف ابتداءً من حافة واحدة.', [['from', "'top' | 'bottom' | 'left' | 'right'", 'The edge the pixels grow from.', 'الحافة التي تبدأ منها المربعات.']]),
    entry('CarbonSpotlight', ['Woven carbon under one overhead light. Always dark; components inside switch to the dark theme.', 'نسيج كربون تحت ضوء علوي واحد. داكن دائماً، وتتحول المكونات داخله إلى الثيم الداكن.'], [
      ['children', 'ReactNode', 'Your content.', 'المحتوى.'],
      ['as', 'ElementType', "Element to render. Default 'section'.", 'العنصر المستخدم. الافتراضي section.'],
    ], `<CarbonSpotlight>
  <h1>Under one light</h1>
</CarbonSpotlight>`, { a11y: ['Static: no motion at all.', 'ثابتة دون أي حركة.'] }),
    entry('SunriseBackground', ['A layered dawn sky with a sun you can raise, for example with scroll or time of day.', 'سماء فجر بطبقات وشمس يمكنك رفعها، مثلاً مع التمرير أو وقت اليوم.'], [
      ['sun', 'number', '0 is below the horizon, 1 is fully up.', '0 تحت الأفق و1 في الأعلى.'],
      ['children', 'ReactNode', 'Your content.', 'المحتوى.'],
    ], `<SunriseBackground sun={0.6}>
  <h1>Good morning</h1>
</SunriseBackground>`, { a11y: ['It only moves when `sun` changes, and not under reduced motion.', 'تتحرك فقط عند تغيّر sun، ولا تتحرك عند تقليل الحركة.'] }),
  ],
);
