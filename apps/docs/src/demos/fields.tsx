import { useState } from 'react';
import {
  CheckboxField,
  ContactForm,
  DateRangeCard,
  Dropdown,
  ForgotPasswordForm,
  LoginForm,
  NewsletterForm,
  OtpCard,
  PhoneInput,
  RadioCards,
  SearchInput,
  SignupForm,
  SwitchField,
  toast,
  type PhoneValue,
} from '@pelagic-ui/react';
import { BuildingIcon, ClockIcon, StarIcon, TagIcon, UserIcon, UsersIcon } from '@pelagic-ui/icons/react';
import { createDemoIsland, Output, useT } from './shared';

const wait = (ms = 900) => new Promise<void>((r) => setTimeout(r, ms));

function DropdownDemo() {
  const { t, locale } = useT();
  const [city, setCity] = useState<string | null>('aqaba');
  const cities = [
    { value: 'amman', label: t('Amman', 'عمّان'), description: t('Capital', 'العاصمة') },
    { value: 'aqaba', label: t('Aqaba', 'العقبة'), description: t('Red Sea coast', 'ساحل البحر الأحمر') },
    { value: 'irbid', label: t('Irbid', 'إربد'), description: t('North', 'الشمال') },
    { value: 'petra', label: t('Petra', 'البتراء'), description: t('Rose city', 'المدينة الوردية') },
    { value: 'salt', label: t('Salt', 'السلط'), description: t('Old town', 'البلدة القديمة'), disabled: true },
  ];
  return (
    <>
      <Dropdown locale={locale} label={t('City', 'المدينة')} options={cities} value={city} onChange={setCity} searchable clearable />
      <Dropdown
        locale={locale}
        variant="flush"
        aria-label={t('Sort by', 'ترتيب حسب')}
        prefix={t('Sort by', 'ترتيب حسب')}
        defaultValue="new"
        options={[
          { value: 'new', label: t('Newest', 'الأحدث'), icon: <ClockIcon size={16} /> },
          { value: 'top', label: t('Top rated', 'الأعلى تقييماً'), icon: <StarIcon size={16} /> },
          { value: 'low', label: t('Lowest price', 'الأقل سعراً'), icon: <TagIcon size={16} /> },
        ]}
      />
    </>
  );
}

function PhoneDemo() {
  const { t, locale } = useT();
  const [v, setV] = useState<PhoneValue | null>(null);
  return (
    <div className="demo-col" style={{ maxWidth: '24rem' }}>
      <PhoneInput locale={locale} label={t('Mobile number', 'رقم الهاتف')} hint={t('Try 0791234567', 'جرّب 0791234567')} onChange={setV} />
      <Output label="E.164"><bdi dir="ltr">{v?.e164 || '—'}</bdi></Output>
    </div>
  );
}

function SearchDemo() {
  const { t, locale } = useT();
  const [q, setQ] = useState('');
  const boats = [t('Sail boat', 'قارب شراعي'), t('Glass boat', 'قارب زجاجي'), t('Kayak', 'كاياك'), t('Paddle board', 'لوح تجديف')];
  const hits = boats.filter((b) => b.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="demo-col" style={{ maxWidth: '24rem' }}>
      <SearchInput locale={locale} hotkey="/" aria-label={t('Search boats', 'ابحث في القوارب')} placeholder={t('Search boats', 'ابحث في القوارب')} value={q} onChange={setQ} />
      <Output label={t('Found', 'النتائج')}>{hits.join(t(', ', '، ')) || t('nothing', 'لا شيء')}</Output>
    </div>
  );
}

function RadioDemo() {
  const { t } = useT();
  return (
    <div className="demo-col">
      <RadioCards
        label={t('Plan', 'الخطة')}
        orientation="horizontal"
        defaultValue="crew"
        options={[
          { value: 'solo', label: t('Solo', 'فردي'), description: t('One person, three projects', 'شخص واحد وثلاثة مشاريع'), icon: <UserIcon size={18} />, meta: t('Free', 'مجاني') },
          { value: 'crew', label: t('Crew', 'طاقم'), description: t('Up to ten people', 'حتى عشرة أشخاص'), icon: <UsersIcon size={18} />, meta: t('9 JD', '٩ د.أ') },
          { value: 'fleet', label: t('Fleet', 'أسطول'), description: t('Single sign-on and audit log', 'دخول موحّد وسجل تدقيق'), icon: <BuildingIcon size={18} />, meta: t('Custom', 'حسب الطلب') },
        ]}
      />
    </div>
  );
}

function CheckDemo() {
  const { t } = useT();
  const [on, setOn] = useState(false);
  return (
    <div className="demo-col" style={{ maxWidth: '26rem' }}>
      <CheckboxField label={t('Send me the trip report', 'أرسل لي تقرير الرحلة')} hint={t('One email after each trip.', 'رسالة واحدة بعد كل رحلة.')} defaultChecked />
      <CheckboxField label={t('I have read the safety rules', 'قرأت قواعد السلامة')} checked={on} onChange={(e) => setOn(e.target.checked)} error={on ? undefined : t('Needed before you board', 'مطلوب قبل الصعود')} />
    </div>
  );
}

function SwitchDemo() {
  const { t } = useT();
  return (
    <div className="demo-col" style={{ maxWidth: '26rem' }}>
      <SwitchField label={t('Weather alerts', 'تنبيهات الطقس')} hint={t('Wind above 20 knots', 'رياح فوق ٢٠ عقدة')} defaultChecked />
      <SwitchField label={t('Share my location', 'مشاركة موقعي')} hint={t('Only while a trip is running', 'أثناء الرحلة فقط')} />
    </div>
  );
}

function RangeDemo() {
  const { locale } = useT();
  return <DateRangeCard locale={locale} defaultValue={[new Date(2027, 2, 9), new Date(2027, 2, 14)]} onApply={() => undefined} />;
}

function Login() {
  const { t, locale } = useT();
  return (
    <LoginForm
      locale={locale}
      onForgot={() => toast(t('Opens your reset page', 'يفتح صفحة الاستعادة'))}
      onSubmit={async (v) => { await wait(); return v.password === 'pelagic' ? undefined : { password: t('For this demo the password is "pelagic"', 'كلمة المرور في هذه المعاينة هي pelagic') }; }}
    />
  );
}
function Signup() {
  const { locale } = useT();
  return <SignupForm locale={locale} onSubmit={() => wait()} />;
}
function Forgot() {
  const { t, locale } = useT();
  return <ForgotPasswordForm locale={locale} onSubmit={() => wait()} onBack={() => toast(t('Opens your sign-in page', 'يفتح صفحة الدخول'))} />;
}
function Contact() {
  const { locale } = useT();
  return <ContactForm locale={locale} onSubmit={() => wait()} maxLength={240} />;
}
function Newsletter() {
  const { locale } = useT();
  return <NewsletterForm locale={locale} onSubmit={() => wait()} />;
}
function Otp() {
  const { t, locale } = useT();
  return (
    <>
      <OtpCard locale={locale} destination="+962 79 ••• ••67" onVerify={async (c) => { await wait(600); return c === '123456'; }} footer={t('For this demo the code is 123456.', 'رمز هذه المعاينة هو 123456.')} />
      <OtpCard locale={locale} destination="layla@example.com" variant="underline" length={4} resendAfter={0} labels={{ title: t('Check your email', 'تفقّد بريدك') }} onVerify={async (c) => { await wait(600); return c === '1234'; }} footer={t('For this demo the code is 1234.', 'رمز هذه المعاينة هو 1234.')} />
    </>
  );
}

export default createDemoIsland({
  dropdown: DropdownDemo, phoneinput: PhoneDemo, searchinput: SearchDemo, radiocards: RadioDemo, checkboxfield: CheckDemo, switchfield: SwitchDemo, daterangecard: RangeDemo,
  loginform: Login, signupform: Signup, forgotpasswordform: Forgot, contactform: Contact, newsletterform: Newsletter, otpcard: Otp,
});
