import { category, entry } from './bilingual';

export const buttons = category(
  'buttons',
  'mouse',
  {
    nav: 'Buttons & toggles',
    title: 'React buttons — glossy, keycap, copy, stepper, slide to confirm',
    h1: 'Buttons & toggles',
    description: 'Accessible React buttons with live demos: glossy call to action, pressable keycap, copy to clipboard, quantity stepper, slide to confirm and a tactile switch.',
    intro: 'Buttons with a job. Each one works with a mouse, a finger, a keyboard and a screen reader, and takes its colors from your theme.',
  },
  {
    nav: 'الأزرار والمفاتيح',
    title: 'أزرار React — زر لامع ومفتاح لوحة ونسخ وعدّاد كمية وسحب للتأكيد',
    h1: 'الأزرار والمفاتيح',
    description: 'أزرار React سهلة الوصول مع معاينات حية: زر لامع، ومفتاح يُضغط، ونسخ إلى الحافظة، وعدّاد كمية، وسحب للتأكيد، ومفتاح تشغيل ملموس.',
    intro: 'أزرار لكل منها وظيفة. تعمل بالفأرة واللمس ولوحة المفاتيح وقارئ الشاشة، وتأخذ ألوانها من الثيم.',
  },
  [
    entry('GlossyButton', ['A raised call to action with a light edge on top and an arrow that grows on hover.', 'زر بارز بحافة مضيئة من الأعلى وسهم يطول عند المرور عليه.'], [
      ['variant', "'primary' | 'neutral' | 'soft' | 'outline' | 'ghost'", 'Visual weight.', 'الوزن البصري.'],
      ['arrow', 'boolean', 'Arrow after the label; it points the reading way in RTL.', 'سهم بعد النص، ويتبع اتجاه القراءة بالعربية.'],
      ['icon', 'ReactNode', 'Icon before the label.', 'أيقونة قبل النص.'],
      ['loading', 'boolean', 'Shows a spinner, keeps the width and blocks clicks.', 'يعرض مؤشر تحميل ويثبّت العرض ويمنع الضغط.'],
      ['size / block', "'sm' | 'md' | 'lg' / boolean", 'Height, and full width.', 'الارتفاع، والعرض الكامل.'],
    ], `<GlossyButton arrow onClick={start}>Start sailing</GlossyButton>
<GlossyButton variant="soft" loading={saving}>Save</GlossyButton>`, { a11y: ['A native button. While loading it is marked aria-busy.', 'زر أصلي، ويُعلَّم بـ aria-busy أثناء التحميل.'] }),
    entry('KeycapButton', ['A key with real depth: it sinks when pressed, and can stay down as a toggle.', 'مفتاح له عمق حقيقي: ينزل عند الضغط ويمكن أن يبقى مضغوطاً كمفتاح تبديل.'], [
      ['tone', "'solid' | 'soft' | 'neutral'", 'Color of the key.', 'لون المفتاح.'],
      ['iconOnly', 'boolean', 'Square key for one icon. Pass aria-label.', 'مفتاح مربع لأيقونة واحدة. مرّر aria-label.'],
      ['pressed', 'boolean', 'Turns it into a toggle that stays down.', 'يحوّله إلى مفتاح تبديل يبقى مضغوطاً.'],
      ['size', "'sm' | 'md' | 'lg'", 'Height.', 'الارتفاع.'],
    ], `<KeycapButton onClick={publish}>Publish</KeycapButton>
<KeycapButton iconOnly pressed={bold} onClick={toggleBold} aria-label="Bold"><Icon name="bold" /></KeycapButton>`, { a11y: ['With `pressed` it exposes aria-pressed.', 'مع pressed يعلن الحالة عبر aria-pressed.'] }),
    entry('CopyButton', ['Copies a value, turns into a tick and tells screen readers. It says so when the browser refuses.', 'ينسخ القيمة ويتحول إلى علامة صح ويخبر قارئ الشاشة، ويوضّح إن رفض المتصفح.'], [
      ['value', 'string', 'Text placed on the clipboard.', 'النص الذي يُنسخ.'],
      ['showValue', 'boolean', 'Show the value next to the button.', 'عرض القيمة بجانب الزر.'],
      ['iconOnly', 'boolean', 'Only the icon; the label becomes the accessible name.', 'الأيقونة فقط، ويصبح النص اسماً لقارئ الشاشة.'],
      ['resetAfter', 'number', 'Milliseconds before it returns to “Copy”. Default 2000.', 'المدة قبل العودة إلى «نسخ». الافتراضي 2000.'],
      ['onCopy', '(value) => void', 'Called after a successful copy.', 'تُستدعى بعد نجاح النسخ.'],
    ], `<CopyButton value="npm i @pelagic-ui/react" showValue />
<CopyButton value={coupon} iconOnly locale="ar" />`, { a11y: ['The result is announced through a polite live region.', 'تُعلن النتيجة عبر منطقة حية هادئة.'] }),
    entry('QuantityStepper', ['Minus, a number, plus. At the minimum, minus can become a remove button.', 'ناقص ورقم وزائد. وعند الحد الأدنى يمكن أن يصبح الناقص زر حذف.'], [
      ['label', 'string', 'Accessible name, e.g. “Quantity of dates”.', 'الاسم لقارئ الشاشة، مثل «كمية التمر».'],
      ['value / defaultValue / onChange', 'number', 'Controlled or not.', 'متحكَّم به أو لا.'],
      ['min / max / step', 'number', 'Limits and step size.', 'الحدود ومقدار الخطوة.'],
      ['onRemove', '() => void', 'At min, minus turns into a remove button.', 'عند الحد الأدنى يصبح الناقص زر حذف.'],
      ['name', 'string', 'Adds a hidden input for form posts.', 'يضيف حقلاً مخفياً لإرسال النموذج.'],
    ], `<QuantityStepper label="Quantity of dates" value={n} onChange={setN}
  min={1} max={12} onRemove={() => removeItem(id)} />`, { keys: [['Arrow Up / Arrow Down', 'One step', 'خطوة واحدة'], ['Home / End', 'Minimum / maximum', 'الأدنى / الأقصى']], a11y: ['The number is a spinbutton with its limits; the new value is read out.', 'الرقم spinbutton بحدوده، وتُقرأ القيمة الجديدة.'] }),
    entry('SlideToConfirm', ['For actions that must not happen by accident: drag the handle to the end, or hold an arrow key.', 'للأفعال التي لا يجب أن تحدث بالخطأ: اسحب المقبض إلى النهاية أو استخدم الأسهم.'], [
      ['onConfirm', '() => void | Promise', 'Runs at the end. A promise shows the pending state; a rejection slides back.', 'تعمل عند النهاية. الوعد يعرض الانتظار، والرفض يعيد المقبض.'],
      ['tone', "'primary' | 'success' | 'danger'", 'Color.', 'اللون.'],
      ['labels', 'Partial<SlideToConfirmLabels>', 'label, pending, done, error and help.', 'النص الأساسي والانتظار والتمام والخطأ والمساعدة.'],
      ['resetAfter', 'number', 'Go back to the start after success. 0 stays confirmed.', 'العودة للبداية بعد النجاح. 0 يبقيه مؤكداً.'],
    ], `<SlideToConfirm tone="danger" labels={{ label: 'Slide to delete' }}
  onConfirm={() => api.remove(id)} />`, { keys: [['Arrow Right / Arrow Left', 'Move the handle', 'تحريك المقبض'], ['End / Enter', 'Confirm', 'تأكيد']], a11y: ['The handle is a slider, so nobody is forced to drag (WCAG 2.5.7).', 'المقبض عنصر slider، فلا أحد مجبر على السحب (WCAG 2.5.7).'] }),
    entry('TactileSwitch', ['An on/off switch with a dimpled knob that rolls across.', 'مفتاح تشغيل بمقبض منقّط يتدحرج من جهة لأخرى.'], [
      ['label', 'string', 'Accessible name.', 'الاسم لقارئ الشاشة.'],
      ['checked / defaultChecked / onChange', 'boolean', 'Controlled or not.', 'متحكَّم به أو لا.'],
      ['size', "'md' | 'lg'", 'Size of the track.', 'حجم المسار.'],
      ['name', 'string', 'Adds a hidden input for form posts.', 'يضيف حقلاً مخفياً لإرسال النموذج.'],
    ], `<TactileSwitch label="Deck lights" checked={on} onChange={setOn} />`, { keys: [['Space / Enter', 'Toggle', 'تبديل']], a11y: ['role="switch" with aria-checked. The knob moves the other way in RTL.', 'role="switch" مع aria-checked، ويتحرك المقبض بالعكس بالعربية.'] }),
  ],
);
