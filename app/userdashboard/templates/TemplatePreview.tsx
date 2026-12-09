'use client';

/** Template pictures for the builder: the theme card cover, the Preview dialog and scaled screens. */

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Check, ChevronLeft, ChevronRight, Moon, Palette, Smartphone, Sun, X } from 'lucide-react';
import { TemplateScreen, type TemplateDevice } from './template-render';
import { defaultLookOf, resolveTheme, type ResolvedTheme } from './template-theme';
import type { TemplateDoc } from './template-types';

/** A template screen drawn at `scale`, cut to the phone's 320×640 display. Decorative. */
export const ScaledTemplateScreen = React.memo(function ScaledTemplateScreen({
  doc, pageId, theme, scale, radius = 28, device,
}: {
  doc: TemplateDoc;
  pageId: string;
  theme: ResolvedTheme;
  scale: number;
  /** Corner radius of the display, before scaling. */
  radius?: number;
  device?: TemplateDevice;
}) {
  return (
    <div data-theme-keep aria-hidden style={{ width: 320 * scale, height: 640 * scale, overflow: 'hidden', borderRadius: radius * scale }}>
      <div style={{ width: 320, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <TemplateScreen doc={doc} pageId={pageId} theme={theme} height={640} radius={radius} device={device} />
      </div>
    </div>
  );
});

/** Bezel around each small phone on the cover, and the space between phones, in px. */
const COVER_BEZEL = 3;
const COVER_GAP = 10;
/** Below this scale a narrow card shows two phones instead of three. */
const COVER_MIN_SCALE = 0.2;

/**
 * A few of the template's screens as whole phones side by side (decorative). The phones
 * shrink to fit a narrow card, which shows two of them when three would be too small.
 */
export function TemplateCover({ doc, pages, scale = 0.26, theme: givenTheme, align = 'center' }: {
  doc: TemplateDoc;
  pages: string[];
  scale?: number;
  /** 'top' starts the phones near the top, so a short cover cuts them off at the bottom. */
  align?: 'center' | 'top';
  /** The look to draw with (e.g. a project's own); the template's defaults otherwise. */
  theme?: ResolvedTheme;
}) {
  const defaultTheme = useMemo(() => resolveTheme(doc, defaultLookOf(doc)), [doc]);
  const theme = givenTheme ?? defaultTheme;
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  // The largest scale (up to `scale`) at which `count` phones fit, with 8 px either side.
  const fit = (count: number) => (width === null
    ? scale
    : Math.min(scale, (width - 16 - (count - 1) * COVER_GAP - count * 2 * COVER_BEZEL) / (count * 320)));
  const shown = Math.min(pages.length, fit(3) >= COVER_MIN_SCALE ? 3 : 2);
  const phoneScale = Math.max(0.1, fit(shown));
  return (
    <div ref={ref} data-theme-keep aria-hidden className={`pointer-events-none flex h-full justify-center ${align === 'top' ? 'items-start pt-4' : 'items-center'}`} style={{ gap: COVER_GAP }}>
      {pages.slice(0, shown).map((pageId) => (
        <div
          key={pageId}
          className="shrink-0 bg-[#0D0D10] shadow-[0_10px_24px_rgba(20,20,60,0.22)]"
          style={{ padding: COVER_BEZEL, borderRadius: 40 * phoneScale + COVER_BEZEL }}
        >
          <ScaledTemplateScreen doc={doc} pageId={pageId} theme={theme} scale={phoneScale} radius={40} device="iphone" />
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────────── preview dialog ───────────────────────────── */

/** The phones the preview can show the screens on. Sizes are before scaling. */
const DEVICES: Record<TemplateDevice, {
  label: string;
  /** Frame thickness around the display. */
  bezel: number;
  /** Outer corner radius of the frame. */
  radius: number;
  frame: string;
  /** Side buttons: which side, how far down and how long. */
  buttons: { side: 'left' | 'right'; top: number; length: number }[];
}> = {
  iphone: {
    label: 'iPhone 15 Pro',
    bezel: 6,
    radius: 46,
    frame: '#0D0D10',
    buttons: [
      { side: 'left', top: 104, length: 22 },
      { side: 'left', top: 146, length: 40 },
      { side: 'left', top: 196, length: 40 },
      { side: 'right', top: 162, length: 64 },
    ],
  },
  pixel: {
    label: 'Pixel 8',
    bezel: 7,
    radius: 36,
    frame: '#1B1C20',
    buttons: [
      { side: 'right', top: 132, length: 42 },
      { side: 'right', top: 194, length: 76 },
    ],
  },
};

const PREVIEW_SCREENS = 3;
const PREVIEW_MAX_SCALE = 0.74;
/** Below this scale three phones are too small to read, so one is shown at a time. */
const PREVIEW_MIN_SCALE_FOR_ALL = 0.4;
const DIALOG_MAX_WIDTH = 1080;
/** Gap between phones, before scaling. */
const PHONE_GAP = 36;
/** The arrow buttons and their gap to the phones, on each side (smaller below 640px). */
const ARROW_ROOM = 40 + 20;
const ARROW_ROOM_SMALL = 36 + 8;
/** The screens area's fixed parts: padding above and below, and the screen tabs with their gap. */
const BODY_FIXED_HEIGHT = 28 + 20 + 22 + 42;

function windowSize() {
  return `${window.innerWidth}x${window.innerHeight}`;
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

/**
 * The dialog's size and how its phones fit without scrolling: three side by side when they
 * can be drawn large enough, otherwise one at a time.
 */
function previewLayout(viewport: { width: number; height: number }, chromeHeight: number, device: TemplateDevice, phones: number) {
  const { bezel } = DEVICES[device];
  const frameWidth = 320 + 2 * bezel;
  const frameHeight = 640 + 2 * bezel;
  const width = Math.min(DIALOG_MAX_WIDTH, viewport.width - 32);
  const maxHeight = Math.min(viewport.height - 32, viewport.height * 0.94);
  const small = viewport.width < 640;
  const roomWidth = width - (small ? 32 : 48) - 2 * (small ? ARROW_ROOM_SMALL : ARROW_ROOM);
  const roomHeight = maxHeight - chromeHeight - BODY_FIXED_HEIGHT;
  const fit = (count: number) => Math.min(
    PREVIEW_MAX_SCALE,
    roomHeight / frameHeight,
    roomWidth / (count * frameWidth + (count - 1) * PHONE_GAP),
  );
  const all = fit(phones);
  const count = phones > 1 && all < PREVIEW_MIN_SCALE_FOR_ALL ? 1 : phones;
  const scale = Math.max(0.25, Math.floor((count === phones ? all : fit(1)) * 1000) / 1000);
  return { width, maxHeight, scale, count };
}

/** A screen in a phone frame, drawn at `scale`. Decorative. */
function DevicePhone({
  doc, pageId, theme, scale, device, active,
}: {
  doc: TemplateDoc;
  pageId: string;
  theme: ResolvedTheme;
  scale: number;
  device: TemplateDevice;
  active: boolean;
}) {
  const spec = DEVICES[device];
  const shadows = [
    `inset 0 0 0 ${Math.max(1, 1.5 * scale)}px rgba(255,255,255,0.12)`,
    '0 18px 36px rgba(20,20,60,0.20)',
    ...(active ? ['0 0 0 3px rgba(0,64,223,0.38)'] : []),
  ];
  return (
    <div aria-hidden className="relative shrink-0" style={{ width: (320 + 2 * spec.bezel) * scale, height: (640 + 2 * spec.bezel) * scale }}>
      {spec.buttons.map((button) => (
        <span
          key={`${button.side}-${button.top}`}
          className="absolute rounded-sm"
          style={{
            [button.side]: -2.5 * scale,
            top: button.top * scale,
            width: 3.5 * scale,
            height: button.length * scale,
            background: spec.frame,
          }}
        />
      ))}
      <div
        className="relative transition-shadow duration-300"
        style={{ padding: spec.bezel * scale, borderRadius: spec.radius * scale, background: spec.frame, boxShadow: shadows.join(', ') }}
      >
        <ScaledTemplateScreen doc={doc} pageId={pageId} theme={theme} scale={scale} radius={spec.radius - spec.bezel} device={device} />
      </div>
    </div>
  );
}

/** A two- or three-way switch of pill buttons, as in the dialog's header. */
function PillSwitch<T extends string | boolean>({
  label, value, options, onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-slate-200 bg-white p-1">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            value === option.value ? 'bg-[#0040DF] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {option.icon}{option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Three of a template's screens in phone frames, sized to fit the window, with light/dark and
 * phone switches. The arrows and the numbered tabs pick the screen in focus (the only one
 * shown when the window is too small for all three).
 */
export function TemplatePreviewDialog({
  doc, pages, themeName, selected, onClose, onUse,
}: {
  doc: TemplateDoc;
  /** The pages to show (the first three that exist); defaults to the template's first pages. */
  pages?: string[];
  themeName: string;
  selected: boolean;
  onClose: () => void;
  onUse: () => void;
}) {
  const [dark, setDark] = useState(doc.look.appearance === 'dark');
  const [device, setDevice] = useState<TemplateDevice>('iphone');
  const [focus, setFocus] = useState(0);
  const theme = useMemo(() => resolveTheme(doc, { ...defaultLookOf(doc), dark }), [doc, dark]);
  const shown = useMemo(() => {
    const wanted = pages?.length ? pages : doc.pages.map((page) => page.pageId);
    return wanted
      .map((pageId) => doc.pages.find((page) => page.pageId === pageId))
      .filter((page): page is TemplateDoc['pages'][number] => !!page)
      .slice(0, PREVIEW_SCREENS);
  }, [doc, pages]);

  // The header and footer are measured, so the phones get exactly the height that is left.
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [chromeHeight, setChromeHeight] = useState(230);
  useEffect(() => {
    const header = headerRef.current;
    const footer = footerRef.current;
    if (!header || !footer || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setChromeHeight(header.offsetHeight + footer.offsetHeight));
    observer.observe(header);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const [viewportWidth, viewportHeight] = useSyncExternalStore(subscribeToResize, windowSize, () => '1440x900').split('x').map(Number);
  const layout = previewLayout({ width: viewportWidth, height: viewportHeight }, chromeHeight, device, shown.length);
  const focused = Math.min(focus, Math.max(0, shown.length - 1));
  const visible = layout.count < shown.length ? shown.slice(focused, focused + 1) : shown;
  const step = (by: number) => setFocus((current) => (current + by + shown.length) % Math.max(1, shown.length));

  const closeRef = useRef<HTMLButtonElement>(null);
  const keysRef = useRef({ onClose, step });
  useEffect(() => { keysRef.current = { onClose, step }; });

  // On open: focus Close; Escape closes and the arrow keys change screen; the page stops
  // scrolling. On close, focus goes back where it was.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') keysRef.current.onClose();
      else if (event.key === 'ArrowLeft') keysRef.current.step(-1);
      else if (event.key === 'ArrowRight') keysRef.current.step(1);
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const tagline = typeof doc.tagline === 'string' && doc.tagline.trim() ? doc.tagline.trim() : null;
  /** One phone at a time: the other screens' tabs show just their number. */
  const compactTabs = visible.length < shown.length;
  const arrow = 'grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_4px_12px_rgba(20,20,60,0.08)] transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 sm:h-10 sm:w-10';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-preview-title"
        className="flex max-w-full flex-col overflow-hidden rounded-none bg-white shadow-2xl ring-1 ring-slate-200"
        style={{ width: layout.width, maxHeight: layout.maxHeight }}
      >
        <div ref={headerRef} className="relative flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0 flex-1 basis-[420px]">
            {/* Room on the right for Close, which sits in the corner until the controls fit beside the title. */}
            <div className="flex flex-wrap items-center gap-2 pr-11 lg:pr-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-indigo-500">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" aria-hidden />
                {themeName || 'Architectural Template'}
                {themeName && <span className="hidden sm:inline">· Architectural Template</span>}
              </span>
              <span className="rounded-md border border-slate-300 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600">
                v{doc.version}.0 Production
              </span>
            </div>
            <h2 id="template-preview-title" className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {doc.name}
              {tagline && <span className="text-base font-normal tracking-normal text-slate-700 sm:text-lg"> — {tagline}</span>}
            </h2>
            {doc.description && <p className="mt-1.5 hidden max-w-2xl text-[13px] leading-relaxed text-slate-700 sm:block">{doc.description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:mt-8">
            <PillSwitch
              label="Preview appearance"
              value={dark}
              onChange={setDark}
              options={[
                { value: false, label: 'Light', icon: <Sun className="h-3.5 w-3.5" aria-hidden /> },
                { value: true, label: 'Dark', icon: <Moon className="h-3.5 w-3.5" aria-hidden /> },
              ]}
            />
            <PillSwitch
              label="Preview phone"
              value={device}
              onChange={setDevice}
              options={(Object.keys(DEVICES) as TemplateDevice[]).map((id) => ({ value: id, label: DEVICES[id].label }))}
            />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:right-6 sm:top-5 lg:static"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto bg-slate-100 px-4 pb-5 pt-7 sm:px-6">
          <div className="flex w-full items-center justify-between gap-2 sm:gap-5">
            <button type="button" onClick={() => step(-1)} aria-label="Previous screen" disabled={shown.length < 2} className={arrow}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <div className="flex min-w-0 items-start justify-center" style={{ gap: PHONE_GAP * layout.scale }}>
              {visible.map((page) => (
                <DevicePhone
                  key={page.pageId}
                  doc={doc}
                  pageId={page.pageId}
                  theme={theme}
                  scale={layout.scale}
                  device={device}
                  active={visible.length > 1 && page.pageId === shown[focused]?.pageId}
                />
              ))}
            </div>
            <button type="button" onClick={() => step(1)} aria-label="Next screen" disabled={shown.length < 2} className={arrow}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div
            role="group"
            aria-label="Screens"
            className="mt-[22px] flex h-[42px] max-w-full shrink-0 items-center overflow-x-auto rounded-full border border-slate-300/70 bg-slate-200/60 p-1 [scrollbar-width:none]"
          >
            {shown.map((page, index) => (
              <button
                key={page.pageId}
                type="button"
                aria-pressed={index === focused}
                aria-label={`${index + 1}. ${page.label}`}
                onClick={() => setFocus(index)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 text-[13px] transition-colors ${
                  compactTabs && index !== focused ? 'px-3' : 'px-4'
                } ${index === focused ? 'bg-[#0040DF] font-medium text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {index === focused && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
                {compactTabs && index !== focused ? index + 1 : `${index + 1}. ${page.label}`}
              </button>
            ))}
          </div>
        </div>

        <div ref={footerRef} className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="hidden min-w-0 items-center gap-3 sm:flex">
            <span className="flex shrink-0 -space-x-1.5" aria-hidden>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white ring-2 ring-white">
                <Smartphone className="h-3 w-3" />
              </span>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-100 text-indigo-600 ring-2 ring-white">
                <Palette className="h-3 w-3" />
              </span>
            </span>
            <p className="text-xs text-slate-500">
              <span className="font-medium text-slate-800">{doc.pages.length} customer screens</span>
              {' · '}Fully tokenized with the Fintech Connect Design System
            </p>
          </div>
          {/* Shorter labels below 640px, so both buttons fit on one line. */}
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 whitespace-nowrap rounded-full border border-slate-400 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:flex-none sm:px-5"
            >
              Browse All<span className="hidden sm:inline"> Templates</span>
            </button>
            <button
              type="button"
              onClick={onUse}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0040DF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0036BF] sm:flex-none sm:px-5"
            >
              <Check className="h-4 w-4" aria-hidden />
              {selected ? 'Keep This Template' : <>Use This Template<span className="hidden sm:inline"> &amp; Customize</span></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
