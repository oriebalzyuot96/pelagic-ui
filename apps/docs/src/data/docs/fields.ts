import { category, entry } from './bilingual';

const formProps = [
  ['title / description / logo / footer', 'ReactNode', 'Replace any part around the fields.', 'استبدل أي جزء حول الحقول.'],
  ['labels', 'object', 'Override any text.', 'غيّر أي نص.'],
  ['headingLevel', '2 | 3 | 4', 'Heading level of the title.', 'مستوى عنوان النموذج.'],
] as [string, string, string, string][];

export const fields = category(
  'fields',
  'edit',
  {
    nav: 'Fields & form blocks',
    title: 'React form blocks — login, signup, contact, OTP, phone, dropdown',
    h1: 'Fields & form blocks',
    description: 'Accessible React fields and complete forms with live demos: searchable dropdown, phone number, search, radio cards, date range, sign in, sign up, contact, newsletter and OTP.',
    intro: 'Custom fields, and whole forms that already validate, focus the first mistake, show progress and confirm at the end. You write only onSubmit.',
    callout: 'Return nothing from onSubmit for success, a string for a general error, or { field: message } to mark a field.',
  },
  {
    nav: 'الحقول والنماذج',
    title: 'نماذج React جاهزة — دخول وتسجيل وتواصل ورمز تحقق وهاتف وقائمة منسدلة',
    h1: 'الحقول والنماذج الجاهزة',
    description: 'حقول ونماذج React كاملة وسهلة الوصول مع معاينات حية: قائمة منسدلة بالبحث، ورقم هاتف، وبطاقات اختيار، ومدى تواريخ، ودخول، وتسجيل، وتواصل، ورمز تحقق.',
    intro: 'حقول بتصميم خاص، ونماذج كاملة تتحقق من الإدخال وتنقل التركيز إلى أول خطأ وتعرض التقدم وتؤكد النتيجة. تكتب أنت onSubmit فقط.',
    callout: 'لا تُرجع شيئاً من onSubmit عند النجاح، أو أرجع نصاً لخطأ عام، أو { field: message } لتحديد حقل.',
  },
  [
    entry('Dropdown', ['A fully styled select with icons, descriptions, optional search and a flush style for sort bars.', 'قائمة اختيار بتصميم كامل: أيقونات ووصف وبحث اختياري وشكل ملتصق لأشرطة الترتيب.'], [
      ['options', '{ value, label, description?, icon?, disabled?, keywords? }[]', 'The list.', 'عناصر القائمة.'],
      ['value / defaultValue / onChange', 'string | null', 'Controlled or not.', 'متحكَّم به أو لا.'],
      ['searchable', 'boolean', 'Adds a filter box at the top.', 'يضيف صندوق بحث في الأعلى.'],
      ['clearable', 'boolean', 'Adds a clear button.', 'يضيف زر مسح.'],
      ['variant / prefix', "'default' | 'flush' / string", 'Join the list to the trigger; text before the value.', 'لصق القائمة بالزر، ونص قبل القيمة.'],
      ['name', 'string', 'Adds a hidden input for form posts.', 'يضيف حقلاً مخفياً لإرسال النموذج.'],
    ], `<Dropdown label="City" options={cities} value={city} onChange={setCity} searchable clearable />
<Dropdown variant="flush" prefix="Sort by" aria-label="Sort by" options={sorts} defaultValue="new" />`, { keys: [['Arrow Down / Enter', 'Open the list', 'فتح القائمة'], ['Arrow Up / Arrow Down', 'Move', 'التنقل'], ['Home / End', 'First / last', 'الأول / الأخير'], ['A–Z', 'Jump to a matching option', 'القفز إلى خيار مطابق'], ['Escape', 'Close', 'إغلاق']], a11y: ['Combobox and listbox pattern; focus stays on the control and the active option is announced.', 'نمط combobox مع listbox، ويبقى التركيز على الحقل ويُعلن الخيار النشط.'] }),
    entry('PhoneInput', ['Country code and number in one field. It groups digits as you type and gives you the E.164 value.', 'رمز الدولة والرقم في حقل واحد. يجمّع الأرقام أثناء الكتابة ويعطيك القيمة بصيغة E.164.'], [
      ['onChange', '({ country, digits, e164, complete }) => void', 'Everything you need to store and validate.', 'كل ما تحتاجه للحفظ والتحقق.'],
      ['defaultCountry', 'string', 'ISO code, e.g. "JO".', 'رمز الدولة مثل "JO".'],
      ['countries', 'PhoneCountry[]', 'Your own list. Default: PHONE_COUNTRIES.', 'قائمتك الخاصة. الافتراضي PHONE_COUNTRIES.'],
      ['label / hint / error', 'string', 'Linked label and messages.', 'التسمية والرسائل المرتبطة.'],
    ], `<PhoneInput label="Mobile number" defaultCountry="JO" name="phone"
  onChange={({ e164, complete }) => setPhone(complete ? e164 : '')} />`, { a11y: ['Arabic-Indic digits and pasted international numbers are understood. The number always reads left to right.', 'يفهم الأرقام العربية والأرقام الدولية الملصقة، ويُقرأ الرقم دائماً من اليسار.'], note: ['Checks the length of the mobile format, not whether the number exists.', 'يتحقق من طول الرقم فقط، لا من وجوده فعلاً.'] }),
    entry('SearchInput', ['A search field with a clear button, a loading state and an optional one-key shortcut.', 'حقل بحث بزر مسح وحالة تحميل واختصار من مفتاح واحد.'], [
      ['value / defaultValue / onChange', 'string', 'Controlled or not.', 'متحكَّم به أو لا.'],
      ['onSearch', '(value) => void', 'Called on Enter.', 'تُستدعى عند Enter.'],
      ['hotkey', 'string', 'Focus from anywhere, e.g. "/".', 'التركيز من أي مكان، مثل "/".'],
      ['loading / size', "boolean / 'sm' | 'md' | 'lg'", 'Spinner and height.', 'مؤشر التحميل والارتفاع.'],
    ], `<SearchInput placeholder="Search boats" aria-label="Search boats" hotkey="/" onSearch={find} />`, { keys: [['/', 'Focus the field (when hotkey is set)', 'التركيز على الحقل (عند ضبط hotkey)'], ['Escape', 'Clear', 'مسح']], a11y: ['The shortcut is ignored while you type in another field.', 'يُتجاهل الاختصار أثناء الكتابة في حقل آخر.'] }),
    entry('RadioCards', ['Pick one from cards with an icon, a description and a price.', 'اختيار واحد من بطاقات فيها أيقونة ووصف وسعر.'], [
      ['label / hideLabel', 'string / boolean', 'Group label.', 'تسمية المجموعة.'],
      ['options', '{ value, label, description?, icon?, meta?, disabled? }[]', 'The cards.', 'البطاقات.'],
      ['orientation', "'vertical' | 'horizontal'", 'Horizontal cards wrap when they run out of room.', 'البطاقات الأفقية تلتف عند ضيق المساحة.'],
      ['value / defaultValue / onChange', 'string', 'Controlled or not.', 'متحكَّم به أو لا.'],
    ], `<RadioCards label="Plan" orientation="horizontal" options={plans} value={plan} onChange={setPlan} />`, { keys: [['Arrow keys', 'Choose the next or previous card', 'اختيار البطاقة التالية أو السابقة']], a11y: ['Real radio inputs in a fieldset, so forms and screen readers treat them as usual.', 'أزرار راديو حقيقية داخل fieldset، فتتعامل معها النماذج وقارئات الشاشة كالمعتاد.'] }),
    entry('CheckboxField', ['A checkbox with help text and an error message wired to it.', 'مربع اختيار مع نص مساعد ورسالة خطأ مرتبطين به.'], [
      ['label', 'ReactNode', 'Clickable text; may contain links.', 'نص قابل للضغط، ويمكن أن يحوي روابط.'],
      ['hint / error', 'ReactNode', 'Help and error under the box.', 'المساعدة والخطأ أسفل المربع.'],
      ['...input props', 'InputHTMLAttributes', 'name, checked, onChange, required…', 'name وchecked وonChange وrequired…'],
    ], `<CheckboxField label="I accept the terms" name="terms" error={errors.terms} />`, { a11y: ['The error sets aria-invalid and is read with the label.', 'الخطأ يضبط aria-invalid ويُقرأ مع التسمية.'] }),
    entry('SwitchField', ['A settings row: text on one side, switch on the other. The whole text is clickable.', 'صف إعدادات: النص في جهة والمفتاح في الأخرى، والنص كله قابل للضغط.'], [
      ['label / hint / error', 'string / ReactNode', 'Text of the row.', 'نصوص الصف.'],
      ['checked / defaultChecked / onChange', 'boolean', 'Controlled or not.', 'متحكَّم به أو لا.'],
      ['name', 'string', 'Adds a hidden input while on.', 'يضيف حقلاً مخفياً أثناء التشغيل.'],
    ], `<SwitchField label="Weather alerts" hint="Wind above 20 knots" checked={on} onChange={setOn} />`, { keys: [['Space / Enter', 'Toggle', 'تبديل']] }),
    entry('DateRangeCard', ['A calendar card for a start and an end date, with the number of nights.', 'بطاقة تقويم لتاريخ بداية ونهاية مع عدد الليالي.'], [
      ['value / defaultValue / onChange', '[Date | null, Date | null]', 'The range.', 'المدى.'],
      ['onApply', '(range) => void', 'Adds an Apply button.', 'يضيف زر تطبيق.'],
      ['minDate / maxDate / disabledDates / disabledDays', 'Date / Date[] / number[]', 'What can be picked.', 'ما يمكن اختياره.'],
    ], `<DateRangeCard minDate={new Date()} onApply={([from, to]) => search(from, to)} />`, { keys: [['Arrow keys', 'Move by day and week', 'التنقل بالأيام والأسابيع'], ['Page Up / Page Down', 'Previous / next month', 'الشهر السابق / التالي'], ['Enter', 'Pick', 'اختيار']] }),
    entry('LoginForm', ['Email, password, remember me and forgot password.', 'بريد وكلمة مرور وتذكّرني ونسيت كلمة المرور.'], [
      ['onSubmit', '({ email, password, remember }) => result', 'Your sign-in call.', 'طلب الدخول الخاص بك.'],
      ['onForgot', '() => void', 'Shows “Forgot password?”.', 'يعرض «نسيت كلمة المرور؟».'],
      ['providers', 'ReactNode', 'Other ways to sign in.', 'طرق دخول أخرى.'],
      ...formProps,
    ], `<LoginForm onForgot={goToReset}
  onSubmit={async ({ email, password }) => {
    const ok = await signIn(email, password);
    if (!ok) return { password: 'Wrong email or password' };
  }} />`, { a11y: ['The first invalid field gets focus; autocomplete lets password managers fill it in.', 'ينتقل التركيز إلى أول حقل خاطئ، ويعمل مع مدير كلمات المرور.'] }),
    entry('SignupForm', ['Name, email, password with live rules, confirmation and terms.', 'الاسم والبريد وكلمة مرور بقواعد حية وتأكيدها والشروط.'], [
      ['onSubmit', '({ name, email, password, confirm, terms }) => result', 'Your sign-up call.', 'طلب التسجيل الخاص بك.'],
      ['terms', 'ReactNode', 'Your sentence, with links.', 'جملة الشروط مع الروابط.'],
      ['providers', 'ReactNode', 'Other ways to sign up.', 'طرق تسجيل أخرى.'],
      ...formProps,
    ], `<SignupForm terms={<>I agree to the <a href="/terms">terms</a></>} onSubmit={createAccount} />`),
    entry('ForgotPasswordForm', ['Asks for the email, then shows what to do next.', 'يطلب البريد ثم يوضّح الخطوة التالية.'], [
      ['onSubmit', '({ email }) => result', 'Send the reset link.', 'إرسال رابط الاستعادة.'],
      ['onBack', '() => void', 'Shows “Back to sign in”.', 'يعرض «العودة إلى الدخول».'],
      ...formProps,
    ], `<ForgotPasswordForm onSubmit={({ email }) => sendReset(email)} onBack={goToLogin} />`, { note: ['The success text never says whether the account exists.', 'رسالة النجاح لا تكشف إن كان الحساب موجوداً.'] }),
    entry('ContactForm', ['Name, email and a message with a character count and a hidden trap for bots.', 'الاسم والبريد ورسالة مع عدّاد أحرف وفخ مخفي للبرامج الآلية.'], [
      ['onSubmit', '({ name, email, message }) => result', 'Send the message.', 'إرسال الرسالة.'],
      ['minLength / maxLength', 'number', 'Length of the message.', 'طول الرسالة.'],
      ...formProps,
    ], `<ContactForm maxLength={500} onSubmit={(values) => post('/api/contact', values)} />`),
    entry('NewsletterForm', ['One field and one button that turn into a thank-you.', 'حقل واحد وزر واحد يتحولان إلى رسالة شكر.'], [
      ['onSubmit', '({ email }) => result', 'Subscribe the address.', 'الاشتراك بالبريد.'],
      ...formProps,
    ], `<NewsletterForm title="Monthly notes" onSubmit={({ email }) => subscribe(email)} />`),
    entry('OtpCard', ['Enter a code from a message: it checks by itself, shakes on a mistake and counts down to a new code.', 'إدخال رمز من رسالة: يتحقق تلقائياً ويهتز عند الخطأ ويعدّ حتى طلب رمز جديد.'], [
      ['destination', 'string', 'Where the code went.', 'أين أُرسل الرمز.'],
      ['length / variant', "number / 'boxed' | 'underline'", 'Digits and style.', 'عدد الخانات والشكل.'],
      ['onVerify', '(code) => boolean | Promise<boolean>', 'Resolve to false for a wrong code.', 'أرجع false عند خطأ الرمز.'],
      ['onResend / resendAfter', '() => void / number', 'New code and its wait in seconds.', 'رمز جديد ومدة الانتظار بالثواني.'],
      ...formProps,
    ], `<OtpCard destination="+962 79 ••• ••67" onVerify={(code) => api.verify(code)} onResend={api.resend} />`, { a11y: ['Each box says “Digit 2 of 6”; phones can fill the code from the SMS.', 'كل خانة تُقرأ «الخانة ٢ من ٦»، ويمكن للهاتف تعبئة الرمز من الرسالة.'] }),
  ],
);
