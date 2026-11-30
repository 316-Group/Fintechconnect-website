'use client';

/** Template pictures for the builder: the theme card cover, the Preview dialog and scaled screens. */

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Moon, Sun, X } from 'lucide-react';
import { TemplateScreen } from './template-render';
import { defaultLookOf, resolveTheme, type ResolvedTheme } from './template-theme';
import type { TemplateDoc } from './template-types';

/** A template screen drawn at `scale`, cut to the phone's 320×640 display. Decorative. */
export const ScaledTemplateScreen = React.memo(function ScaledTemplateScreen({
  doc, pageId, theme, scale,
}: {
  doc: TemplateDoc;
  pageId: string;
  theme: ResolvedTheme;
  scale: number;
}) {
  return (
    <div data-theme-keep aria-hidden style={{ width: 320 * scale, height: 640 * scale, overflow: 'hidden', borderRadius: 28 * scale }}>
      <div style={{ width: 320, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <TemplateScreen doc={doc} pageId={pageId} theme={theme} height={640} />
      </div>
    </div>
  );
});

/** A few of the template's screens, scaled down side by side (decorative). */
export function TemplateCover({ doc, pages }: { doc: TemplateDoc; pages: string[] }) {
  const theme = useMemo(() => resolveTheme(doc, defaultLookOf(doc)), [doc]);
  const scale = 0.3;
  return (
    <div data-theme-keep aria-hidden className="pointer-events-none flex h-full items-start justify-center gap-3 pt-3">
      {pages.slice(0, 3).map((pageId) => (
        <div
          key={pageId}
          className="shrink-0 overflow-hidden rounded-t-[10px] shadow-[0_6px_16px_rgba(20,20,60,0.18)]"
          style={{ width: 320 * scale, height: 640 * scale }}
        >
          <div style={{ width: 320, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <TemplateScreen doc={doc} pageId={pageId} theme={theme} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────────── preview dialog ───────────────────────────── */

const PREVIEW_SCREENS = 3;
const PREVIEW_MAX_SCALE = 0.62;
/** Height of everything in the dialog besides the screens: header, captions, footer, padding. */
const PREVIEW_CHROME_HEIGHT = 250;

const gapFor = (scale: number) => (scale < 0.45 ? 10 : 20);

/** The largest scale (up to 0.62) at which three screens fit the window without scrolling. */
function previewScale(): number {
  const { innerWidth: width, innerHeight: height } = window;
  const byWidth = (width - 64 - 2 * 20) / (PREVIEW_SCREENS * 320);
  const byHeight = (Math.min(height * 0.92, height - 32) - PREVIEW_CHROME_HEIGHT) / 640;
  const scale = Math.max(0.25, Math.min(PREVIEW_MAX_SCALE, byWidth, byHeight));
  return Math.round(scale * 1000) / 1000;
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

/** Three of a template's screens, sized to fit the window, with a light/dark switch. */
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
  const theme = useMemo(() => resolveTheme(doc, { ...defaultLookOf(doc), dark }), [doc, dark]);
  const scale = useSyncExternalStore(subscribeToResize, previewScale, () => PREVIEW_MAX_SCALE);
  const gap = gapFor(scale);
  const shown = useMemo(() => {
    const wanted = pages?.length ? pages : doc.pages.map((page) => page.pageId);
    return wanted
      .map((pageId) => doc.pages.find((page) => page.pageId === pageId))
      .filter((page): page is TemplateDoc['pages'][number] => !!page)
      .slice(0, PREVIEW_SCREENS);
  }, [doc, pages]);
  const screensWidth = shown.length * 320 * scale + Math.max(0, shown.length - 1) * gap;
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  // On open: focus Close, close on Escape, stop the page scrolling; on close, restore focus.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-preview-title"
        className="flex max-h-[92vh] max-w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        style={{ width: Math.max(screensWidth + 48, 440) }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{themeName} · Template</p>
            <h2 id="template-preview-title" className="text-lg font-bold text-slate-900">{doc.name}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label="Preview appearance" className="flex rounded-lg bg-slate-100 p-1">
              {([['Light', false, Sun], ['Dark', true, Moon]] as const).map(([label, value, Icon]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={dark === value}
                  onClick={() => setDark(value)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    dark === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
                </button>
              ))}
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-slate-50 px-6 py-5">
          <div className="mx-auto flex justify-center" style={{ gap, width: screensWidth }}>
            {shown.map((page) => (
              <figure key={page.pageId} className="m-0 shrink-0">
                <figcaption className="mb-2 truncate text-xs font-semibold text-slate-600" style={{ maxWidth: 320 * scale }}>
                  {page.label}
                </figcaption>
                <div className="shadow-[0_10px_26px_rgba(20,20,60,0.16)] ring-1 ring-slate-900/5" style={{ borderRadius: 28 * scale }}>
                  <ScaledTemplateScreen doc={doc} pageId={page.pageId} theme={theme} scale={scale} />
                </div>
              </figure>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            {shown.length} of {doc.pages.length} screens. Your colours, font, text size and button shape are applied on the next step.
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onUse}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0040DF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0036BF]"
            >
              <Check className="h-4 w-4" aria-hidden /> {selected ? 'Keep this template' : 'Use this template'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
