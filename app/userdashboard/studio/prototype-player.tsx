'use client';

import React from 'react';
import { ArrowLeft, Play, RotateCcw, X } from 'lucide-react';
import type { PageId, TabId } from './phone-cards';
import { deviceDimensions, type DeviceType } from './topbar';
import { PhoneBezel, PhoneScreen, screenRadiusFor, type PrototypeScreen } from './prototype-board';
import { EASINGS, TEMPLATE_TRANSITION, type PrototypeFlow, type ProtoTransition } from './prototype-links';

/** How the Preview reached its current screen (set by whatever navigated). */
export type PreviewNav = { to: PageId; transition: ProtoTransition; back: boolean };

/** Selector for the screen the Preview shows; the Logic runtime only runs inside it. */
export const PREVIEW_SCOPE = '[data-prototype-current]';

type Leaving = { page: PageId; n: number; transition: ProtoTransition; back: boolean };

const OFFSETS = { left: [100, 0], right: [-100, 0], up: [0, 100], down: [0, -100] } as const;

/**
 * Plays the prototype in one phone: taps run the screen's connections and Logic, and moving to
 * another screen plays the connection's transition. Back reverses the transition that led to the
 * screen. `standalone` is the preview's own tab (a page on black); otherwise it's over the Studio.
 */
export function PrototypePlayer({
  device, page, pages, flows, flowId, onFlow, nav, canGoBack, onBack, onRestart, onClose,
  isDark, accent, fontClassName, onNavTab, renderScreen, standalone = false,
}: {
  standalone?: boolean;
  device: DeviceType;
  /** The screen to show (the Studio's active page). */
  page: PageId;
  pages: PrototypeScreen[];
  flows: PrototypeFlow[];
  flowId: string | null;
  onFlow: (flowId: string) => void;
  nav: PreviewNav | null;
  canGoBack: boolean;
  onBack: () => void;
  onRestart: () => void;
  onClose: () => void;
  isDark: boolean;
  accent: string;
  fontClassName: string;
  onNavTab: (tab: TabId) => void;
  renderScreen: (page: PrototypeScreen) => React.ReactNode;
}) {
  const dims = deviceDimensions(device);
  const [shown, setShown] = React.useState<{ page: PageId; n: number }>({ page, n: 0 });
  const [leaving, setLeaving] = React.useState<Leaving | null>(null);
  // A new screen: the one shown so far animates out while the new one comes in.
  if (page !== shown.page) {
    const how = nav && nav.to === page ? nav : null;
    const transition = how?.transition ?? TEMPLATE_TRANSITION;
    setLeaving(transition.type === 'instant' || transition.duration <= 0
      ? null
      : { ...shown, transition, back: how?.back ?? false });
    setShown({ page, n: shown.n + 1 });
  }

  const incomingRef = React.useRef<HTMLDivElement>(null);
  const outgoingRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (!leaving) return;
    const incoming = incomingRef.current;
    const outgoing = outgoingRef.current;
    if (!incoming || !outgoing) return;
    const { transition, back } = leaving;
    const timing: KeyframeAnimationOptions = { duration: transition.duration, easing: EASINGS[transition.easing].css, fill: 'both' };
    const [dx, dy] = OFFSETS[transition.direction];
    const at = (k: number) => `translate(${dx * k}%, ${dy * k}%)`;
    const animations: Animation[] = [];
    // Forward, the new screen is on top; going back, the old one leaves on top.
    incoming.style.zIndex = back ? '1' : '2';
    outgoing.style.zIndex = back ? '2' : '1';
    if (transition.type === 'dissolve') {
      animations.push(back
        ? outgoing.animate([{ opacity: 1 }, { opacity: 0 }], timing)
        : incoming.animate([{ opacity: 0 }, { opacity: 1 }], timing));
    } else if (transition.type === 'push') {
      animations.push(
        incoming.animate([{ transform: at(back ? -1 : 1) }, { transform: at(0) }], timing),
        outgoing.animate([{ transform: at(0) }, { transform: at(back ? 1 : -1) }], timing),
      );
    } else {
      animations.push(back
        ? outgoing.animate([{ transform: at(0) }, { transform: at(1) }], timing)
        : incoming.animate([{ transform: at(1) }, { transform: at(0) }], timing));
      const under = back ? incoming : outgoing;
      animations.push(under.animate([{ filter: `brightness(${back ? 0.82 : 1})` }, { filter: `brightness(${back ? 1 : 0.82})` }], timing));
    }
    let cancelled = false;
    Promise.all(animations.map((animation) => animation.finished))
      .then(() => { if (!cancelled) setLeaving(null); })
      .catch(() => { /* replaced by a newer transition */ });
    return () => {
      cancelled = true;
      animations.forEach((animation) => animation.cancel());
    };
  }, [leaving]);

  // Fit the phone to the window.
  const [viewport, setViewport] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  React.useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const scale = Math.min(1, (viewport.h - 150) / (dims.h + 24), (viewport.w - 48) / (dims.w + 24));

  // Esc closes, ← goes back, R restarts.
  const keys = React.useRef({ onClose, onBack, onRestart, canGoBack });
  React.useLayoutEffect(() => { keys.current = { onClose, onBack, onRestart, canGoBack }; });
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'Escape') keys.current.onClose();
      else if (event.key === 'ArrowLeft' && keys.current.canGoBack) keys.current.onBack();
      else if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey) keys.current.onRestart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const label = (id: PageId) => pages.find((item) => item.id === id)?.label ?? id;

  // The tab's title follows the screen.
  const flowName = flows.find((flow) => flow.id === flowId)?.name ?? flows[0]?.name ?? 'Prototype';
  React.useEffect(() => {
    if (standalone) document.title = `${label(page)} · ${flowName} · Preview`;
  });
  // The screen going away keeps its key, so it isn't redrawn (or scrolled back to the top).
  const layers = [
    ...(leaving ? [{ page: leaving.page, n: leaving.n, current: false }] : []),
    { page: shown.page, n: shown.n, current: true },
  ];

  return (
    // data-theme-keep: the player is dark in both themes (the Studio's dark theme would lighten it).
    <div
      data-theme-keep
      {...(standalone
        ? { role: 'main', 'aria-label': 'Prototype preview' }
        : { role: 'dialog', 'aria-modal': true, 'aria-label': 'Prototype preview' })}
      className={`fixed inset-0 z-[250] flex flex-col ${standalone ? 'bg-black' : 'bg-slate-950/80 backdrop-blur-sm'}`}
    >
      <header className="flex h-14 shrink-0 items-center gap-3 px-5 text-white">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#0040DF]"><Play className="h-3.5 w-3.5 fill-current" /></span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/50">Preview</p>
          {flows.length > 1 ? (
            <select
              aria-label="Flow"
              value={flowId ?? ''}
              onChange={(event) => onFlow(event.target.value)}
              className="-ml-1 max-w-[220px] rounded bg-transparent text-[13px] font-semibold text-white outline-none hover:bg-white/10 [&>option]:text-slate-900"
            >
              {flows.map((flow) => <option key={flow.id} value={flow.id}>{flow.name}</option>)}
            </select>
          ) : (
            <p className="truncate text-[13px] font-semibold">{flows[0]?.name ?? 'Prototype'}</p>
          )}
        </div>
        <p className="mx-auto truncate text-[13px] font-medium text-white/80">{label(page)}</p>
        <button type="button" onClick={onBack} disabled={!canGoBack} title="Back (←)"
          className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-white/85 hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button type="button" onClick={onRestart} title="Restart the flow (R)"
          className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-white/85 hover:bg-white/10">
          <RotateCcw className="h-4 w-4" /> Restart
        </button>
        <button type="button" onClick={onClose} title={standalone ? 'Close this tab (Esc)' : 'Close (Esc)'} aria-label="Close preview"
          className="grid h-8 w-8 place-items-center rounded-lg text-white/85 hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 items-center justify-center pb-6">
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
          <PhoneBezel device={device} className="ring-1 ring-white/15">
            <div className={`relative overflow-hidden ${screenRadiusFor(device)}`} style={{ height: dims.h }}>
              {layers.map((layer) => (
                <div
                  key={`screen-${layer.n}`}
                  ref={layer.current ? incomingRef : outgoingRef}
                  data-prototype-current={layer.current ? '' : undefined}
                  className="absolute inset-0"
                >
                  <PhoneScreen
                    device={device} pageId={layer.page} isDark={isDark} accent={accent} fontClassName={fontClassName}
                    onNavTab={layer.current ? onNavTab : () => {}} className="absolute inset-0"
                  >
                    {renderScreen({ id: layer.page, label: label(layer.page) })}
                  </PhoneScreen>
                </div>
              ))}
            </div>
          </PhoneBezel>
        </div>
      </div>
      <p className="pb-4 text-center text-[11px] font-medium text-white/45">
        Use the app as a user would · ← Back · R Restart · Esc Close
      </p>
    </div>
  );
}
