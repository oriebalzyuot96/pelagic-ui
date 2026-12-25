import { useState, type ReactNode } from 'react';
import { AsciiBackground, BlossomBackground, Button, CarbonSpotlight, KoiPondBackground, MeadowBackground, PaperPlanesBackground, PixelFadeBackground, Slider, SnowfallBackground, SunriseBackground } from '@pelagic-ui/react';
import { createDemoIsland, useT } from './shared';

function Hero({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <><p style={{ margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', fontWeight: 700, lineHeight: 1.2 }}>{title}</p><p style={{ margin: '0.5rem 0 0', maxWidth: '28rem' }}>{text}</p>{children}</>;
}
type Scene = typeof SnowfallBackground;
const make = (S: Scene, en: [string, string], ar: [string, string]) => function SceneDemo() {
  const { t, locale } = useT();
  const [title, text] = t(en, ar);
  return <div className="demo-wide"><S locale={locale}><Hero title={title} text={text} /></S></div>;
};
function Pixel() {
  const { t, locale } = useT();
  return <div className="demo-wide"><PixelFadeBackground locale={locale} from="bottom"><Hero title={t('Built one square at a time', 'مبنيّ مربعاً مربعاً')} text={t('Pixels thin out as they climb.', 'تخفّ المربعات كلما ارتفعت.')} /></PixelFadeBackground></div>;
}
function Carbon() {
  const { t } = useT();
  return <div className="demo-wide"><CarbonSpotlight><Hero title={t('Under one light', 'تحت ضوء واحد')} text={t('Always dark, whatever the page theme is.', 'داكن دائماً مهما كان ثيم الصفحة.')}><Button variant="primary" style={{ marginTop: '1rem' }}>{t('Pre-order', 'اطلب مسبقاً')}</Button></Hero></CarbonSpotlight></div>;
}
function Sunrise() {
  const { t } = useT();
  const [sun, setSun] = useState(60);
  return (
    <div className="demo-col">
      <SunriseBackground sun={sun / 100}><Hero title={t('Good morning', 'صباح الخير')} text={t('Raise the sun with the slider.', 'ارفع الشمس بشريط التمرير.')} /></SunriseBackground>
      <Slider label={t('Sun height', 'ارتفاع الشمس')} min={0} max={100} value={sun} onChange={setSun} />
    </div>
  );
}

export default createDemoIsland({
  snowfallbackground: make(SnowfallBackground, ['Quiet snow', 'Flakes drift around your pointer.'], ['ثلج هادئ', 'تتحرك الندف حول المؤشر.']),
  blossombackground: make(BlossomBackground, ['Spring is early', 'Petals fall and turn in the breeze.'], ['ربيع مبكر', 'بتلات تتساقط وتدور مع النسيم.']),
  meadowbackground: make(MeadowBackground, ['Open the garden', 'Grass sways, butterflies visit.'], ['افتح الحديقة', 'العشب يتمايل والفراشات تزور.']),
  koipondbackground: make(KoiPondBackground, ['Slow water', 'The koi come to look at your pointer.'], ['ماء هادئ', 'تأتي أسماك الكوي لترى المؤشر.']),
  paperplanesbackground: make(PaperPlanesBackground, ['Send it far', 'Paper planes on long, easy loops.'], ['أرسلها بعيداً', 'طائرات ورقية بمسارات طويلة هادئة.']),
  asciibackground: make(AsciiBackground, ['Made of letters', 'Waves drawn with plain characters.'], ['من حروف', 'أمواج مرسومة برموز بسيطة.']),
  pixelfadebackground: Pixel, carbonspotlight: Carbon, sunrisebackground: Sunrise,
});
