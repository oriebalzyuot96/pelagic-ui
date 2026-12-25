// Behaviour of the kit components: buttons, fields, form blocks, widgets, cards, frames and backgrounds.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AgendaWidget, AnalogClock, AnnotatedText, AudioRecorder, AvatarStack, BatteryBuddy, BluetoothBuddy, BrowserFrame, CalendarTile, CarbonSpotlight, ChatNotification, CheckboxField, CommandBar, Compass,
  ConnectionToggle, ContactForm, ContributionGraph, CopyButton, CountdownCard, DateRangeCard, DigitalClock, Dock, Dropdown, FlightTracker, ForgotPasswordForm, formatPhone, GlossyButton, IncomingCall, InputOtp,
  JournalCard, KeycapButton, LoginForm, NewsletterForm, NotepadCard, NotificationBanner, NotificationCenter, OtpCard, PHONE_COUNTRIES, PhoneFrame, PhoneInput, PlayerFrame, PolaroidFrame, ProfileCard,
  QuantityStepper, RadioCards, ReceiptCard, RecorderBuddy, RepoCard, ResourceLinks, RideSummary, SearchInput, SelectionFrame, SignupForm, SlideToConfirm, SnowfallBackground, SocialPost, StreakCalendar,
  SunriseBackground, SwitchField, TactileSwitch, Textarea, TextLoader, UserMenu, VoiceAssistant,
} from '../index';

const user = () => userEvent.setup();

describe('buttons', () => {
  it('GlossyButton blocks clicks while loading', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<GlossyButton onClick={onClick}>Save</GlossyButton>);
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b).toHaveAttribute('type', 'button');
    await user().click(b);
    rerender(<GlossyButton onClick={onClick} loading>Save</GlossyButton>);
    await user().click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('KeycapButton is a plain button, or a toggle when pressed is set', () => {
    const { rerender } = render(<KeycapButton>Go</KeycapButton>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    rerender(<KeycapButton pressed>Go</KeycapButton>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('CopyButton copies, announces, and reports a refusal', async () => {
    const u = user();
    const write = vi.spyOn(navigator.clipboard, 'writeText');
    const onCopy = vi.fn();
    render(<CopyButton value="npm i" onCopy={onCopy} />);
    await u.click(screen.getByRole('button'));
    expect(write).toHaveBeenCalledWith('npm i');
    expect(onCopy).toHaveBeenCalledWith('npm i');
    expect(screen.getByRole('status')).toHaveTextContent(/copied/i);
    write.mockRejectedValueOnce(new Error('denied'));
    document.execCommand = () => false;
    await u.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent(/^copied/i));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('QuantityStepper keeps to its limits and turns minus into remove', async () => {
    const u = user();
    const onChange = vi.fn();
    const onRemove = vi.fn();
    render(<QuantityStepper label="Quantity" min={1} max={3} defaultValue={2} onChange={onChange} onRemove={onRemove} name="q" />);
    const spin = screen.getByRole('spinbutton', { name: 'Quantity' });
    spin.focus();
    await u.keyboard('{ArrowUp}{ArrowUp}');
    expect(spin).toHaveAttribute('aria-valuenow', '3');
    await u.keyboard('{Home}');
    expect(spin).toHaveAttribute('aria-valuenow', '1');
    expect(document.querySelector('input[name=q]')).toHaveValue('1');
    await u.click(screen.getAllByRole('button')[0]!);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('SlideToConfirm confirms from the keyboard and slides back when the action fails', async () => {
    const u = user();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('no')).mockResolvedValue(undefined);
    render(<SlideToConfirm onConfirm={onConfirm} />);
    const s = screen.getByRole('slider');
    s.focus();
    await u.keyboard('{End}');
    if (!onConfirm.mock.calls.length) await u.keyboard('{Enter}');
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '0'));
  });

  it('TactileSwitch toggles with Space and posts its name while on', async () => {
    const onChange = vi.fn();
    render(<TactileSwitch label="Lights" onChange={onChange} name="lights" />);
    const s = screen.getByRole('switch', { name: 'Lights' });
    s.focus();
    await user().keyboard(' ');
    expect(s).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith(true);
    expect(document.querySelector('input[name=lights]')).toBeInTheDocument();
  });
});

describe('fields', () => {
  const options = [{ value: 'a', label: 'Amman' }, { value: 'q', label: 'Aqaba' }, { value: 's', label: 'Salt', disabled: true }, { value: 'i', label: 'Irbid', keywords: 'north' }];

  it('Dropdown opens, skips disabled options, picks and closes with the keyboard', async () => {
    const u = user();
    const onChange = vi.fn();
    render(<Dropdown label="City" options={options} onChange={onChange} name="city" />);
    const box = screen.getByRole('combobox', { name: /City/ });
    expect(box).toHaveAttribute('aria-expanded', 'false');
    box.focus();
    await u.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await u.keyboard('{End}{ArrowUp}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('q', expect.objectContaining({ label: 'Aqaba' }));
    expect(box).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('input[name=city]')).toHaveValue('q');
  });

  it('Dropdown filters by label and keywords, and clears', async () => {
    const u = user();
    const onChange = vi.fn();
    const { container } = render(<Dropdown label="City" options={options} searchable clearable defaultValue="a" onChange={onChange} />);
    await u.click(container.querySelector<HTMLElement>('.pl-select-trigger')!);
    await u.keyboard('north');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option')).toHaveTextContent('Irbid');
    await u.keyboard('{Escape}');
    await u.click(container.querySelector<HTMLElement>('.pl-dd__clear')!);
    expect(onChange).toHaveBeenLastCalledWith(null, null);
  });

  it('PhoneInput groups digits and gives E.164, from local, pasted and Arabic-Indic input', async () => {
    const onChange = vi.fn();
    render(<PhoneInput label="Mobile" defaultCountry="JO" onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '0791234567' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ e164: '+962791234567', complete: true }));
    fireEvent.change(input, { target: { value: '٠٧٩١٢٣٤٥٦٧' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ e164: '+962791234567' }));
    fireEvent.change(input, { target: { value: '+962 79 123' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ digits: '79123', complete: false }));
    const jo = PHONE_COUNTRIES.find((c) => c.code === 'JO')!;
    expect(formatPhone('791234567', jo).replace(/\s/g, '')).toBe('791234567');
    expect(formatPhone('791234567', jo)).toMatch(/\s/);
  });

  it('SearchInput searches on Enter, clears on Escape, and the hotkey does not steal typing', async () => {
    const u = user();
    const onSearch = vi.fn();
    render(<><input aria-label="Other" /><SearchInput aria-label="Search" hotkey="/" onSearch={onSearch} /></>);
    const s = screen.getByRole('searchbox');
    await u.click(screen.getByLabelText('Other'));
    await u.keyboard('/');
    expect(screen.getByLabelText('Other')).toHaveValue('/');
    screen.getByLabelText('Other').blur();
    await u.keyboard('/');
    expect(s).toHaveFocus();
    await u.keyboard('reef{Enter}');
    expect(onSearch).toHaveBeenCalledWith('reef');
    await u.keyboard('{Escape}');
    expect(s).toHaveValue('');
  });

  it('RadioCards is a group of real radios', async () => {
    const onChange = vi.fn();
    render(<RadioCards label="Plan" options={[{ value: 's', label: 'Solo' }, { value: 'c', label: 'Crew' }]} onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Plan' })).toBeInTheDocument();
    await user().click(screen.getByRole('radio', { name: /Crew/ }));
    expect(onChange).toHaveBeenCalledWith('c');
    expect(screen.getByRole('radio', { name: /Crew/ })).toBeChecked();
  });

  it('CheckboxField and SwitchField wire hint and error', async () => {
    render(<><CheckboxField label="Terms" error="Needed" /><SwitchField label="Alerts" hint="Wind" name="alerts" /></>);
    const c = screen.getByRole('checkbox', { name: 'Terms' });
    expect(c).toHaveAttribute('aria-invalid', 'true');
    expect(c).toHaveAccessibleDescription(/Needed/);
    await user().click(screen.getByText('Alerts'));
    expect(screen.getByRole('switch', { name: 'Alerts' })).toHaveAttribute('aria-checked', 'true');
  });

  it('DateRangeCard counts nights and applies the range', async () => {
    const onApply = vi.fn();
    render(<DateRangeCard defaultValue={[new Date(2027, 2, 9), new Date(2027, 2, 14)]} onApply={onApply} />);
    expect(screen.getByText(/5 nights/)).toBeInTheDocument();
    await user().click(screen.getByRole('button', { name: 'Apply' }));
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it('Textarea count, InputOtp underline and Dock labels', () => {
    const { container } = render(
      <>
        <Textarea label="Bio" showCount maxLength={30} defaultValue="hello" />
        <InputOtp label="Code" variant="underline" />
        <Dock model={[{ label: 'Mail', icon: 'M' }, { label: 'Maps', icon: 'P' }]} active="Maps" showLabels />
      </>,
    );
    expect(screen.getByText('5 / 30')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Bio'), { target: { value: 'twelve chars' } });
    expect(screen.getByText('18 characters left')).toBeInTheDocument();
    expect(container.querySelector('.pl-otp-field--underline')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maps' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Mail' })).not.toHaveAttribute('aria-current');
  });
});

describe('form blocks', () => {
  it('LoginForm focuses the first mistake, shows server errors and confirms', async () => {
    const u = user();
    const onSubmit = vi.fn().mockResolvedValueOnce({ password: 'Wrong password' }).mockResolvedValue(undefined);
    render(<LoginForm onSubmit={onSubmit} />);
    await u.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(onSubmit).not.toHaveBeenCalled();
    const email = screen.getByRole('textbox', { name: /email/i });
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    await u.type(email, 'layla@example.com');
    await u.type(document.querySelector<HTMLInputElement>('input[autocomplete="current-password"]')!, 'secret');
    await u.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Wrong password')).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith({ email: 'layla@example.com', password: 'secret', remember: false });
    await u.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('You are signed in')).toBeInTheDocument();
  });

  it('a thrown submit shows a general error and lets people try again', async () => {
    const u = user();
    render(<NewsletterForm onSubmit={() => Promise.reject(new Error('offline'))} />);
    await u.type(screen.getByRole('textbox'), 'a@b.co');
    await u.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect((await screen.findByRole('alert')).textContent).not.toBe('');
    expect(screen.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
  });

  it('SignupForm checks strength, match and terms', async () => {
    const u = user();
    const onSubmit = vi.fn();
    render(<SignupForm onSubmit={onSubmit} />);
    await u.type(screen.getByRole('textbox', { name: /full name/i }), 'Layla');
    await u.type(screen.getByRole('textbox', { name: /email/i }), 'layla@example.com');
    const [pass, confirm] = [...document.querySelectorAll<HTMLInputElement>('input[autocomplete="new-password"]')];
    await u.type(pass!, 'Reef-2027-blue');
    await u.type(confirm!, 'Reef-2027-blu');
    await u.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText('The passwords do not match')).toBeInTheDocument();
    expect(screen.getByText('Accept the terms to continue')).toBeInTheDocument();
    await u.type(confirm!, 'e');
    await u.click(screen.getByRole('checkbox'));
    await u.click(screen.getByRole('button', { name: 'Create account' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Layla', terms: true }));
    expect(await screen.findByText('Account created')).toBeInTheDocument();
  });

  it('ContactForm enforces a minimum and drops bot posts silently', async () => {
    const u = user();
    const onSubmit = vi.fn();
    const { container } = render(<ContactForm onSubmit={onSubmit} />);
    await u.type(screen.getByRole('textbox', { name: /^name/i }), 'Omar');
    await u.type(screen.getByRole('textbox', { name: /email/i }), 'omar@example.com');
    const msg = screen.getByRole('textbox', { name: /message/i });
    await u.type(msg, 'Hi');
    await u.click(screen.getByRole('button', { name: 'Send message' }));
    expect(onSubmit).not.toHaveBeenCalled();
    await u.type(msg, ', is the boat free on Friday?');
    fireEvent.change(container.querySelector<HTMLInputElement>('.pl-formcard__trap input')!, { target: { value: 'bot' } });
    await u.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('Message sent')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('ForgotPasswordForm never reveals whether the account exists', async () => {
    const u = user();
    render(<ForgotPasswordForm onSubmit={() => undefined} />);
    await u.type(screen.getByRole('textbox'), 'who@example.com');
    await u.click(screen.getByRole('button', { name: 'Send the link' }));
    expect(await screen.findByText(/If .*who@example.com.* has an account/)).toBeInTheDocument();
  });

  it('OtpCard verifies when full and reports a wrong code', async () => {
    const u = user();
    const onVerify = vi.fn(async (c: string) => c === '1234');
    render(<OtpCard destination="+962 79" length={4} onVerify={onVerify} />);
    const cells = screen.getAllByRole('textbox');
    await u.click(cells[0]!);
    await u.keyboard('1111');
    await waitFor(() => expect(onVerify).toHaveBeenCalledWith('1111'));
    expect(await screen.findByText(/That code is not right/)).toBeInTheDocument();
  });
});

describe('widgets', () => {
  const noon = new Date(2027, 2, 9, 12, 30);

  it('clocks and tiles say the time in words', () => {
    render(<><AnalogClock value={noon} label="Amman" /><DigitalClock value={noon} /><CalendarTile value={noon} locale="ar" /></>);
    expect(screen.getByRole('img', { name: /Amman.*12:30/ })).toBeInTheDocument();
    expect(document.querySelector('.pl-dclock')).toHaveTextContent('12:30');
    expect(document.querySelector('.pl-caltile')).toHaveTextContent('٩');
  });

  it('StreakCalendar counts the run that ends today', () => {
    render(<StreakCalendar activeDates={[7, 8, 9, 3].map((d) => new Date(2027, 2, d))} month={noon} today={noon} />);
    expect(document.querySelector('.pl-streak__count')).toHaveTextContent('3');
    expect(document.querySelectorAll('[data-on]')).toHaveLength(4);
  });

  it('Compass writes the heading, wrapping past 360', () => {
    render(<Compass heading={405} />);
    expect(document.querySelector('.pl-compass__read')).toHaveTextContent('45° North-east');
  });

  it('buddies are one switch with a text state', async () => {
    render(<><BluetoothBuddy deviceName="Speaker" /><BatteryBuddy level={12} /></>);
    const s = screen.getByRole('switch');
    await user().click(s);
    expect(s).toHaveAttribute('aria-checked', 'true');
    expect(s).toHaveTextContent('Speaker');
    expect(document.querySelector('.pl-buddy--low')).toHaveTextContent('12');
  });

  it('RecorderBuddy counts while recording', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<RecorderBuddy onChange={onChange} />);
    fireEvent.click(screen.getByRole('button'));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole('button')).toHaveTextContent('0:03');
    fireEvent.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenLastCalledWith(false, 3);
    vi.useRealTimers();
  });

  it('AudioRecorder never opens the microphone unless capture is on', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    const u = user();
    const { unmount } = render(<AudioRecorder />);
    await u.click(document.querySelector<HTMLElement>('.pl-recorder__main')!);
    expect(getUserMedia).not.toHaveBeenCalled();
    unmount();
    render(<AudioRecorder capture />);
    await u.click(document.querySelector<HTMLElement>('.pl-recorder__main')!);
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
  });

  it('FlightTracker and RideSummary do the sums', () => {
    const t = (h: number, m = 0) => new Date(Date.UTC(2027, 2, 9, h, m));
    render(<><FlightTracker flight="PL 204" from={{ code: 'AMM', city: 'Amman', time: t(9), timeZone: 'Asia/Amman' }} to={{ code: 'LHR', city: 'London', time: t(13), timeZone: 'Europe/London' }} now={t(11)} /><RideSummary title="Ride" distance={10} minutes={30} /></>);
    const flight = document.querySelector<HTMLElement>('.pl-flight')!;
    expect(flight).toHaveTextContent('12:00');
    expect(flight.innerHTML).toMatch(/--pl-p:\s*0\.5/);
    expect(document.querySelector('.pl-ride')).toHaveTextContent('20');
  });

  it('AgendaWidget, CountdownCard, ConnectionToggle and VoiceAssistant', async () => {
    const onChange = vi.fn();
    render(
      <>
        <AgendaWidget items={[{ id: 'a', title: 'Fuel' }]} onChange={onChange} />
        <CountdownCard title="Trip" date={new Date(2027, 2, 11, 14, 35)} now={noon} />
        <ConnectionToggle label="Wi-Fi" network="Harbour" />
        <VoiceAssistant state="speaking" transcript="High tide at nine" />
      </>,
    );
    await user().click(screen.getByRole('checkbox', { name: /Fuel/ }));
    expect(onChange).toHaveBeenCalledWith([{ id: 'a', title: 'Fuel', done: true }]);
    const parts = [...document.querySelectorAll('.pl-countdown__part strong')].map((n) => n.textContent);
    expect(parts.map(Number)).toEqual([2, 2, 5]);
    await user().click(screen.getByRole('switch', { name: /Wi-Fi/ }));
    expect(screen.getByText('Harbour')).toBeInTheDocument();
    expect(screen.getByText('High tide at nine')).toBeInTheDocument();
  });
});

describe('cards', () => {
  it('NotificationBanner announces, acts and dismisses', async () => {
    const onDismiss = vi.fn();
    const join = vi.fn();
    render(<NotificationBanner title="Dive soon" kind="calendar" actions={[{ label: 'Join', onClick: join }]} onDismiss={onDismiss}>Pier 4</NotificationBanner>);
    expect(screen.getByRole('status')).toHaveTextContent('Dive soon');
    await user().click(screen.getByRole('button', { name: 'Join' }));
    expect(join).toHaveBeenCalled();
    await user().click(screen.getAllByRole('button').slice(-1)[0]!);
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
  });

  it('IncomingCall never takes focus; ChatNotification says someone is typing', async () => {
    const onDecline = vi.fn();
    render(<><IncomingCall name="Layla" onDecline={onDecline} /><ChatNotification name="Omar" typing>{null}</ChatNotification></>);
    expect(document.body).toHaveFocus();
    await user().click(screen.getByRole('button', { name: 'Decline' }));
    expect(onDecline).toHaveBeenCalled();
    expect(screen.getByText('is typing')).toBeInTheDocument();
  });

  it('NotificationCenter puts the unread count in the bell name and marks as read', async () => {
    const u = user();
    render(<NotificationCenter items={[{ id: '1', title: 'One' }, { id: '2', title: 'Two', read: true }]} />);
    const bell = screen.getByRole('button', { name: /1 unread/ });
    await u.click(bell);
    await u.click(await screen.findByRole('button', { name: /One/ }));
    expect(document.querySelector('.pl-bell__count')).toBeNull();
  });

  it('SocialPost counts your own like once and colors tags', async () => {
    const onAction = vi.fn();
    render(<SocialPost author={{ name: 'Layla' }} text="Reef #aqaba" likes={9} onAction={onAction} />);
    const like = screen.getByRole('button', { name: /like/i, pressed: false });
    await user().click(like);
    expect(onAction).toHaveBeenCalledWith('like', true);
    expect(like).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('.pl-post')).toHaveTextContent('10');
    expect(document.querySelector('.pl-post__tag')).toHaveTextContent('#aqaba');
  });

  it('ProfileCard follows and RepoCard adds your star to the count', async () => {
    const u = user();
    render(<><ProfileCard layout="social" name="Omar" stats={[{ label: 'Followers', value: 12840 }]} /><RepoCard owner="harbour" name="tide" stars={99} /></>);
    const follow = screen.getByRole('button', { name: /follow/i });
    await u.click(follow);
    expect(follow).toHaveTextContent(/following/i);
    expect(document.querySelector('.pl-profile')).toHaveTextContent(/12\.8K/i);
    await u.click(screen.getByRole('button', { name: /star/i }));
    expect(document.querySelector('.pl-repo__meta')).toHaveTextContent('100');
  });

  it('ReceiptCard adds up items and tax', () => {
    render(<ReceiptCard merchant="Café" currency="USD" taxRate={0.1} items={[{ name: 'Tea', price: 2, quantity: 2 }, { name: 'Cake', price: 6 }]} />);
    const rows = screen.getAllByRole('row').map((r) => r.textContent).slice(-3);
    expect(rows[0]).toContain('$10.00');
    expect(rows[1]).toContain('$1.00');
    expect(rows[2]).toContain('$11.00');
  });

  it('JournalCard saves after a pause and says when it fails', async () => {
    vi.useFakeTimers();
    const onSave = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    render(<JournalCard onSave={onSave} saveDelay={500} />);
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'two' } });
    fireEvent.change(box, { target: { value: 'two words' } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveAttribute('data-status', 'failed');
    fireEvent.change(box, { target: { value: 'two words more' } });
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(screen.getByRole('status')).toHaveAttribute('data-status', 'saved');
    vi.useRealTimers();
  });

  it('CommandBar ranks prefix matches first and runs on Enter', async () => {
    const u = user();
    const onSelect = vi.fn();
    render(<CommandBar items={[{ id: '1', label: 'Remap keys' }, { id: '2', label: 'Map' }, { id: '3', label: 'Help' }]} onSelect={onSelect} />);
    const box = screen.getByRole('combobox');
    await u.type(box, 'map');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Map', 'Remap keys']);
    await u.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
    await u.keyboard('zzz');
    expect(screen.getByRole('status')).toHaveTextContent(/zzz/);
    await u.keyboard('{Escape}');
    expect(box).toHaveValue('');
  });

  it('NotepadCard, ResourceLinks, AvatarStack, UserMenu, TextLoader, ContributionGraph', async () => {
    const u = user();
    const onTasks = vi.fn();
    const out = vi.fn();
    render(
      <>
        <NotepadCard title="Trip" tasks={[{ id: 'a', label: 'Pack' }]} onTasksChange={onTasks} />
        <ResourceLinks title="Links" newTab items={[{ name: 'MDN', href: 'https://developer.mozilla.org/en-US/' }]} />
        <AvatarStack people={[{ name: 'A B' }, { name: 'C D' }]} max={1} total={48} />
        <UserMenu name="Layla" model={[{ label: 'Sign out', command: out }]} />
        <TextLoader text="Reading" />
        <ContributionGraph data={[{ date: new Date(2027, 0, 5), count: 3 }, { date: new Date(2026, 0, 5), count: 9 }]} />
      </>,
    );
    await u.click(screen.getByRole('checkbox', { name: 'Pack' }));
    expect(onTasks).toHaveBeenCalledWith([{ id: 'a', label: 'Pack', done: true }]);
    const link = screen.getByRole('link', { name: /MDN.*new tab/ });
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(link).toHaveTextContent('developer.mozilla.org');
    expect(screen.getByText('+47')).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: /Layla/ }));
    await u.click(await screen.findByRole('menuitem', { name: 'Sign out' }));
    expect(out).toHaveBeenCalled();
    expect(screen.getByRole('region', { name: /3 .*2027/ })).toBeInTheDocument();
  });
});

describe('frames', () => {
  it('frames are decoration around real content', async () => {
    const onNext = vi.fn();
    render(
      <>
        <PhoneFrame><button type="button">Inside</button></PhoneFrame>
        <PlayerFrame onNext={onNext} />
        <BrowserFrame url="example.com" chrome="dark">Page</BrowserFrame>
        <PolaroidFrame caption="First day"><img alt="Sea" src="data:," /></PolaroidFrame>
        <SelectionFrame handles="plus" badge="2 × 2">x</SelectionFrame>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Inside' })).toBeInTheDocument();
    await user().click(screen.getByRole('button', { name: 'Next' }));
    expect(onNext).toHaveBeenCalled();
    expect(document.querySelector('.pl-browser')?.closest('[data-theme]') ?? document.querySelector('.pl-browser [data-theme]')).toHaveAttribute('data-theme', 'dark');
    expect(within(screen.getByRole('figure')).getByText('First day')).toBeInTheDocument();
    expect(document.querySelectorAll('.pl-selection__h')).toHaveLength(4);
  });

  it('AnnotatedText keeps the words and hides the ink', () => {
    render(<AnnotatedText variant="strike" as="del">old price</AnnotatedText>);
    expect(screen.getByText('old price').closest('del')).toBeInTheDocument();
    expect(document.querySelector('.pl-annot__ink')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('backgrounds', () => {
  beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('a scene can be paused and hides its canvas', async () => {
    render(<SnowfallBackground locale="ar"><h2>Snow</h2></SnowfallBackground>);
    expect(document.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    const b = screen.getByRole('button');
    const before = b.getAttribute('aria-label') ?? b.textContent;
    await user().click(b);
    expect(b.getAttribute('aria-label') ?? b.textContent).not.toBe(before);
    expect(screen.getByRole('heading', { name: 'Snow' })).toBeInTheDocument();
  });

  it('CarbonSpotlight is always dark and SunriseBackground clamps the sun', () => {
    render(<><CarbonSpotlight>Night</CarbonSpotlight><SunriseBackground sun={4}>Day</SunriseBackground></>);
    expect(document.querySelector('.pl-carbon')).toHaveAttribute('data-theme', 'dark');
    expect(document.querySelector<HTMLElement>('.pl-sunrise')!.style.getPropertyValue('--pl-sun')).toBe('1');
  });
});

describe('list props', () => {
  it('ticks survive a parent re-render with an equal new array, and new contents replace them', async () => {
    const list = () => [{ id: 'a', title: 'Fuel the boat' }];
    const { rerender } = render(<AgendaWidget items={list()} />);
    const box = () => screen.getByRole('checkbox', { name: /Fuel the boat/ });
    await user().click(box());
    rerender(<AgendaWidget items={list()} />);
    expect(box()).toBeChecked();
    rerender(<AgendaWidget items={[{ id: 'a', title: 'Fuel the boat', time: '08:00' }]} />);
    expect(box()).not.toBeChecked();
  });

  it('NotepadCard settles when it has no tasks', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<NotepadCard title="Note" quote="Slow is smooth" />);
    await new Promise((r) => setTimeout(r, 50));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
