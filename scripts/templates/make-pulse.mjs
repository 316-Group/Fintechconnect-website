// Writes the Pulse app template: public/templates/digital-banking/pulse.json and public/templates/index.json.
// Edit the components and pages below, then run `npm run templates:build` from the client folder.
// The JSON files are generated: changes made to them by hand are lost on the next run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The client folder (two levels up from this script), unless another is passed. */
const client = process.argv[2] ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* ───────────── node helpers ───────────── */
const clean = (object) => Object.fromEntries(Object.entries(object).filter(([, v]) => v !== undefined));
const F = (style = {}, ...children) => clean({
  type: 'frame',
  style: Object.keys(style).length ? style : undefined,
  children: children.length ? children.flat() : undefined,
});
const R = (style = {}, ...children) => F({ dir: 'row', ...style }, ...children);
const T = (slot, text, style, label) => clean({ type: 'text', slot, label, text, style });
const I = (icon, size, color, style) => clean({ type: 'icon', icon: icon.includes(':') ? icon : `hugeicons:${icon}`, size, color, style });
const IMG = (src, size, style, alt) => clean({ type: 'image', src, size, alt, style });
const tap = (node, page) => ({ ...node, tap: page });
const named = (node, name) => ({ name, ...node });
const slotted = (node, colorSlot, colorLabel) => ({ ...node, colorSlot, colorLabel });
const center = { align: 'center', justify: 'center' };
const emoji = (name) => `iconify:fluent-emoji:${name}`;

const circle = (size, bg, ...children) => F({ w: size, h: size, radius: 'full', bg, ...center }, ...children);
const tile = (size, bg, ...children) => F({ w: size, h: size, radius: 'tile', bg, ...center }, ...children);
const iconButton = (icon, { size = 30, bg = '$surface', color = '$text', dot = false } = {}) => circle(size, bg,
  I(icon, Math.round(size * 0.48), color),
  dot ? F({ abs: { top: 6, right: 7 }, w: 6, h: 6, radius: 'full', bg: '$accent', border: { w: 1.5, color: bg } }) : []);
const userAvatar = (size = 30) => circle(size, '$primary', I('user', Math.round(size * 0.5), '$onPrimary'));
const brandGradient = { angle: 135, stops: ['$primary', '$primaryLight'] };
const glow = { x: 0, y: 10, blur: 24, color: '$primary@0.32' };
const soft = { x: 0, y: 4, blur: 14, color: '$shadow' };
const deco = [
  F({ abs: { top: -36, right: -30 }, w: 120, h: 120, radius: 'full', bg: '#FFFFFF1A' }),
  F({ abs: { bottom: -50, right: 50 }, w: 110, h: 110, radius: 'full', bg: '#FFFFFF12' }),
];
const sectionTitle = (slot, text, link, linkSlot = 'link', page) => R({ justify: 'between' },
  T(slot, text, { size: 13, weight: 700 }, 'Section title'),
  link ? (page ? tap(F({}, T(linkSlot, link, { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')), page)
    : T(linkSlot, link, { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')) : []);
const mastercard = R({},
  F({ w: 11, h: 11, radius: 'full', bg: '#EB001B' }),
  F({ w: 11, h: 11, radius: 'full', bg: '#F79E1B', m: [0, 0, 0, -5], opacity: 0.92 }));
const slideButton = (slot, label, page) => tap(named(R({
  h: 50, p: [5, 14, 5, 5], gap: 10, radius: 'button', bg: { angle: 90, stops: ['$primary', '$primaryLight'] }, shadow: glow,
},
  tile(40, '$accent', I('arrow-right-01', 18, '$onAccent')),
  T(slot, label, { size: 12, weight: 700, color: '$onPrimary', w: 'fill', ta: 'center' }, 'Slide button'),
  I('lock', 14, '$onPrimary', { opacity: 0.7 })), 'Slide to transfer'), page);
const backHeader = (back) => R({ gap: 8, p: [4, 0, 0, 0] },
  tap(F({ w: 22, h: 30, justify: 'center' }, I('arrow-left-01', 17, '$text')), back),
  T('title', 'Transfer Action', { size: 14, weight: 700, w: 'fill' }, 'Title'),
  userAvatar(28));

/* Helpers for the sign-in, alerts, profile, savings and bills screens. */
const toggle = (on = true, color = '$accent') => ({ type: 'toggle', on, color });
const chevron = I('arrow-right-01', 13, '$muted');
const tag = (slot, text, bg, color, label) => F({ p: [2, 6], radius: 'chip', bg, shrink: 0 },
  T(slot, text, { size: 7.5, weight: 800, ls: 0.4, color, nowrap: true }, label));
const caption = (slot, text, color, label) => T(slot, text, { size: 8.5, weight: 700, ls: 0.6, color, nowrap: true }, label);
const filterChip = (slot, text, label, icon, iconColor) => R({ h: 28, gap: 4, p: [0, 12], radius: 'button', bg: '$surface', shrink: 0 },
  icon ? I(icon, 11, iconColor) : [],
  T(slot, text, { size: 9.5, weight: 600, nowrap: true }, label));
const countBadge = (slot, text, bg, color) => F({ w: 18, h: 18, radius: 'full', bg, ...center },
  T(slot, text, { size: 9, weight: 800, color }, 'Count'));
const field = (icon, slot, text, label, trail) => R({ h: 42, p: [0, 14], gap: 9, radius: 'field', bg: '$surface', shadow: soft },
  I(icon, 14, '$muted'),
  T(slot, text, { size: 10, color: '$muted', w: 'fill', ellipsis: true }, label),
  trail ?? []);
const outlineButton = (slot, text, lead, label, style = {}) => R({
  h: 42, gap: 8, justify: 'center', radius: 'button', bg: '$surface', border: { w: 1, color: '$border' }, ...style,
}, lead, T(slot, text, { size: 10.5, weight: 600, nowrap: true }, label));

const alertCard = (n, { lead, chip, time, title, amount, amountColor = '$text', text, extra, flag = false }) => F({
  bg: '$surface', radius: 'card', p: 12, shadow: soft, clip: true,
},
  flag ? F({ abs: { top: 14, bottom: 14, left: 0 }, w: 3, radius: [0, 3, 3, 0], bg: '$accent' }) : [],
  R({ gap: 10, align: 'start' },
    lead,
    F({ w: 'fill', gap: 4 },
      R({ justify: 'between', gap: 6 },
        chip,
        time ? T(`time${n}`, time, { size: 8, color: '$muted', nowrap: true }, `Alert ${n} time`) : []),
      R({ justify: 'between', gap: 6 },
        T(`title${n}`, title, { size: 11.5, weight: 700, ellipsis: true }, `Alert ${n} title`),
        amount ? T(`amount${n}`, amount, { size: 11.5, weight: 800, color: amountColor, nowrap: true }, `Alert ${n} amount`) : []),
      T(`text${n}`, text, { size: 9, color: '$muted', lh: 1.4 }, `Alert ${n} text`),
      extra ?? [])));

const settingsRow = (n, icon, title, sub, trail = [chevron]) => R({ gap: 10, p: [8, 0] },
  tile(34, '$surfaceAlt', I(icon, 15, '$text')),
  F({ w: 'fill', gap: 2 },
    T(`row${n}`, title, { size: 11, weight: 700, ellipsis: true }, `Row ${n} title`),
    T(`row${n}Sub`, sub, { size: 8.5, color: '$muted', ellipsis: true }, `Row ${n} subtitle`)),
  trail);
const settingsGroup = (title, tagText, rows) => F({ gap: 8 },
  R({ justify: 'between', p: [0, 2] },
    T('title', title, { size: 13, weight: 700 }, 'Section title'),
    tagText ? caption('tag', tagText, '$muted', 'Section tag') : []),
  F({ bg: '$surface', radius: 'card', p: [4, 12], shadow: soft }, rows));

/** A savings goal; `fill` is the progress bar's width in px (the track is 272px wide). */
const goal = (n, { lead, title, after, sub, pct, pctBg, pctColor, bar, fill, saved, target }) => F({
  bg: '$surface', radius: 'card', p: 12, gap: 9, shadow: soft,
},
  R({ gap: 10 },
    lead,
    F({ w: 'fill', gap: 3 },
      R({ gap: 4 },
        T(`goal${n}`, title, { size: 11, weight: 700, ellipsis: true }, `Goal ${n} name`),
        after ?? []),
      sub),
    F({ p: [3, 8], radius: 'chip', bg: pctBg, shrink: 0 },
      T(`goal${n}Pct`, pct, { size: 8.5, weight: 800, color: pctColor }, `Goal ${n} percent`))),
  F({ h: 7, radius: 'full', bg: '$track' },
    F({ w: fill, h: 7, radius: 'full', bg: bar })),
  R({ justify: 'between' },
    R({ gap: 3, align: 'baseline' },
      T(`goal${n}Saved`, saved, { size: 10, weight: 800 }, `Goal ${n} saved`),
      T(`goal${n}SavedLabel`, 'saved', { size: 8.5, color: '$muted' }, `Goal ${n} saved label`)),
    T(`goal${n}Target`, target, { size: 8.5, color: '$muted' }, `Goal ${n} target`)));

const bill = (n, { icon, bg, color, name, flagged = false, due, dueColor, amount }) => R({
  bg: '$surface', radius: 'card', p: 12, gap: 10, shadow: soft,
},
  tile(38, bg, I(icon, 17, color)),
  F({ w: 'fill', gap: 4 },
    R({ gap: 4 },
      T(`bill${n}`, name, { size: 11, weight: 700, ellipsis: true }, `Bill ${n} name`),
      flagged ? F({ w: 5, h: 5, radius: 'full', bg: '$rose', shrink: 0 }) : []),
    R({ gap: 3 },
      I('calendar-03', 9, dueColor),
      T(`bill${n}Due`, due, { size: 8.5, weight: 600, color: dueColor, ellipsis: true }, `Bill ${n} due date`))),
  F({ align: 'end', gap: 6 },
    T(`bill${n}Amount`, amount, { size: 12, weight: 800, nowrap: true }, `Bill ${n} amount`),
    R({ h: 24, gap: 3, p: [0, 10], radius: 'button', bg: '$accent' },
      T(`bill${n}Pay`, 'Pay Now', { size: 8.5, weight: 700, color: '$onAccent', nowrap: true }, `Bill ${n} button`),
      I('arrow-right-01', 10, '$onAccent'))));

const subscription = (n, { icon, bg, color, name, plan, detail, price }) => R({ gap: 10, p: [9, 0] },
  tile(36, bg, I(icon, 16, color)),
  F({ w: 'fill', gap: 3 },
    R({ gap: 5 },
      T(`sub${n}`, name, { size: 11, weight: 700, ellipsis: true }, `Subscription ${n} name`),
      tag(`sub${n}Plan`, plan, '$surfaceAlt', '$muted', `Subscription ${n} plan`)),
    T(`sub${n}Detail`, detail, { size: 8.5, color: '$muted', ellipsis: true }, `Subscription ${n} details`)),
  F({ align: 'end', gap: 2 },
    R({ align: 'baseline' },
      T(`sub${n}Price`, price, { size: 11, weight: 800, nowrap: true }, `Subscription ${n} price`),
      T(`sub${n}Period`, '/mo', { size: 8.5, color: '$muted' }, `Subscription ${n} period`)),
    T(`sub${n}Status`, 'Active', { size: 8.5, weight: 700, color: '$positive' }, `Subscription ${n} status`)));

/* ───────────── components ───────────── */

const person = (n, name, face, ring, { selected = false } = {}) => F({ align: 'center', gap: 5, w: 44 },
  F({ w: 42, h: 42, radius: 'full', border: { w: selected ? 2.5 : 2, color: ring }, p: 2, ...center, bg: '$surface' },
    IMG(emoji(face), 34, { radius: 'full', bg: '$surfaceAlt' }, name),
    selected ? F({ abs: { bottom: -2, right: -2 }, w: 15, h: 15, radius: 'full', bg: '$primary', border: { w: 1.5, color: '$surface' }, ...center },
      I('tick-02', 9, '$onPrimary')) : []),
  T(`person${n}`, name, { size: 8.5, weight: selected ? 700 : 500, color: selected ? '$text' : '$muted', nowrap: true }, `Person ${n}`));

const homeTx = (n, icon, bg, color, name, sub, amount) => R({ gap: 10 },
  circle(36, bg, I(icon, 16, color)),
  F({ w: 'fill', gap: 2 },
    T(`tx${n}Name`, name, { size: 11.5, weight: 700 }, `Transaction ${n} name`),
    T(`tx${n}Sub`, sub, { size: 8.5, color: '$muted' }, `Transaction ${n} time`)),
  T(`tx${n}Amount`, amount, { size: 11.5, weight: 700 }, `Transaction ${n} amount`));

const amountChip = (slot, label, selected = false) => F({
  w: 'fill', h: 28, radius: 'button', bg: selected ? '$accent' : '$surfaceAlt', ...center,
}, T(slot, label, { size: 10, weight: selected ? 700 : 600, color: selected ? '$onAccent' : '$text' }, 'Amount option'));

const historyItem = (n, lead, name, sub, amount, method, incoming = false) => R({ gap: 10, p: [9, 0] },
  lead,
  F({ w: 'fill', gap: 2 },
    T(`tx${n}Name`, name, { size: 11, weight: 700, ellipsis: true }, `Transaction ${n} name`),
    T(`tx${n}Sub`, sub, { size: 8.5, color: '$muted', ellipsis: true }, `Transaction ${n} details`)),
  F({ align: 'end', gap: 2 },
    R({ gap: 2 },
      incoming ? I('arrow-up-right-01', 11, '$positive') : [],
      T(`tx${n}Amount`, amount, { size: 11, weight: 700, color: incoming ? '$positive' : '$text', nowrap: true }, `Transaction ${n} amount`)),
    T(`tx${n}Method`, method, { size: 8, color: '$muted', nowrap: true }, `Transaction ${n} method`)));
const divider = F({ h: 1, bg: '$border' });
const dayGroup = (day, date, items) => F({ gap: 8 },
  R({ justify: 'between', p: [0, 2] },
    T('day', day, { size: 9, weight: 700, ls: 0.6, color: '$muted' }, 'Day'),
    T('date', date, { size: 9, color: '$muted' }, 'Date')),
  F({ bg: '$surface', radius: 'card', p: [3, 12], shadow: soft },
    items.flatMap((item, index) => (index ? [divider, item] : [item]))));

const components = {
  homeHeader: {
    title: 'Greeting Header', subtitle: 'Avatar, greeting and notifications', category: 'actions',
    root: R({ justify: 'between', p: [4, 0, 0, 0] },
      R({ gap: 8 },
        userAvatar(30),
        F({ gap: 1 },
          T('greeting', 'Good Morning!', { size: 9, color: '$muted' }, 'Greeting'),
          T('name', 'Hi, Alex', { size: 13, weight: 700 }, 'Name'))),
      tap(named(iconButton('notification-01', { dot: true }), 'Notifications'), 'notifications')),
  },

  homeBalance: {
    title: 'Gradient Balance Card', subtitle: 'Total balance with transfer and receive buttons', category: 'balances',
    root: slotted(F({ p: 14, radius: 'card', bg: brandGradient, gap: 4, clip: true, shadow: glow },
      deco,
      R({ gap: 4 },
        T('label', 'Total Balance', { size: 9.5, color: '$onPrimary', opacity: 0.85 }, 'Label'),
        I('information-circle', 11, '$onPrimary', { opacity: 0.8 })),
      T('balance', '{{cur}}24,787.00', { size: 26, weight: 800, color: '$onPrimary', ls: -0.5 }, 'Balance'),
      R({ gap: 6, m: [8, 0, 0, 0] },
        tap(R({ gap: 6, h: 34, p: [4, 12, 4, 4], radius: 'button', bg: '$surface' },
          tile(26, '$accent', I('arrow-up-right-01', 13, '$onAccent')),
          T('transfer', 'Transfer', { size: 10.5, weight: 700, color: '$text' }, 'Transfer button')), 'send'),
        R({ gap: 6, h: 34, p: [4, 12, 4, 4], radius: 'button', bg: '$surface' },
          tile(26, '$accent', I('arrow-down-left-01', 13, '$onAccent')),
          T('receive', 'Receive', { size: 10.5, weight: 700, color: '$text' }, 'Receive button')),
        tap(tile(34, '$accent', I('credit-card', 15, '$onAccent')), 'cards'))), 'cardBg', 'Card background'),
  },

  homeQuickSend: {
    title: 'Quick Send Contacts', subtitle: 'Favourite people to send money to', category: 'actions',
    root: F({ gap: 10 },
      sectionTitle('title', 'Quick Send', 'See All', 'link', 'send'),
      R({ gap: 10, clip: true, align: 'start' },
        person(1, 'Daniel', 'man-medium', '$accent'),
        person(2, 'Ethan', 'man-beard-light', '#F59E0B'),
        person(3, 'Gabriel', 'man-dark', '#06B6D4'),
        person(4, 'Henry', 'man-medium-light', '$primary'),
        person(5, 'James', 'man-beard-medium-dark', '#F43F5E'),
        F({ align: 'center', gap: 5, w: 44 },
          circle(42, '$surfaceAlt', I('plus-sign', 16, '$text')),
          T('add', 'Add', { size: 8.5, color: '$muted' }, 'Add label')))),
  },

  homeTransactions: {
    title: 'Recent Transactions', subtitle: 'Latest payments with merchant logos', category: 'ledger',
    root: F({ gap: 12 },
      sectionTitle('title', 'Transaction', 'See All', 'link', 'history'),
      homeTx(1, 'simple-icons:uber', '$primarySoft', '$primaryText', 'Uber', 'Today, 8:00 AM', '-{{cur}}55.00'),
      homeTx(2, 'simple-icons:amazon', '$surfaceAlt', '$text', 'Amazon', 'Yesterday, 12:00 AM', '-{{cur}}160.00'),
      homeTx(3, 'simple-icons:paypal', '$accentSoft', '$text', 'PayPal', '24 Oct, 03:20 PM', '-{{cur}}320.00')),
  },

  sendHeader: {
    title: 'Transfer Header', subtitle: 'Back button, title and profile', category: 'actions',
    root: backHeader('home'),
  },

  sendRecipients: {
    title: 'Choose Recipient', subtitle: 'Pick who to send money to', category: 'actions',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        T('title', 'Choose Recipient', { size: 11, weight: 700 }, 'Title'),
        T('recent', 'Recent (8)', { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')),
      R({ gap: 9, clip: true, align: 'start' },
        F({ align: 'center', gap: 5, w: 44 },
          circle(42, '$surfaceAlt', I('plus-sign', 16, '$text')),
          T('new', 'New', { size: 8.5, color: '$muted' }, 'New label')),
        person(1, 'Daniel', 'man-medium', '$accent', { selected: true }),
        person(2, 'Ethan', 'man-beard-light', '$border'),
        person(3, 'Gabriel', 'man-dark', '$border'),
        person(4, 'Henry', 'man-medium-light', '$border'),
        person(5, 'James', 'man-beard-medium-dark', '$border'))),
  },

  sendAmount: {
    title: 'Transfer Amount Card', subtitle: 'Amount, recipient and quick amounts', category: 'actions',
    root: F({ bg: '$surface', radius: 'card', p: [16, 14, 14, 14], align: 'center', gap: 8, shadow: soft },
      R({ gap: 5, p: [3, 10], radius: 'button', border: { w: 1, color: '$border' } },
        I('arrow-data-transfer-horizontal', 10, '$muted'),
        T('chip', 'TRANSFER AMOUNT', { size: 7.5, weight: 700, ls: 0.6, color: '$muted' }, 'Label')),
      R({ gap: 2, align: 'start' },
        T('currency', '{{cur}}', { size: 14, weight: 700, color: '$primaryText', m: [5, 0, 0, 0] }, 'Currency'),
        T('amount', '850.00', { size: 28, weight: 800, ls: -0.5 }, 'Amount')),
      R({ gap: 5 },
        T('sendingTo', 'Sending to', { size: 9, color: '$muted' }, 'Sending to'),
        T('recipient', 'Daniel Vance', { size: 9, weight: 700 }, 'Recipient'),
        F({ p: [2, 6], radius: 'chip', bg: '$surfaceAlt' },
          T('handle', '@danielv', { size: 8, weight: 600, color: '$muted' }, 'Handle'))),
      R({ gap: 6, m: [6, 0, 0, 0], w: 'fill' },
        amountChip('option1', '{{cur}}50'),
        amountChip('option2', '{{cur}}100'),
        amountChip('option3', '{{cur}}250'),
        amountChip('option4', '{{cur}}850', true))),
  },

  sendSource: {
    title: 'Payment Source Card', subtitle: 'The card or account the money comes from', category: 'balances',
    root: F({ gap: 8 },
      R({ justify: 'between' },
        T('title', 'Payment Source', { size: 11, weight: 700 }, 'Title'),
        T('change', 'Change', { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')),
      slotted(F({ radius: 'card', p: [12, 14], gap: 14, bg: brandGradient, clip: true, shadow: glow },
        deco,
        R({ justify: 'between', align: 'start' },
          F({ gap: 3 },
            T('label', 'CURRENT BALANCE', { size: 7.5, weight: 700, ls: 0.6, color: '$onPrimary', opacity: 0.75 }, 'Label'),
            T('balance', '{{cur}}60,890.67', { size: 17, weight: 800, color: '$onPrimary' }, 'Balance')),
          circle(26, '#FFFFFF33', I('nfc', 13, '$onPrimary'))),
        R({ justify: 'between' },
          F({ gap: 2 },
            T('holder', 'ALEX MORGAN', { size: 8.5, weight: 700, ls: 0.5, color: '$onPrimary' }, 'Card holder'),
            T('number', '•••• 1234', { size: 8.5, color: '$onPrimary', opacity: 0.8 }, 'Card number')),
          R({ gap: 5, p: [4, 8], radius: 'chip', bg: '#FFFFFF26' },
            mastercard,
            T('expiry', '08/26', { size: 8, weight: 700, color: '$onPrimary' }, 'Expiry')))), 'cardBg', 'Card background')),
  },

  sendNote: {
    title: 'Transfer Note Field', subtitle: 'Optional note for the payment', category: 'actions',
    root: F({ gap: 8 },
      T('title', 'Note (Optional)', { size: 11, weight: 700 }, 'Title'),
      R({ gap: 8, h: 42, p: [0, 10], radius: 'field', bg: '$surface', shadow: soft },
        tile(26, '$surfaceAlt', I('note-edit', 13, '$muted')),
        T('note', 'Freelance design project milestone', { size: 10, weight: 500, w: 'fill', ellipsis: true }, 'Note'),
        I('cancel-circle', 15, '$muted'))),
  },

  sendSlide: {
    title: 'Slide To Transfer', subtitle: 'Confirm button with security note', category: 'actions',
    root: F({ gap: 10, m: [4, 0, 0, 0] },
      slideButton('label', 'Slide To Transfer  ›››', 'transfers'),
      R({ gap: 4, justify: 'center' },
        I('shield-01', 10, '$muted'),
        T('secure', 'Instant 256-bit encrypted bank transfer', { size: 8.5, color: '$muted' }, 'Security note'))),
  },

  statsTitle: {
    title: 'Statistics Header', subtitle: 'Title with daily, weekly and monthly tabs', category: 'ledger',
    root: F({ gap: 12 },
      R({ justify: 'between' },
        tap(iconButton('arrow-left-01'), 'home'),
        T('title', 'Statistics', { size: 14, weight: 700 }, 'Title'),
        iconButton('more-horizontal')),
      R({ p: 3, gap: 2, radius: 'button', bg: '$surface', shadow: soft },
        F({ w: 'fill', h: 28, radius: 'button', bg: '$primary', ...center },
          T('tab1', 'Daily', { size: 10, weight: 700, color: '$onPrimary' }, 'Tab 1')),
        F({ w: 'fill', h: 28, radius: 'button', ...center },
          T('tab2', 'Weekly', { size: 10, weight: 600, color: '$muted' }, 'Tab 2')),
        F({ w: 'fill', h: 28, radius: 'button', ...center },
          T('tab3', 'Monthly', { size: 10, weight: 600, color: '$muted' }, 'Tab 3')))),
  },

  statsChart: {
    title: 'Spending Bar Chart', subtitle: 'Daily spending with the peak day highlighted', category: 'ledger',
    root: F({ bg: '$surface', radius: 'card', p: [16, 14, 12, 14], gap: 10, shadow: soft },
      R({ justify: 'around', align: 'end', h: 150 },
        F({ w: 26, h: 78, radius: 'full', bg: '$track' }),
        F({ w: 26, h: 56, radius: 'full', bg: '$track' }),
        F({ w: 26, h: 122, radius: 'full', bg: '$primary' },
          F({ abs: { top: -24, left: -16 }, w: 58, h: 18, radius: 'chip', bg: '$primary', ...center, z: 2 },
            T('peak', '{{cur}}3,240', { size: 8, weight: 700, color: '$onPrimary', nowrap: true }, 'Peak value')),
          F({ abs: { top: 6, left: 9 }, w: 8, h: 8, radius: 'full', bg: '$onPrimary', opacity: 0.85 })),
        F({ w: 26, h: 44, radius: 'full', bg: '$track' }),
        F({ w: 26, h: 98, radius: 'full', bg: '$track' })),
      R({ justify: 'around' },
        ...[['day1', 'Mon'], ['day2', 'Tue'], ['day3', 'Wed', true], ['day4', 'Thu'], ['day5', 'Fri']].map(([slot, text, active]) =>
          T(slot, text, { size: 9, w: 26, ta: 'center', weight: active ? 700 : 500, color: active ? '$primaryText' : '$muted' }, `Day ${slot.slice(3)}`)))),
  },

  cardsList: {
    title: 'Credit Cards Carousel', subtitle: 'Your cards with an add button', category: 'balances',
    root: F({ gap: 10 },
      R({ justify: 'between', align: 'end' },
        F({ gap: 2 },
          T('caption', 'Your card information', { size: 9, color: '$muted' }, 'Caption'),
          R({ gap: 4, align: 'baseline' },
            T('title', 'All Credit Cards', { size: 13, weight: 700 }, 'Title'),
            T('count', '(2)', { size: 10, color: '$muted' }, 'Count'))),
        T('manage', 'Manage', { size: 10, weight: 700, color: '$primaryText' }, 'Link')),
      R({ gap: 10, clip: true, align: 'stretch' },
        F({ w: 46, radius: 'card', bg: '$surface', ...center, gap: 4, shadow: soft },
          circle(26, '$surfaceAlt', I('plus-sign', 12, '$text')),
          T('add', 'Add', { size: 8.5, color: '$muted' }, 'Add label')),
        slotted(F({ w: 200, h: 126, radius: 'card', p: [12, 14], bg: brandGradient, justify: 'between', clip: true, shadow: glow },
          deco,
          R({ justify: 'between', align: 'start' },
            F({ gap: 2 },
              T('label', 'Current Balance', { size: 8, color: '$onPrimary', opacity: 0.8 }, 'Label'),
              T('balance', '{{cur}}60,890.67', { size: 16, weight: 800, color: '$onPrimary' }, 'Balance')),
            circle(24, '#FFFFFF33', I('nfc', 12, '$onPrimary'))),
          F({ gap: 4 },
            R({ gap: 8 },
              T('holder', 'ALEX MORGAN', { size: 8, weight: 700, ls: 0.4, color: '$onPrimary' }, 'Card holder'),
              T('expiry', '08/24', { size: 8, weight: 700, color: '$onPrimary', opacity: 0.85 }, 'Expiry')),
            R({ justify: 'between' },
              T('number', '•••• •••• •••• 3234', { size: 8.5, ls: 0.5, color: '$onPrimary', opacity: 0.85 }, 'Card number'),
              mastercard))), 'cardBg', 'Card background'),
        slotted(F({ w: 200, h: 126, radius: 'card', p: [12, 14], bg: '$accent', gap: 2 },
          T('label2', 'Savings Card', { size: 8, color: '$onAccent', opacity: 0.8 }, 'Second card label'),
          T('balance2', '{{cur}}7,420.10', { size: 16, weight: 800, color: '$onAccent' }, 'Second card balance')), 'card2Bg', 'Second card'))),
  },

  cardsLock: {
    title: 'Card Security Lock', subtitle: 'Freeze instant tap payments', category: 'security',
    root: R({ bg: '$surface', radius: 'card', p: [10, 12], gap: 10, shadow: soft },
      tile(32, '$accent', I('square-lock-02', 15, '$onAccent')),
      F({ w: 'fill', gap: 2 },
        T('title', 'Card Security Lock', { size: 11, weight: 700 }, 'Title'),
        T('subtitle', 'Temporarily freeze instant tap', { size: 8.5, color: '$muted' }, 'Subtitle')),
      { type: 'toggle', on: true }),
  },

  historyTitle: {
    title: 'History Search & Filters', subtitle: 'Title, search bar and filter chips', category: 'ledger',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        F({ gap: 2 },
          T('title', 'Transaction History', { size: 14, weight: 700 }, 'Title'),
          T('subtitle', 'November 2024 • 34 Activities', { size: 8.5, color: '$muted' }, 'Subtitle')),
        iconButton('download-04')),
      R({ gap: 8 },
        R({ w: 'fill', h: 36, p: [0, 12], gap: 7, radius: 'button', bg: '$surface', shadow: soft },
          I('search-01', 13, '$muted'),
          T('search', 'Search merchant or category...', { size: 9.5, color: '$muted', w: 'fill', ellipsis: true }, 'Search placeholder')),
        F({ w: 36, h: 36, radius: 'tile', bg: '$surface', ...center, shadow: soft },
          I('filter-horizontal', 15, '$text'),
          F({ abs: { top: 8, right: 8 }, w: 6, h: 6, radius: 'full', bg: '$primary' }))),
      R({ gap: 6, clip: true },
        F({ h: 26, p: [0, 14], radius: 'button', bg: '$primary', ...center },
          T('filter1', 'All', { size: 9.5, weight: 700, color: '$onPrimary' }, 'Filter 1')),
        R({ h: 26, p: [0, 12], gap: 4, radius: 'button', bg: '$accent' },
          I('arrow-down-01', 11, '$onAccent'),
          T('filter2', 'Income', { size: 9.5, weight: 700, color: '$onAccent' }, 'Filter 2')),
        R({ h: 26, p: [0, 12], gap: 5, radius: 'button', bg: '$surface' },
          F({ w: 5, h: 5, radius: 'full', bg: '$primary' }),
          T('filter3', 'Expenses', { size: 9.5, weight: 600 }, 'Filter 3')),
        F({ h: 26, p: [0, 12], radius: 'button', bg: '$surface', ...center },
          T('filter4', 'Transfers', { size: 9.5, weight: 600 }, 'Filter 4')))),
  },

  historySummary: {
    title: 'Monthly Spending Summary', subtitle: 'Total spent, change and budget left', category: 'balances',
    root: slotted(F({ radius: 'card', p: [14, 14, 14, 14], gap: 6, bg: { angle: 135, stops: ['$ink', '$inkSoft'] }, clip: true, shadow: { x: 0, y: 10, blur: 24, color: 'rgba(10,10,20,0.22)' } },
      R({ justify: 'between' },
        R({ gap: 4 },
          T('label', 'Total Spent • Nov', { size: 9, color: '#FFFFFFB3' }, 'Label'),
          I('information-circle', 10, '#FFFFFF99')),
        R({ gap: 3, p: [3, 7], radius: 'chip', bg: '$accent' },
          I('arrow-up-right-01', 9, '$onAccent'),
          T('change', '+14.2%', { size: 8.5, weight: 700, color: '$onAccent' }, 'Change'))),
      R({ justify: 'between', align: 'end' },
        R({ align: 'baseline' },
          T('amount', '{{cur}}2,840', { size: 24, weight: 800, color: '#FFFFFF', ls: -0.4 }, 'Amount'),
          T('cents', '.50', { size: 14, weight: 700, color: '#FFFFFF80' }, 'Cents')),
        F({ align: 'end', gap: 1 },
          T('budgetLabel', 'Budget Left', { size: 8, color: '#FFFFFF99' }, 'Budget label'),
          T('budget', '{{cur}}1,659.50', { size: 10, weight: 700, color: '$accent' }, 'Budget'))),
      F({ h: 5, radius: 'full', bg: '#FFFFFF26', m: [6, 0, 0, 0] },
        F({ w: 170, h: 5, radius: 'full', bg: '$accent' }))), 'cardBg', 'Card background'),
  },

  historyToday: {
    title: "Today's Transactions", subtitle: 'Grouped list with categories and methods', category: 'ledger',
    root: dayGroup('TODAY', 'Nov 24', [
      historyItem(1, tile(34, '$surfaceAlt', I('car-01', 16, '$text')), 'Uber', 'Transport • 8:00 AM', '-{{cur}}55.00', 'Debit Card'),
      historyItem(2, tile(34, '$primarySoft', I('coffee-02', 16, '$primaryText')), 'Starbucks', 'Food & Drinks • 10:15 AM', '-{{cur}}8.50', 'Apple Pay'),
      historyItem(3, tile(34, '$accent', I('arrow-up-01', 16, '$onAccent')), 'Salary Deposit', 'TechCorp Inc • Direct Deposit', '+{{cur}}4,200.00', 'Completed', true),
    ]),
  },

  historyYesterday: {
    title: "Yesterday's Transactions", subtitle: 'Grouped list with a peer transfer', category: 'ledger',
    root: dayGroup('YESTERDAY', 'Nov 23', [
      historyItem(1, tile(34, '$surfaceAlt', I('shopping-bag-02', 16, '$text')), 'Amazon', 'Shopping • 12:00 AM', '-{{cur}}160.00', 'Virtual Card'),
      historyItem(2, tile(34, '$roseSoft', I('calendar-03', 16, '$rose')), 'Netflix Subscription', 'Entertainment • Monthly', '-{{cur}}19.99', 'Recurring'),
      historyItem(3, circle(34, '$surfaceAlt', IMG(emoji('man-beard-light'), 30, { radius: 'full' }, 'Ethan')), 'Transfer from Ethan', 'Dinner Split • 9:45 PM', '+{{cur}}120.00', 'Instant', true),
    ]),
  },

  transferReview: {
    title: 'Transfer Review', subtitle: 'Final step: total, recipient, breakdown and confirm', category: 'actions',
    root: F({ gap: 12 },
      backHeader('send'),
      R({ gap: 5 },
        F({ w: 26, h: 4, radius: 'full', bg: '$primary' }),
        F({ w: 26, h: 4, radius: 'full', bg: '$primary' }),
        F({ w: 26, h: 4, radius: 'full', bg: '$primary@0.3' }),
        F({ w: 'fill' }),
        T('step', 'STEP 3 OF 3', { size: 8.5, weight: 700, ls: 0.6, color: '$muted' }, 'Step')),
      slotted(F({ radius: 'card', p: [14, 14, 16, 14], align: 'center', gap: 7, bg: brandGradient, clip: true, shadow: glow },
        deco,
        R({ gap: 5, p: [4, 10], radius: 'button', bg: '#FFFFFF26' },
          circle(12, '$accent', I('coins-01', 8, '$onAccent')),
          T('totalLabel', 'Total to Send', { size: 8.5, weight: 600, color: '$onPrimary' }, 'Total label')),
        R({ gap: 4, align: 'baseline' },
          T('total', '{{cur}}850.00', { size: 26, weight: 800, color: '$onPrimary', ls: -0.5 }, 'Total'),
          T('currencyCode', '{{code}}', { size: 10, weight: 700, color: '$onPrimary', opacity: 0.8 }, 'Currency code')),
        R({ gap: 5, p: [4, 10], radius: 'button', bg: '#FFFFFF26' },
          F({ w: 6, h: 6, radius: 'full', bg: '$accent' }),
          T('fees', '0% Fee • Instant Settlement', { size: 8, weight: 600, color: '$onPrimary' }, 'Fees'))), 'totalBg', 'Total card background'),
      F({ bg: '$surface', radius: 'card', p: 12, gap: 10, shadow: soft },
        R({ justify: 'between' },
          T('toLabel', 'Transferring To', { size: 10, weight: 700 }, 'Recipient label'),
          R({ gap: 3, p: [3, 7], radius: 'chip', border: { w: 1, color: '$border' } },
            I('checkmark-badge-01', 9, '$primaryText'),
            T('verified', 'Verified Contact', { size: 8, weight: 600 }, 'Verified'))),
        R({ gap: 10 },
          F({ w: 40, h: 40, radius: 'full', border: { w: 2, color: '$accent' }, p: 2, ...center },
            IMG(emoji('man-medium'), 32, { radius: 'full', bg: '$surfaceAlt' }, 'Daniel'),
            F({ abs: { bottom: -2, right: -2 }, w: 14, h: 14, radius: 'full', bg: '$accent', border: { w: 1.5, color: '$surface' }, ...center },
              I('arrow-right-01', 8, '$onAccent'))),
          F({ w: 'fill', gap: 2 },
            R({ gap: 4 },
              T('recipient', 'Daniel Vance', { size: 12, weight: 700 }, 'Recipient'),
              I('checkmark-badge-01', 12, '$primaryText')),
            T('bank', '@danielv • Chase Bank (••8841)', { size: 8.5, color: '$muted', ellipsis: true }, 'Bank')),
          iconButton('refresh', { size: 28, bg: '$surfaceAlt' }))),
      F({ bg: '$surface', radius: 'card', p: 12, gap: 10, shadow: soft },
        T('breakdown', 'Payment Breakdown', { size: 10, weight: 700 }, 'Breakdown title'),
        R({ p: 10, gap: 8, radius: 'field', bg: '$surfaceAlt' },
          F({ w: 30, h: 22, radius: 5, bg: '$primary', ...center }, I('credit-card', 12, '$onPrimary')),
          F({ w: 'fill', gap: 2 },
            T('sourceName', 'Royal Mastercard ••1234', { size: 10, weight: 700, ellipsis: true }, 'Source'),
            T('available', 'Available: {{cur}}60,890.67', { size: 8.5, color: '$muted' }, 'Available')),
          F({ p: [4, 9], radius: 'button', bg: '$surface' },
            T('change', 'Change', { size: 8.5, weight: 700, color: '$primaryText' }, 'Change'))),
        R({ justify: 'between' },
          R({ gap: 3 },
            T('feeLabel', 'Transfer Fee', { size: 9, color: '$muted' }, 'Fee label'),
            I('information-circle', 10, '$muted')),
          F({ p: [2, 8], radius: 'chip', bg: '$accentSoft' },
            T('fee', 'Free', { size: 8.5, weight: 700, color: '$text' }, 'Fee'))),
        R({ justify: 'between' },
          T('arrivalLabel', 'Estimated Arrival', { size: 9, color: '$muted' }, 'Arrival label'),
          R({ gap: 4 },
            F({ w: 6, h: 6, radius: 'full', bg: '$positive' }),
            T('arrival', 'Instant (Within 1 min)', { size: 9, weight: 700 }, 'Arrival'))),
        R({ justify: 'between' },
          T('purposeLabel', 'Purpose & Note', { size: 9, color: '$muted' }, 'Purpose label'),
          T('purpose', 'Freelance design milestone', { size: 9, weight: 700 }, 'Purpose'))),
      R({ p: 12, gap: 10, radius: 'card', bg: '$surfaceAlt' },
        circle(32, '$accent', I('lock', 15, '$onAccent')),
        F({ w: 'fill', gap: 2 },
          T('shieldTitle', 'Protected by 256-bit Bank Shield', { size: 10, weight: 700 }, 'Protection title'),
          T('shieldText', 'Zero liability guarantee on instant authorized payments', { size: 8.5, color: '$muted' }, 'Protection text'))),
      slideButton('confirm', 'Slide to Transfer {{cur}}850.00  ›››', 'home'),
      R({ gap: 4, justify: 'center' },
        I('face-id', 11, '$muted'),
        T('faceId', 'Or tap here to authenticate via FaceID', { size: 8.5, color: '$muted' }, 'FaceID note'))),
  },

  /* ── Login ── */

  loginHeader: {
    title: 'Sign-In Header', subtitle: 'Back button, screen title and profile', category: 'onboarding',
    root: R({ justify: 'between', p: [4, 0, 0, 0] },
      iconButton('arrow-left-01'),
      R({ h: 30, gap: 6, p: [3, 12, 3, 3], radius: 'button', bg: '$surface', shadow: soft },
        tile(24, '$primary', I('flash', 12, '$onPrimary')),
        T('title', 'Login', { size: 12, weight: 700 }, 'Title')),
      userAvatar(30)),
  },

  loginWelcome: {
    title: 'Welcome Back Hero', subtitle: 'Brand mark, highlighted greeting and intro', category: 'onboarding',
    root: F({ align: 'center', gap: 8, p: [8, 0, 2, 0] },
      F({ w: 60, h: 60, radius: 'full', bg: brandGradient, ...center, shadow: glow, m: [0, 0, 6, 0] },
        I('flash', 26, '$onPrimary'),
        F({ abs: { top: 1, right: 1 }, w: 13, h: 13, radius: 'full', bg: '$accent', border: { w: 2, color: '$bg' } })),
      R({ gap: 6 },
        T('welcome', 'Welcome', { size: 26, weight: 800, ls: -0.6 }, 'Heading'),
        F({ p: [0, 10], radius: 'field', bg: '$accent' },
          T('highlight', 'Back', { size: 26, weight: 800, ls: -0.6, color: '$onAccent' }, 'Highlighted word'))),
      T('intro', 'Enter your credentials to access your secure {{brand}} vault.', {
        size: 10, color: '$muted', ta: 'center', lh: 1.45, maxW: 220,
      }, 'Intro')),
  },

  loginForm: {
    title: 'Sign-In Form', subtitle: 'Email, password and a stay-signed-in switch', category: 'onboarding',
    root: F({ gap: 12 },
      F({ gap: 6 },
        T('emailLabel', 'Email or username', { size: 10.5, weight: 700 }, 'Email label'),
        field('at', 'email', 'alex or name@example.com', 'Email placeholder')),
      F({ gap: 6 },
        R({ justify: 'between' },
          T('passwordLabel', 'Password', { size: 10.5, weight: 700 }, 'Password label'),
          T('forgot', 'Forgot Password?', { size: 9.5, weight: 700, color: '$primaryText' }, 'Forgot password link')),
        field('lock', 'password', '••••••••••••', 'Password placeholder', I('view', 15, '$muted'))),
      R({ justify: 'between', p: [2, 0] },
        R({ gap: 5 },
          I('security-check', 13, '$text'),
          T('remember', 'Keep me signed in', { size: 10, weight: 600 }, 'Remember me')),
        toggle(true))),
  },

  loginActions: {
    title: 'Sign-In Buttons', subtitle: 'Log in, biometrics and social sign-in', category: 'onboarding',
    root: F({ gap: 10, m: [2, 0, 0, 0] },
      tap(named(R({ h: 50, p: 5, gap: 10, radius: 'button', bg: { angle: 90, stops: ['$primary', '$primaryLight'] }, shadow: glow },
        tile(40, '$accent', I('arrow-right-01', 18, '$onAccent')),
        T('login', 'Log In  »', { size: 13, weight: 700, color: '$onPrimary', w: 'fill', ta: 'center' }, 'Log in button'),
        F({ w: 40 })), 'Log in'), 'home'),
      outlineButton('biometric', 'Log in with Face ID / Biometrics', I('finger-print', 15, '$text'), 'Biometric button'),
      R({ gap: 8, p: [4, 0] },
        F({ w: 'fill', h: 1, bg: '$border' }),
        T('divider', 'OR ACCESS VIA', { size: 8, weight: 700, ls: 0.8, color: '$muted' }, 'Divider'),
        F({ w: 'fill', h: 1, bg: '$border' })),
      R({ gap: 10 },
        outlineButton('apple', 'Apple ID', I('simple-icons:apple', 14, '$text'), 'Apple button', { w: 'fill' }),
        outlineButton('google', 'Google', IMG('iconify:logos:google-icon', 14, undefined, 'Google'), 'Google button', { w: 'fill' })),
      R({ gap: 4, justify: 'center', p: [6, 0, 0, 0] },
        T('noAccount', "Don't have an account?", { size: 10, color: '$muted' }, 'Sign-up prompt'),
        T('signUp', 'Sign Up', { size: 10, weight: 700, color: '$primaryText' }, 'Sign-up link'))),
  },

  loginTrust: {
    title: 'Security Assurance Note', subtitle: 'Zero-trust badge and protection line', category: 'security',
    root: F({ p: [10, 12], gap: 4, radius: 'card', bg: '$surfaceAlt', align: 'center' },
      R({ gap: 4 },
        I('checkmark-badge-01', 11, '$positive'),
        T('title', '{{brand}} Zero-Trust Guard', { size: 8.5, weight: 800, ls: 0.6, color: '$positive', upper: true }, 'Title')),
      T('text', '256-Bit Quantum Vault • FDIC Insured Bank Protocol', { size: 8.5, color: '$muted' }, 'Text')),
  },

  /* ── Notifications ── */

  alertsHeader: {
    title: 'Alerts Header', subtitle: 'Back button, unread count and filters', category: 'security',
    root: F({ gap: 12 },
      R({ gap: 8, p: [4, 0, 0, 0] },
        tap(named(iconButton('arrow-left-01'), 'Back'), 'home'),
        T('title', 'Notifications', { size: 14, weight: 700, w: 'fill' }, 'Title'),
        userAvatar(28)),
      R({ justify: 'between' },
        R({ gap: 5 },
          F({ w: 6, h: 6, radius: 'full', bg: '$accent' }),
          T('unread', '3 Unread Alerts', { size: 9.5, weight: 600, color: '$muted' }, 'Unread count')),
        R({ h: 24, gap: 4, p: [0, 10], radius: 'button', bg: '$surface', shadow: soft },
          I('tick-double-02', 11, '$text'),
          T('markRead', 'MARK ALL READ', { size: 8, weight: 700, ls: 0.4, nowrap: true }, 'Mark all read'))),
      R({ gap: 6, clip: true },
        R({ h: 28, gap: 6, p: [0, 6, 0, 13], radius: 'button', bg: '$primary', shrink: 0 },
          T('filter1', 'All', { size: 9.5, weight: 700, color: '$onPrimary' }, 'Filter 1'),
          F({ p: [1, 6], radius: 'full', bg: '$accent' },
            T('filterCount', '12', { size: 8.5, weight: 800, color: '$onAccent' }, 'Count'))),
        filterChip('filter2', 'Transactions', 'Filter 2'),
        filterChip('filter3', 'Security & Alerts', 'Filter 3'),
        filterChip('filter4', 'Promotions', 'Filter 4'))),
  },

  alertsGuard: {
    title: 'Smart Protection Banner', subtitle: 'Live security status on a brand card', category: 'security',
    root: slotted(R({ p: 14, gap: 10, radius: 'card', bg: brandGradient, clip: true, shadow: glow },
      deco,
      F({ w: 'fill', gap: 6 },
        R({ h: 20, gap: 4, p: [0, 8], radius: 'button', bg: '$accent', w: 'hug' },
          I('shield-01', 9, '$onAccent'),
          T('badge', 'SMART PROTECT ACTIVE', { size: 7.5, weight: 800, ls: 0.5, color: '$onAccent', nowrap: true }, 'Badge')),
        T('title', 'Real-Time {{brand}} Guard', { size: 14, weight: 800, color: '$onPrimary' }, 'Title'),
        T('text', 'Automated biometric verification and zero-latency transaction shields are enabled.', {
          size: 8.5, color: '$onPrimary', opacity: 0.8, lh: 1.4,
        }, 'Text')),
      F({ w: 64, h: 64, radius: 'tile', bg: '#FFFFFF26', ...center, shrink: 0 },
        IMG(emoji('shield'), 40, undefined, 'Shield'))), 'cardBg', 'Card background'),
  },

  alertsToday: {
    title: "Today's Alerts", subtitle: 'Security, transfer and bill alerts with actions', category: 'security',
    root: F({ gap: 10 },
      R({ justify: 'between', p: [0, 2] },
        caption('day', 'TODAY', '$muted', 'Day'),
        T('newCount', '3 New', { size: 9, weight: 600, color: '$muted' }, 'New count')),
      alertCard(1, {
        flag: true,
        lead: circle(34, '$accent', I('shield-key', 15, '$onAccent')),
        chip: tag('chip1', 'HIGH PRIORITY', '$accent', '$onAccent', 'Alert 1 tag'),
        time: '10m ago',
        title: 'New sign-in detected',
        text: 'Apple iPhone 15 Pro, San Francisco CA. Was this authentic access?',
        extra: R({ gap: 6, m: [4, 0, 0, 0] },
          F({ h: 28, p: [0, 14], radius: 'button', bg: '$primary', ...center },
            T('confirm1', "Yes, it's me", { size: 9.5, weight: 700, color: '$onPrimary', nowrap: true }, 'Confirm button')),
          F({ h: 28, p: [0, 14], radius: 'button', bg: '$roseSoft', ...center },
            T('block1', 'Block Access', { size: 9.5, weight: 700, color: '$rose', nowrap: true }, 'Block button'))),
      }),
      alertCard(2, {
        flag: true,
        lead: circle(34, '$accent', I('arrow-down-01', 15, '$onAccent')),
        chip: R({ gap: 3 },
          I('flash', 9, '$positive'),
          T('chip2', 'INSTANT TRANSFER', { size: 7.5, weight: 800, ls: 0.4, color: '$positive', nowrap: true }, 'Alert 2 tag')),
        title: 'Daniel Vance', amount: '+{{cur}}850.00', amountColor: '$positive',
        text: 'Funds settled instantly in your Primary Smart Stash.',
      }),
      alertCard(3, {
        lead: tile(34, '$primarySoft', I('invoice-03', 15, '$primaryText')),
        chip: T('chip3', 'DUE IN 3 DAYS', { size: 7.5, weight: 800, ls: 0.4, color: '$rose', nowrap: true }, 'Alert 3 tag'),
        time: '4h ago',
        title: 'Google Fiber internet', amount: '{{cur}}70.00',
        text: 'Auto-pay is currently paused for this recurring provider.',
        extra: R({ justify: 'between', m: [4, 0, 0, 0] },
          T('account3', 'Account ...8920', { size: 8.5, color: '$muted' }, 'Account'),
          R({ h: 26, gap: 4, p: [0, 12], radius: 'button', bg: '$accent' },
            T('pay3', 'Pay Now', { size: 9.5, weight: 700, color: '$onAccent', nowrap: true }, 'Pay button'),
            I('arrow-right-01', 11, '$onAccent'))),
      })),
  },

  alertsYesterday: {
    title: "Yesterday's Alerts", subtitle: 'Rewards and card-control alerts', category: 'security',
    root: F({ gap: 10 },
      R({ p: [0, 2] }, caption('day', 'YESTERDAY', '$muted', 'Day')),
      alertCard(1, {
        lead: tile(34, '$primarySoft', I('sparkles', 15, '$primaryText')),
        chip: T('chip1', 'REWARDS', { size: 7.5, weight: 800, ls: 0.4, color: '$primaryText' }, 'Alert 1 tag'),
        time: 'Yesterday, 4:15 PM',
        title: 'Amazon Online Store', amount: '+{{cur}}3.40', amountColor: '$positive',
        text: '3% Cashback credit applied from {{brand}} Black perk tier.',
      }),
      alertCard(2, {
        lead: tile(34, '$surfaceAlt', I('square-lock-02', 15, '$text')),
        chip: T('chip2', 'CARD CONTROLS', { size: 7.5, weight: 800, ls: 0.4, color: '$muted' }, 'Alert 2 tag'),
        time: 'Yesterday, 9:20 AM',
        title: 'Virtual Card Frozen',
        text: 'Temporary freeze activated via user quick toggle. Recurring subscriptions remain safe.',
        extra: tap(named(R({ gap: 3, m: [2, 0, 0, 0], w: 'hug' },
          T('manage2', 'Manage Cards', { size: 9.5, weight: 700, color: '$primaryText' }, 'Manage link'),
          I('arrow-right-01', 10, '$primaryText')), 'Manage cards'), 'cards'),
      })),
  },

  /* ── Profile ── */

  profileCard: {
    title: 'Profile Identity Card', subtitle: 'Photo, name, membership and verification', category: 'security',
    root: F({ bg: '$surface', radius: 'card', p: [18, 14, 14, 14], align: 'center', gap: 4, shadow: soft },
      F({ w: 76, h: 76, radius: 'full', p: 3, bg: { angle: 135, stops: ['$primary', '$accent'] }, ...center, m: [0, 0, 6, 0] },
        F({ w: 70, h: 70, radius: 'full', bg: '$surface', ...center },
          IMG(emoji('man-medium'), 62, { radius: 'full', bg: '$primarySoft' }, 'Alex')),
        F({ abs: { bottom: 0, right: 0 }, w: 20, h: 20, radius: 'full', bg: '$ink', border: { w: 2, color: '$surface' }, ...center },
          I('tick-02', 11, '$accent'))),
      T('name', 'Alex Morgan', { size: 15, weight: 800 }, 'Name'),
      T('handle', '@alexm • Premium Member', { size: 9.5, color: '$muted' }, 'Handle'),
      R({ gap: 6, m: [8, 0, 0, 0] },
        R({ h: 22, gap: 4, p: [0, 9], radius: 'button', bg: '$surfaceAlt' },
          F({ w: 6, h: 6, radius: 'full', bg: '$accent' }),
          T('session', 'Active Session', { size: 8.5, weight: 600, nowrap: true }, 'Session')),
        R({ h: 22, gap: 4, p: [0, 9], radius: 'button', border: { w: 1, color: '$border' } },
          I('checkmark-badge-01', 10, '$primaryText'),
          T('kyc', 'KYC Tier 3 Verified', { size: 8.5, weight: 600, nowrap: true }, 'Verification')))),
  },

  profilePoints: {
    title: 'Reward Points Banner', subtitle: 'Points balance with a claim button', category: 'balances',
    root: slotted(R({ p: 10, gap: 10, radius: 'card', bg: brandGradient, clip: true, shadow: glow },
      circle(36, '$accent', I('award-01', 17, '$onAccent')),
      F({ w: 'fill', gap: 2 },
        T('points', '12,450 {{brand}} Points', { size: 12, weight: 800, color: '$onPrimary' }, 'Points'),
        T('value', 'Redeemable for {{cur}}124.50 Cash', { size: 8.5, color: '$onPrimary', opacity: 0.8 }, 'Value')),
      F({ h: 30, p: [0, 16], radius: 'button', bg: '$accent', ...center },
        T('claim', 'Claim', { size: 10, weight: 700, color: '$onAccent' }, 'Claim button'))), 'cardBg', 'Card background'),
  },

  profileBanking: {
    title: 'Account & Banking Settings', subtitle: 'Personal details, linked accounts, security and statements', category: 'security',
    root: settingsGroup('Account & Banking', 'SETTINGS', [
      settingsRow(1, 'id', 'Personal Information', 'Name, Email, Phone, Address'),
      settingsRow(2, 'bank', 'Linked Accounts & Card', '3 checking accounts linked',
        [tag('row2Tag', '3 Active', '$primarySoft', '$primaryText', 'Row 2 tag'), chevron]),
      settingsRow(3, 'face-id', 'Security & Face ID', 'Biometrics, App Lock & Keys',
        [tag('row3Tag', '2FA ON', '$accent', '$onAccent', 'Row 3 tag'), chevron]),
      settingsRow(4, 'file-02', 'Statements & Tax Reports', 'Monthly PDF, 1099-INT forms'),
    ]),
  },

  profileFeatures: {
    title: 'App Feature Switches', subtitle: 'Round-ups, push alerts and appearance', category: 'security',
    root: settingsGroup('App Features', 'PREFERENCES', [
      settingsRow(1, 'piggy-bank', 'Auto-Invest & Round-ups', 'Save spare change automatically', [toggle(true)]),
      settingsRow(2, 'notification-03', 'Real-time Push Alerts', 'Instant transaction warnings', [toggle(true)]),
      settingsRow(3, 'sun-03', 'Theme & Appearance', '{{brand}} Light Mode',
        [T('row3Value', 'Light', { size: 9.5, weight: 600, color: '$muted' }, 'Row 3 value'), chevron]),
    ]),
  },

  profileSupport: {
    title: 'Support & Trust Links', subtitle: 'Concierge support and legal terms', category: 'security',
    root: settingsGroup('Support & Trust', null, [
      settingsRow(1, 'customer-support', '24/7 Priority Concierge', 'Live chat • Avg wait < 1m'),
      settingsRow(2, 'shield-user', 'Terms & Privacy Policy', 'FDIC Insured through Partner Bank'),
    ]),
  },

  profileLogout: {
    title: 'Log Out Button', subtitle: 'Sign-out button with the app version', category: 'security',
    root: F({ gap: 10, align: 'center', m: [4, 0, 0, 0] },
      tap(named(R({ w: 'fill', h: 44, gap: 8, justify: 'center', radius: 'button', bg: '$roseSoft', border: { w: 1, color: '$rose@0.25' } },
        I('logout-03', 15, '$rose'),
        T('logout', "Log Out of Alex's Account", { size: 11, weight: 700, color: '$rose' }, 'Log out button')), 'Log out'), 'signin'),
      T('version', 'Version 3.14.0 ({{brand}} Build #8821)', { size: 8.5, color: '$muted' }, 'Version')),
  },

  /* ── Savings ── */

  savingsVault: {
    title: 'Vault Savings Card', subtitle: 'Total saved, APY boost and goal buttons', category: 'balances',
    root: slotted(F({ p: 14, radius: 'card', bg: brandGradient, gap: 4, clip: true, shadow: glow },
      deco,
      R({ justify: 'between' },
        R({ gap: 4 },
          T('label', 'TOTAL VAULT SAVINGS', { size: 8.5, weight: 700, ls: 0.6, color: '$onPrimary', opacity: 0.85 }, 'Label'),
          I('information-circle', 10, '$onPrimary', { opacity: 0.8 })),
        R({ h: 20, gap: 3, p: [0, 8], radius: 'button', bg: '$accent' },
          I('chart-increase', 10, '$onAccent'),
          T('apy', '4.85% APY Boost', { size: 8, weight: 700, color: '$onAccent', nowrap: true }, 'APY'))),
      R({ align: 'baseline', m: [4, 0, 0, 0] },
        T('balance', '{{cur}}34,850', { size: 26, weight: 800, color: '$onPrimary', ls: -0.5 }, 'Balance'),
        T('cents', '.00', { size: 15, weight: 700, color: '$onPrimary', opacity: 0.6 }, 'Cents')),
      R({ gap: 3 },
        I('arrow-up-right-01', 10, '$accent'),
        T('earned', '+12.4%', { size: 9, weight: 700, color: '$accent' }, 'Earned'),
        T('earnedText', 'earned this year ({{cur}}3,840.12)', { size: 9, color: '$onPrimary', opacity: 0.8 }, 'Earned text')),
      R({ gap: 8, m: [10, 0, 0, 0] },
        R({ w: 'fill', h: 36, gap: 6, justify: 'center', radius: 'button', bg: '$accent' },
          I('add-circle', 14, '$onAccent'),
          T('newGoal', 'New Goal', { size: 10.5, weight: 700, color: '$onAccent' }, 'New goal button')),
        R({ w: 'fill', h: 36, gap: 6, justify: 'center', radius: 'button', bg: '#FFFFFF26' },
          I('sliders-horizontal', 14, '$onPrimary'),
          T('rules', 'Auto-Rules', { size: 10.5, weight: 700, color: '$onPrimary' }, 'Rules button')))), 'cardBg', 'Card background'),
  },

  savingsMilestone: {
    title: 'Milestone Banner', subtitle: 'Yearly target progress with encouragement', category: 'balances',
    root: slotted(R({ p: [14, 10, 14, 14], gap: 8, radius: 'card', bg: { angle: 90, stops: ['$ink', '$inkSoft'] }, clip: true },
      F({ w: 'fill', gap: 3 },
        T('label', 'MILESTONE ACHIEVED', { size: 8, weight: 800, ls: 0.6, color: '$accent' }, 'Label'),
        T('title', '78% of 2025 Targets Reached', { size: 12.5, weight: 800, color: '#FFFFFF' }, 'Title'),
        T('text', "Keep going! You're {{cur}}3,150 away from Q3 goals.", { size: 8.5, color: '#FFFFFFB3', lh: 1.4 }, 'Text')),
      F({ w: 70, h: 62, ...center, shrink: 0 },
        IMG(emoji('pig-face'), 56, undefined, 'Piggy bank'))), 'cardBg', 'Banner background'),
  },

  savingsGoals: {
    title: 'Active Savings Goals', subtitle: 'Goals with progress bars and targets', category: 'balances',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        R({ gap: 6 },
          T('title', 'Active Goals', { size: 13, weight: 700 }, 'Section title'),
          countBadge('count', '3', '$primary', '$onPrimary')),
        R({ gap: 2 },
          T('link', 'See All', { size: 9.5, weight: 700, color: '$primaryText' }, 'Link'),
          I('arrow-right-01', 10, '$primaryText'))),
      goal(1, {
        lead: tile(36, '$accentSoft', IMG(emoji('airplane'), 20, undefined, 'Airplane')),
        title: 'Dream Vacation - Tokyo',
        sub: R({ gap: 3 }, I('calendar-03', 9, '$muted'), T('goal1Sub', 'Due in 3 months (Oct 2025)', { size: 8.5, color: '$muted', ellipsis: true }, 'Goal 1 details')),
        pct: '70%', pctBg: '$primarySoft', pctColor: '$primaryText', bar: '$accent', fill: 190,
        saved: '{{cur}}4,200.00', target: 'Target: {{cur}}6,000',
      }),
      goal(2, {
        lead: tile(36, '$primarySoft', I('shield-01', 17, '$primaryText')),
        title: 'Emergency Fund', after: I('lock', 10, '$muted'),
        sub: T('goal2Sub', '6 months safety buffer', { size: 8.5, color: '$muted', ellipsis: true }, 'Goal 2 details'),
        pct: '92.5%', pctBg: '$accent', pctColor: '$onAccent', bar: '$primary', fill: 252,
        saved: '{{cur}}18,500.00', target: 'Target: {{cur}}20,000',
      }),
      goal(3, {
        lead: tile(36, '$surfaceAlt', I('flash', 17, '$text')),
        title: 'Tesla Model 3',
        sub: T('goal3Sub', 'Auto Loan Downpayment', { size: 8.5, color: '$muted', ellipsis: true }, 'Goal 3 details'),
        pct: '81%', pctBg: '$primarySoft', pctColor: '$primaryText', bar: '$accent', fill: 220,
        saved: '{{cur}}12,150.00', target: 'Target: {{cur}}15,000',
      })),
  },

  savingsAutomations: {
    title: 'Automated Saving Vaults', subtitle: 'Round-up and recurring deposit rules', category: 'balances',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        T('title', 'Automated Saving Vaults', { size: 13, weight: 700 }, 'Section title'),
        caption('tag', 'SMART ENGINE ON', '$positive', 'Section tag')),
      R({ bg: '$surface', radius: 'card', p: 12, gap: 10, shadow: soft },
        tile(36, '$accent', I('coins-swap', 16, '$onAccent')),
        F({ w: 'fill', gap: 3 },
          R({ gap: 5 },
            T('vault1', 'Spare Change 2×', { size: 11, weight: 700 }, 'Vault 1 name'),
            tag('vault1Tag', 'Boosted', '$primary', '$onPrimary', 'Vault 1 tag')),
          T('vault1Sub', 'Saved {{cur}}142.30 rounded up this month', { size: 8.5, color: '$muted', lh: 1.35 }, 'Vault 1 details')),
        toggle(true)),
      R({ bg: '$surface', radius: 'card', p: 12, gap: 10, shadow: soft },
        tile(36, '$primarySoft', I('refresh', 16, '$primaryText')),
        F({ w: 'fill', gap: 3 },
          T('vault2', '{{cur}}250.00 / week', { size: 11, weight: 700 }, 'Vault 2 amount'),
          T('vault2Sub', 'From Royal Mastercard (*8821)', { size: 8.5, color: '$muted', ellipsis: true }, 'Vault 2 details')),
        R({ gap: 3, shrink: 0 },
          F({ w: 5, h: 5, radius: 'full', bg: '$primary' }),
          T('vault2When', 'In 2 days', { size: 8.5, weight: 700, color: '$primaryText', nowrap: true }, 'Vault 2 next')),
        iconButton('pencil-edit-02', { size: 28, bg: '$surfaceAlt' }))),
  },

  savingsDeposit: {
    title: 'Deposit to Savings Button', subtitle: 'Large instant-deposit button', category: 'actions',
    root: tap(named(R({ h: 52, p: [5, 14, 5, 5], gap: 10, radius: 'button', bg: { angle: 90, stops: ['$primary', '$primaryLight'] }, shadow: glow },
      circle(42, '$accent', I('arrow-up-01', 18, '$onAccent')),
      T('label', 'Deposit to Savings', { size: 12, weight: 700, color: '$onPrimary', w: 'fill' }, 'Button label'),
      R({ gap: 2 },
        T('instant', 'Instant Transfer', { size: 9, weight: 600, color: '$onPrimary', opacity: 0.85, nowrap: true }, 'Button note'),
        I('arrow-right-01', 11, '$onPrimary', { opacity: 0.85 }))), 'Deposit to savings'), 'send'),
  },

  /* ── Bills & utilities ── */

  billsTitle: {
    title: 'Bills Page Title', subtitle: 'Section label, title and records button', category: 'ledger',
    root: R({ justify: 'between', align: 'end' },
      F({ gap: 3 },
        R({ gap: 5 },
          F({ w: 6, h: 6, radius: 'full', bg: '$accent' }),
          caption('eyebrow', 'SCHEDULED & DUE', '$muted', 'Eyebrow')),
        T('title', 'Bills & Utilities', { size: 20, weight: 800, ls: -0.4 }, 'Title')),
      tap(named(R({ h: 28, gap: 5, p: [0, 11], radius: 'button', bg: '$track' },
        I('task-01', 12, '$text'),
        T('records', 'Records', { size: 9.5, weight: 700 }, 'Records button')), 'Records'), 'history')),
  },

  billsSummary: {
    title: 'Upcoming Bills Card', subtitle: 'Total due this month with auto-pay settings', category: 'balances',
    root: slotted(F({ p: 14, radius: 'card', bg: brandGradient, gap: 4, clip: true, shadow: glow },
      deco,
      R({ justify: 'between' },
        R({ gap: 4 },
          T('label', 'Upcoming this Month', { size: 9.5, color: '$onPrimary', opacity: 0.85 }, 'Label'),
          I('information-circle', 10, '$onPrimary', { opacity: 0.8 })),
        R({ h: 20, gap: 3, p: [0, 8], radius: 'button', bg: '$accent' },
          I('alert-circle', 10, '$onAccent'),
          T('due', '3 Due in 7 Days', { size: 8, weight: 700, color: '$onAccent', nowrap: true }, 'Due soon'))),
      R({ gap: 5, align: 'baseline', m: [4, 0, 0, 0] },
        T('amount', '{{cur}}428.50', { size: 26, weight: 800, color: '$onPrimary', ls: -0.5 }, 'Amount'),
        T('total', '/ 6 total bills', { size: 10, color: '$onPrimary', opacity: 0.75 }, 'Bill count')),
      R({ justify: 'between', m: [10, 0, 0, 0] },
        R({ h: 34, gap: 6, p: [4, 12, 4, 4], radius: 'button', bg: '$surface' },
          circle(26, '$accent', I('arrow-data-transfer-horizontal', 12, '$onAccent')),
          T('autoPay', 'Auto-Pay Settings', { size: 10, weight: 700, color: '$text', nowrap: true }, 'Auto-pay button')),
        R({ h: 30, gap: 8, p: [0, 10], radius: 'button', border: { w: 1, color: '#FFFFFF4D' } },
          I('flash', 12, '$onPrimary'),
          I('wifi-01', 12, '$onPrimary'),
          I('tv-01', 12, '$onPrimary')))), 'cardBg', 'Card background'),
  },

  billsFilters: {
    title: 'Bill Category Filters', subtitle: 'Scrollable category chips', category: 'ledger',
    root: R({ gap: 6, clip: true },
      F({ h: 28, p: [0, 14], radius: 'button', bg: '$primary', ...center, shrink: 0 },
        T('filter1', 'All Bills', { size: 9.5, weight: 700, color: '$onPrimary', nowrap: true }, 'Filter 1')),
      filterChip('filter2', 'Electricity', 'Filter 2', 'flash', '#F59E0B'),
      filterChip('filter3', 'Internet & TV', 'Filter 3', 'globe-02', '#3B82F6'),
      filterChip('filter4', 'Subscriptions', 'Filter 4', 'popcorn', '$rose')),
  },

  billsDue: {
    title: 'Bills Due Soon', subtitle: 'Upcoming bills with pay buttons', category: 'ledger',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        R({ gap: 6 },
          T('title', 'Due Soon', { size: 13, weight: 700 }, 'Section title'),
          countBadge('count', '2', '$rose', '#FFFFFF')),
        T('payAll', 'Pay All', { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')),
      bill(1, {
        icon: 'flash', bg: '$warnSoft', color: '$warn', name: 'PG&E Electric & Gas', flagged: true,
        due: 'Due Nov 28 • in 2 days', dueColor: '$rose', amount: '{{cur}}142.00',
      }),
      bill(2, {
        icon: 'dashboard-speed-01', bg: '$primarySoft', color: '$primaryText', name: 'Google Fiber 1 Gbps',
        due: 'Due Nov 30 • in 4 days', dueColor: '$muted', amount: '{{cur}}70.00',
      })),
  },

  billsSubscriptions: {
    title: 'Active Subscriptions', subtitle: 'Auto-paid subscriptions with plans and prices', category: 'ledger',
    root: F({ gap: 10 },
      R({ justify: 'between' },
        R({ gap: 5, align: 'baseline' },
          T('title', 'Active Subscriptions', { size: 13, weight: 700 }, 'Section title'),
          T('note', '(Auto-pay on)', { size: 9, color: '$muted' }, 'Note')),
        T('manage', 'Manage', { size: 9.5, weight: 700, color: '$primaryText' }, 'Link')),
      F({ bg: '$surface', radius: 'card', p: [3, 12], shadow: soft },
        subscription(1, {
          icon: 'play', bg: '$roseSoft', color: '$rose', name: 'Netflix 4K Ultra', plan: 'FAMILY',
          detail: 'Autopays Dec 5 • Visa ••4829', price: '{{cur}}19.99',
        }),
        divider,
        subscription(2, {
          icon: 'music-note-01', bg: '$accentSoft', color: '$text', name: 'Spotify Premium', plan: 'STUDENT',
          detail: 'Autopays Dec 12 • Apple Pay', price: '{{cur}}16.99',
        }))),
  },

  billsAdd: {
    title: 'Add Biller Card', subtitle: 'Connect a new biller or provider', category: 'actions',
    root: R({ p: 12, gap: 10, radius: 'card', bg: '$surfaceAlt', border: { w: 1, color: '$border' } },
      circle(36, '$primary', I('plus-sign', 16, '$onPrimary')),
      F({ w: 'fill', gap: 2 },
        T('title', 'Add New Biller or Provider', { size: 11, weight: 700 }, 'Title'),
        T('text', 'Connect over 12,000 utilities seamlessly', { size: 8.5, color: '$muted' }, 'Text'))),
  },
};

const doc = {
  schema: 1,
  id: 'pulse',
  version: 2,
  name: 'Pulse',
  tagline: 'Neobank & Wealth Experience',
  themeId: 'digital-banking',
  description: 'A bright mobile banking suite with a gradient balance card, quick send, a three-step transfer flow, category spending statistics, grouped history, savings goals, bills, real-time alerts and a profile.',
  appKind: 'banking',
  look: { primary: '#5A48F5', accent: '#D2F25C', font: 'Jakarta Sans', shape: 'pill', appearance: 'light', textSize: 'standard' },
  tokens: {
    bg: { light: '#F4F5F9', dark: '#0F0F14' },
    surface: { light: '#FFFFFF', dark: '#1B1B23' },
    surfaceAlt: { light: '#F0F1F5', dark: '#262630' },
    text: { light: '#15151A', dark: '#F4F4F7' },
    muted: { light: '#8B8E9C', dark: '#9C9EAC' },
    border: { light: '#E8E9EF', dark: '#30303B' },
    track: { light: '#E7E8EE', dark: '#30303B' },
    shadow: { light: 'rgba(20,20,43,0.05)', dark: 'rgba(0,0,0,0)' },
    positive: { light: '#5B7F0E', dark: '#B8E35C' },
    rose: { light: '#E5484D', dark: '#FF6B70' },
    roseSoft: { light: '#FDECEE', dark: '#3A1F26' },
    warn: { light: '#F97316', dark: '#FB923C' },
    warnSoft: { light: '#FFF1E6', dark: '#3A2A1C' },
    ink: { light: '#1C1C22', dark: '#2A2A34' },
    inkSoft: { light: '#3A3A44', dark: '#3C3C48' },
  },
  screen: { bg: '$bg', text: '$text' },
  nav: {
    items: [
      { tab: 'home', label: 'Home', icon: 'hugeicons:home-01' },
      { tab: 'activity', label: 'History', icon: 'hugeicons:clock-01' },
      { tab: 'send', label: 'Transfer', icon: 'hugeicons:arrow-data-transfer-horizontal', center: true },
      { tab: 'cards', label: 'Cards', icon: 'hugeicons:credit-card' },
      { tab: 'settings', label: 'Profile', icon: 'hugeicons:user' },
    ],
    hideOn: ['signin', 'send', 'transfers', 'notifications'],
    // Bills sits under the History tab, as in the design.
    pageTabs: { payments: 'activity' },
  },
  pages: [
    { pageId: 'signin', label: 'Login', components: ['loginHeader', 'loginWelcome', 'loginForm', 'loginActions', 'loginTrust'] },
    { pageId: 'home', label: 'Home Dashboard', components: ['homeHeader', 'homeBalance', 'homeQuickSend', 'homeTransactions'] },
    { pageId: 'send', label: 'Transfer Action', components: ['sendHeader', 'sendRecipients', 'sendAmount', 'sendSource', 'sendNote', 'sendSlide'] },
    { pageId: 'transfers', label: 'Transfer Review', components: ['transferReview'] },
    { pageId: 'cards', label: 'Statistics', components: ['homeHeader', 'statsTitle', 'statsChart', 'cardsList', 'cardsLock'] },
    { pageId: 'history', label: 'Transaction History', components: ['homeHeader', 'historyTitle', 'historySummary', 'historyToday', 'historyYesterday'] },
    { pageId: 'accounts', label: 'Savings', components: ['homeHeader', 'savingsVault', 'savingsMilestone', 'savingsGoals', 'savingsAutomations', 'savingsDeposit'] },
    { pageId: 'payments', label: 'Bills & Utilities', components: ['homeHeader', 'billsTitle', 'billsSummary', 'billsFilters', 'billsDue', 'billsSubscriptions', 'billsAdd'] },
    { pageId: 'notifications', label: 'Notifications', components: ['alertsHeader', 'alertsGuard', 'alertsToday', 'alertsYesterday'] },
    { pageId: 'profile', label: 'Profile', components: ['homeHeader', 'profileCard', 'profilePoints', 'profileBanking', 'profileFeatures', 'profileSupport', 'profileLogout'] },
  ],
  components,
};

/* ───────────── checks ───────────── */
for (const page of doc.pages) {
  for (const key of page.components) if (!components[key]) throw new Error(`${page.pageId}: unknown component ${key}`);
}
for (const [key, component] of Object.entries(components)) {
  const slots = new Set();
  const walk = (node) => {
    if (node.type === 'text') {
      if (slots.has(node.slot)) throw new Error(`${key}: duplicate text slot ${node.slot}`);
      slots.add(node.slot);
    }
    if (node.type === 'frame' && node.colorSlot) {
      if (slots.has(node.colorSlot)) throw new Error(`${key}: duplicate slot ${node.colorSlot}`);
      slots.add(node.colorSlot);
    }
    (node.children ?? []).forEach(walk);
  };
  walk(component.root);
}

/* ───────────── output ───────────── */
/** One line, with a space after commas and colons. */
function inline(value) {
  if (Array.isArray(value)) return '[' + value.map(inline).join(', ') + ']';
  if (value && typeof value === 'object') return '{ ' + Object.entries(value).map(([k, v]) => JSON.stringify(k) + ': ' + inline(v)).join(', ') + ' }';
  return JSON.stringify(value);
}

function format(value, indent = '') {
  const flat = inline(value);
  if (value === null || typeof value !== 'object' || flat.length + indent.length <= 118) return flat;
  const next = `${indent}  `;
  if (Array.isArray(value)) return `[\n${value.map((item) => next + format(item, next)).join(',\n')}\n${indent}]`;
  return `{\n${Object.entries(value).map(([k, v]) => `${next}${JSON.stringify(k)}: ${format(v, next)}`).join(',\n')}\n${indent}}`;
}

const dir = path.join(client, 'public', 'templates');
fs.mkdirSync(path.join(dir, 'digital-banking'), { recursive: true });
fs.writeFileSync(path.join(dir, 'digital-banking', 'pulse.json'), `${format(doc)}\n`);
const index = {
  schema: 1,
  templates: [{
    id: doc.id,
    themeId: doc.themeId,
    name: doc.name,
    description: doc.description,
    file: 'digital-banking/pulse.json',
    version: doc.version,
    screens: doc.pages.length,
    cover: ['home', 'send', 'history'],
  }],
};
fs.writeFileSync(path.join(dir, 'index.json'), `${format(index)}\n`);
const count = Object.keys(components).length;
console.log(`pulse.json: ${count} components, ${doc.pages.length} pages, ${fs.statSync(path.join(dir, 'digital-banking', 'pulse.json')).size} bytes`);
