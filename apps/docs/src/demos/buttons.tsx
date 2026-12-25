import { useState } from 'react';
import { CopyButton, GlossyButton, KeycapButton, QuantityStepper, SlideToConfirm, TactileSwitch } from '@pelagic-ui/react';
import { BoldIcon, DownloadIcon, SearchIcon } from '@pelagic-ui/icons/react';
import { createDemoIsland, Output, Row, useT } from './shared';

function Glossy() {
  const { t } = useT();
  return (
    <>
      <GlossyButton arrow>{t('Start sailing', 'ابدأ الإبحار')}</GlossyButton>
      <GlossyButton variant="neutral">{t('See the map', 'شاهد الخريطة')}</GlossyButton>
      <GlossyButton variant="soft" icon={<DownloadIcon size={18} />}>{t('Download', 'تنزيل')}</GlossyButton>
      <GlossyButton variant="outline">{t('Compare', 'قارن')}</GlossyButton>
      <GlossyButton variant="ghost" arrow>{t('Learn more', 'اعرف المزيد')}</GlossyButton>
    </>
  );
}

function Keycap() {
  const { t } = useT();
  const [bold, setBold] = useState(true);
  return (
    <>
      <KeycapButton>{t('Publish', 'انشر')}</KeycapButton>
      <KeycapButton tone="soft">{t('Preview', 'معاينة')}</KeycapButton>
      <KeycapButton tone="neutral">{t('Cancel', 'إلغاء')}</KeycapButton>
      <KeycapButton tone="neutral" iconOnly aria-label={t('Search', 'بحث')}><SearchIcon size={18} /></KeycapButton>
      <KeycapButton tone="soft" iconOnly pressed={bold} onClick={() => setBold(!bold)} aria-label={t('Bold', 'غامق')}><BoldIcon size={18} /></KeycapButton>
    </>
  );
}

function Copy() {
  const { locale } = useT();
  return (
    <>
      <CopyButton locale={locale} value="npm i @pelagic-ui/react" showValue />
      <CopyButton locale={locale} value="PELAGIC-2026" />
      <CopyButton locale={locale} value="PELAGIC-2026" iconOnly />
    </>
  );
}

function Quantity() {
  const { t, locale } = useT();
  const [n, setN] = useState(2);
  return (
    <>
      <QuantityStepper locale={locale} label={t('Quantity of olive oil', 'كمية زيت الزيتون')} value={n} onChange={setN} min={1} max={12} />
      <QuantityStepper locale={locale} label={t('Quantity of dates', 'كمية التمر')} size="sm" defaultValue={1} min={1} max={5} onRemove={() => undefined} />
      <Output label={t('Total', 'المجموع')}>{(n * 6.5).toLocaleString(t('en-US', 'ar-JO'), { style: 'currency', currency: 'JOD' })}</Output>
    </>
  );
}

function Slide() {
  const { t, locale } = useT();
  const wait = () => new Promise((r) => setTimeout(r, 1200));
  return (
    <>
      <SlideToConfirm locale={locale} onConfirm={wait} resetAfter={2500} labels={{ label: t('Slide to pay', 'اسحب للدفع') }} />
      <SlideToConfirm locale={locale} tone="danger" onConfirm={wait} resetAfter={2500} labels={{ label: t('Slide to delete', 'اسحب للحذف') }} />
    </>
  );
}

function Tactile() {
  const { t } = useT();
  const [on, setOn] = useState(true);
  return (
    <>
      <TactileSwitch label={t('Deck lights', 'أضواء السطح')} checked={on} onChange={setOn} />
      <TactileSwitch size="lg" label={t('Autopilot', 'القيادة الآلية')} />
      <TactileSwitch label={t('Locked setting', 'إعداد مقفل')} defaultChecked disabled />
      <Row><Output label={t('Deck lights', 'أضواء السطح')}>{on ? t('on', 'تعمل') : t('off', 'مطفأة')}</Output></Row>
    </>
  );
}

export default createDemoIsland({ glossybutton: Glossy, keycapbutton: Keycap, copybutton: Copy, quantitystepper: Quantity, slidetoconfirm: Slide, tactileswitch: Tactile });
