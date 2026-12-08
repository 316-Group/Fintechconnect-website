'use client';

import React from 'react';
import { CornerUpLeft, Play, Plus, RotateCcw } from 'lucide-react';
import { BottomDockTabBar, TAB_TO_PAGE, type PageId, type TabId } from './phone-cards';
import { StudioTemplateLookContext, useStudioTemplateTheme } from './template-module';
import { TemplateNavBar } from '../templates/template-render';
import { colorOf, fillOf } from '../templates/template-theme';
import { deviceDimensions, type DeviceType } from './topbar';
import { findElementById } from './edit-context';
import { logicKey, partChain } from './logictab';
import {
  TRANSITION_TYPES, eventLabel, type BoardPositions, type PrototypeFlow, type ProtoLink, type ProtoSelection,
} from './prototype-links';

export type PrototypeScreen = { id: PageId; label: string };

const BLUE = '#0040DF';

/* ═══════════════════════════ Phone pieces (board and Preview) ═══════════════════════════ */

const frameRadiusFor = (device: DeviceType) =>
  device === 'iphone' ? 'rounded-[42px]' : device === 'pixel' ? 'rounded-[32px]' : 'rounded-[24px]';
export const screenRadiusFor = (device: DeviceType) =>
  device === 'iphone' ? 'rounded-[32px]' : device === 'pixel' ? 'rounded-[24px]' : 'rounded-[18px]';

/** The phone's body: bezel, notch and the screen area (children). */
export function PhoneBezel({ device, className = '', children }: {
  device: DeviceType;
  className?: string;
  children: React.ReactNode;
}) {
  const dims = deviceDimensions(device);
  return (
    // data-theme-keep: the phone shows the app's own colours, even in the studio's dark mode.
    <div data-theme-keep className="relative">
      <div
        data-prototype-frame
        className={`relative border-[3px] border-[#1d2b52] bg-[#101c3a] p-[9px] shadow-2xl ${frameRadiusFor(device)} ${className}`}
        style={{ width: dims.w + 18 }}
      >
        {device === 'iphone' ? (
          <div className="absolute left-1/2 top-[16px] z-30 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-black" />
        ) : device === 'pixel' ? (
          <div className="absolute left-1/2 top-[16px] z-30 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-black" />
        ) : null}
        {children}
      </div>
    </div>
  );
}

/** One screen of the app: status bar, the page's content (children) and the tab bar. */
export function PhoneScreen({
  device, pageId, isDark, accent, fontClassName, onNavTab, className = '', style, children,
}: {
  device: DeviceType;
  pageId: PageId;
  isDark: boolean;
  accent: string;
  fontClassName: string;
  onNavTab: (tab: TabId) => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const dims = deviceDimensions(device);
  const template = React.useContext(StudioTemplateLookContext)?.doc ?? null;
  const templateTheme = useStudioTemplateTheme(template, accent, isDark);
  return (
    <div
      data-prototype-screen
      className={`${fontClassName} flex w-full flex-col overflow-hidden ${screenRadiusFor(device)} ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#F7F8FF] text-slate-900'} ${className || 'relative'}`}
      style={{
        height: dims.h,
        ...(template && templateTheme ? {
          background: fillOf(template.screen.bg, templateTheme),
          color: colorOf(template.screen.text, templateTheme),
        } : {}),
        ...style,
      }}
    >
      <div className={`flex h-8 shrink-0 items-end justify-between px-6 pb-1 text-[8px] font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
        <span>09:41</span>
        <span className="flex items-center gap-0.5">
          <span className={`h-2 w-2 rounded-sm border ${isDark ? 'border-slate-300' : 'border-slate-700'}`} />
          <span className={`h-2 w-2 rounded-sm border ${isDark ? 'border-slate-300' : 'border-slate-700'}`} />
          <span className={`h-2 w-3 rounded-sm border ${isDark ? 'border-slate-300' : 'border-slate-700'}`} />
        </span>
      </div>
      <div data-prototype-viewport className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3 pb-20 pt-1">
        <div className="relative min-h-full">{children}</div>
      </div>
      {template?.nav && templateTheme ? (
        !(template.nav.hideOn ?? []).includes(pageId) && (
          <TemplateNavBar
            nav={template.nav}
            pageId={pageId}
            theme={templateTheme}
            onTab={(tab) => { if (tab in TAB_TO_PAGE) onNavTab(tab as TabId); }}
          />
        )
      ) : (
        <BottomDockTabBar activePage={pageId} isDark={isDark} onNavTab={onNavTab} />
      )}
    </div>
  );
}

/* ═══════════════════════════ Board ═══════════════════════════ */

/** The board's padding and the gap between phones in the default row. */
const BOARD_PAD_X = 56;
const BOARD_PAD_TOP = 24;
const BOARD_PAD_BOTTOM = 64;
const BOARD_GAP = 64;

/**
 * The canvas in Prototype mode: all of the app's screens side by side, each in its own
 * phone frame with the screen's name above its top-left corner, and the connections between
 * them drawn as arrows. Clicking a layer selects it; dragging its ⊕ handle onto a screen
 * connects it to that screen (as in Figma). Dragging a phone by its name or its bezel moves
 * it around the board. The phones don't react to taps here; the Preview plays them.
 */
export function PrototypeBoard({
  device, zoom, onZoom, pages, positions, onPositionsChange, flows, links, selection, onSelect, onConnect,
  onDeleteLink, accent, isDark, fontClassName, renderScreen,
}: {
  device: DeviceType; zoom: number; onZoom: (z: number) => void;
  pages: PrototypeScreen[];
  /** Where the user has moved phones to. Phones not in it sit in the default row. */
  positions: BoardPositions;
  onPositionsChange: (positions: BoardPositions) => void;
  flows: PrototypeFlow[];
  links: ProtoLink[];
  selection: ProtoSelection | null;
  onSelect: (selection: ProtoSelection | null) => void;
  /** A layer dragged onto a screen. */
  onConnect: (source: { pageId: PageId; moduleId: ProtoSelection['moduleId']; elementId: string | null }, target: PageId) => void;
  onDeleteLink: (link: ProtoLink) => void;
  accent: string; isDark: boolean;
  /** The class of the font the phone screens use. */
  fontClassName: string;
  renderScreen: (page: PrototypeScreen) => React.ReactNode;
}) {
  const dims = deviceDimensions(device);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const rowRef = React.useRef<HTMLDivElement>(null);
  const zoomRef = React.useRef(zoom);
  React.useEffect(() => { zoomRef.current = zoom; }, [zoom]);

  // Ctrl/Cmd + scroll zooms the board, as on the design canvas (not the browser page).
  React.useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const next = Math.round(zoomRef.current * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
      onZoom(Math.min(400, Math.max(25, next)));
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [onZoom]);

  // Picking a screen elsewhere (the Flows panel) brings its phone into view. (On opening,
  // the board starts at the first screen, so the flow reads from the left.)
  const selectedPage = selection?.pageId ?? null;
  const shownPageRef = React.useRef(selectedPage);
  // When the board itself was just pressed: the user can already see what they picked, and
  // scrolling would slide the board under a phone they've started dragging.
  const boardPressedAt = React.useRef(0);
  React.useEffect(() => {
    if (shownPageRef.current === selectedPage) return;
    shownPageRef.current = selectedPage;
    if (!selectedPage || performance.now() - boardPressedAt.current < 600) return;
    const container = scrollRef.current;
    const box = container?.querySelector(`[data-prototype-page="${selectedPage}"]`)?.getBoundingClientRect();
    const view = container?.getBoundingClientRect();
    // Only scroll when the phone is out of view (a click on a visible phone shouldn't move the
    // board), and only the board (scrollIntoView would also scroll the Studio's own layout).
    if (container && box && view) {
      const outX = box.left < view.left || box.right > view.right;
      const outY = box.top < view.top || box.bottom > view.bottom;
      if (outX || outY) {
        container.scrollBy({
          left: outX ? box.left + box.width / 2 - (view.left + view.width / 2) : 0,
          top: outY ? box.top - view.top - 24 : 0,
          behavior: 'smooth',
        });
      }
    }
  }, [selectedPage]);

  // Each phone sits at its saved spot, or in the default left-to-right row.
  const phoneW = dims.w + 18;
  const sectionH = dims.h + 24 + 30; // the bezel plus the name row above it
  const [moving, setMoving] = React.useState<{ pageId: PageId; x: number; y: number } | null>(null);
  const placed = pages.map((page, index) => ({
    page,
    pos: moving?.pageId === page.id ? moving : positions[page.id] ?? { x: BOARD_PAD_X + index * (phoneW + BOARD_GAP), y: BOARD_PAD_TOP },
  }));
  const boardW = Math.max(0, ...placed.map(({ pos }) => pos.x + phoneW)) + BOARD_PAD_X;
  const boardH = Math.max(0, ...placed.map(({ pos }) => pos.y + sectionH)) + BOARD_PAD_BOTTOM;
  const moved = pages.some((page) => positions[page.id]);

  // Drag a phone by its name row or its bezel (presses on the screen itself pick layers).
  const startMove = (pageId: PageId, origin: { x: number; y: number }) => (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest('[data-prototype-screen]')) return;
    event.preventDefault(); // no text selection while dragging
    const scale = zoomRef.current / 100;
    const startX = event.clientX;
    const startY = event.clientY;
    let last: { x: number; y: number } | null = null;
    const move = (ev: PointerEvent) => {
      if (!last && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) return;
      last = {
        x: Math.max(0, Math.round(origin.x + (ev.clientX - startX) / scale)),
        y: Math.max(0, Math.round(origin.y + (ev.clientY - startY) / scale)),
      };
      setMoving({ pageId, ...last });
    };
    const finish = (commit: boolean) => () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      setMoving(null);
      if (!last) return;
      if (commit) onPositionsChange({ ...positions, [pageId]: last });
      // A drag isn't a click: don't let it also press the name button.
      const swallow = (ev: MouseEvent) => { ev.stopPropagation(); ev.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
    };
    const onUp = finish(true);
    const onCancel = finish(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  };

  const linkCount = links.reduce((count, link) => count + link.sourcePages.filter((page) => pages.some((p) => p.id === page)).length, 0);

  return (
    <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-gradient-to-b from-[#EEF0FB] via-[#F6F7FE] to-[#EEF0FB]">
      <div className="flex h-10 shrink-0 items-center justify-center">
        <p className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-[10.5px] font-medium text-slate-500 shadow-sm">
          <span className="grid h-4 w-4 place-items-center rounded bg-[#0040DF]/10 text-[#0040DF]"><Plus className="h-3 w-3" /></span>
          Click a layer, then drag its handle onto a screen to link them.
          <span className="text-slate-400">· {pages.length} screens · {linkCount} {linkCount === 1 ? 'connection' : 'connections'} · {Math.round(zoom)}%</span>
        </p>
        {moved && (
          <button
            type="button"
            onClick={() => onPositionsChange({})}
            title="Put the screens back in a row"
            className="absolute right-5 top-12 z-30 flex items-center gap-1 whitespace-nowrap rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[10.5px] font-medium text-slate-500 shadow-sm hover:text-slate-900"
          >
            <RotateCcw className="h-3 w-3" /> Reset layout
          </button>
        )}
      </div>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto" onPointerDown={(event) => {
        // A click on the empty board clears the selection.
        if (event.target === event.currentTarget || event.target === rowRef.current) onSelect(null);
      }}>
        <div
          ref={rowRef}
          className="relative"
          style={{ zoom: zoom / 100, width: boardW, height: boardH }}
          onPointerDownCapture={() => { boardPressedAt.current = performance.now(); }}
        >
          {placed.map(({ page, pos }) => {
            const active = page.id === selectedPage;
            const starts = flows.filter((flow) => flow.startPage === page.id);
            const dragging = moving?.pageId === page.id;
            return (
              <section
                key={page.id}
                data-prototype-page={page.id}
                aria-label={`${page.label} screen`}
                onPointerDown={startMove(page.id, pos)}
                className={`absolute select-none ${dragging ? 'z-10 cursor-grabbing' : 'cursor-grab'}`}
                style={{ left: pos.x, top: pos.y }}
              >
                <div className="mb-2.5 flex items-center gap-2" style={{ width: phoneW }}>
                  <button
                    type="button"
                    data-proto-ui
                    onClick={() => onSelect({ pageId: page.id, moduleId: null, elementId: null, linkId: null })}
                    title="Click to select · drag to move"
                    className={`min-w-0 truncate text-left text-[13px] font-semibold ${dragging ? 'cursor-grabbing' : 'cursor-grab'} ${active ? 'text-[#0040DF]' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {page.label}
                  </button>
                  {starts.map((flow) => (
                    <span key={flow.id} title={`${flow.name} starts here`}
                      className="flex shrink-0 items-center gap-1 rounded-full bg-[#0040DF] px-1.5 py-0.5 text-[9px] font-bold text-white">
                      <Play className="h-2.5 w-2.5 fill-current" /> {flow.name}
                    </span>
                  ))}
                  <span className="ml-auto shrink-0 text-[10px] font-medium text-slate-400">{dims.w} × {dims.h}</span>
                </div>
                <PhoneBezel
                  device={device}
                  className={`${active && !selection?.moduleId ? 'outline outline-2 outline-offset-4 outline-[#0040DF]' : 'ring-1 ring-white/10'} ${dragging ? 'shadow-[0_30px_60px_-20px_rgba(15,23,42,0.45)]' : ''}`}
                >
                  <PhoneScreen
                    device={device} pageId={page.id} isDark={isDark} accent={accent}
                    fontClassName={fontClassName} onNavTab={() => {}}
                    className="relative cursor-default"
                  >
                    {renderScreen(page)}
                  </PhoneScreen>
                </PhoneBezel>
              </section>
            );
          })}
          <ConnectionsOverlay
            rowRef={rowRef}
            zoom={zoom}
            pages={pages}
            links={links}
            selection={selection}
            onSelect={onSelect}
            onConnect={onConnect}
            onDeleteLink={onDeleteLink}
          />
        </div>
      </div>
    </main>
  );
}

/* ═══════════════════════════ Connections overlay ═══════════════════════════ */

type Rect = { x: number; y: number; w: number; h: number };
type Arrow = { id: string; link: ProtoLink; page: PageId; d: string; start: { x: number; y: number }; mid: { x: number; y: number } };
type BackBadge = { id: string; link: ProtoLink; page: PageId; x: number; y: number };
type Geometry = {
  /** What was measured, as text: a new measurement that matches it is not stored (no re-render). */
  signature: string;
  w: number; h: number;
  arrows: Arrow[];
  backs: BackBadge[];
  selected: Rect | null;
  hover: Rect | null;
  /** The frame a drag is over. */
  dropFrame: Rect | null;
};
type Pick = { pageId: PageId; moduleId: NonNullable<ProtoSelection['moduleId']>; elementId: string | null };

const EMPTY_GEOMETRY: Geometry = { signature: '', w: 0, h: 0, arrows: [], backs: [], selected: null, hover: null, dropFrame: null };

/** The layer under a pointer on the board, picked like the Preview resolves a tap: the innermost part with a connection, else the innermost part. */
function pickAt(target: Element, links: ProtoLink[]): Pick | null {
  const section = target.closest<HTMLElement>('[data-prototype-page]');
  const host = target.closest<HTMLElement>('[data-studio-tinker-host]');
  const pageId = section?.dataset.prototypePage as PageId | undefined;
  const moduleId = host?.dataset.studioTinkerHost as Pick['moduleId'] | undefined;
  if (!section || !host || !pageId || !moduleId || !section.contains(host)) return null;
  const chain = partChain(target, host);
  const withLink = [...chain, null].find((elementId) =>
    links.some((link) => link.key === logicKey(moduleId, elementId) && link.sourcePages.includes(pageId)));
  return { pageId, moduleId, elementId: withLink !== undefined ? withLink : chain[0] ?? null };
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The arrows, selection outline and ⊕ handle over the phones. It also takes the board's
 * pointer input: clicks inside a phone pick layers instead of pressing the app's buttons.
 * Its state (hover, drag) is kept here so moving the pointer doesn't re-render the phones.
 */
function ConnectionsOverlay({
  rowRef, zoom, pages, links, selection, onSelect, onConnect, onDeleteLink,
}: {
  rowRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
  pages: PrototypeScreen[];
  links: ProtoLink[];
  selection: ProtoSelection | null;
  onSelect: (selection: ProtoSelection | null) => void;
  onConnect: (source: { pageId: PageId; moduleId: ProtoSelection['moduleId']; elementId: string | null }, target: PageId) => void;
  onDeleteLink: (link: ProtoLink) => void;
}) {
  const [geometry, setGeometry] = React.useState<Geometry>(EMPTY_GEOMETRY);
  const [hover, setHover] = React.useState<Pick | null>(null);
  const [drag, setDrag] = React.useState<{ x: number; y: number; over: PageId | null } | null>(null);

  const latest = React.useRef({ zoom, pages, links, selection, hover, drag, onSelect, onConnect, onDeleteLink });
  React.useLayoutEffect(() => {
    latest.current = { zoom, pages, links, selection, hover, drag, onSelect, onConnect, onDeleteLink };
  });

  /* ── Geometry: measured from the phones' DOM, in the row's own (unzoomed) pixels ── */

  const frameRef = React.useRef(0);
  const measure = React.useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const { zoom: z100, pages: boardPages, links: all, selection: sel, hover: over, drag: dragging } = latest.current;
    const z = z100 / 100;
    const base = row.getBoundingClientRect();
    const rel = (r: DOMRect): Rect => ({ x: (r.left - base.left) / z, y: (r.top - base.top) / z, w: r.width / z, h: r.height / z });
    const section = (page: PageId) => row.querySelector<HTMLElement>(`[data-prototype-page="${page}"]`);
    const frameOf = (page: PageId) => {
      const frame = section(page)?.querySelector<HTMLElement>('[data-prototype-frame]');
      return frame ? rel(frame.getBoundingClientRect()) : null;
    };
    const layerRect = (page: PageId, moduleId: string, elementId: string | null): Rect | null => {
      const phone = section(page);
      const host = phone?.querySelector<HTMLElement>(`[data-studio-tinker-host="${CSS.escape(moduleId)}"]`);
      const element = host && (elementId ? findElementById(host, elementId) : host);
      const viewport = phone?.querySelector<HTMLElement>('[data-prototype-viewport]');
      if (!element || !viewport) return null;
      const r = rel(element.getBoundingClientRect());
      if (r.w === 0 && r.h === 0) return null;
      // Parts scrolled out of the phone's screen are pinned to its top or bottom edge.
      const v = rel(viewport.getBoundingClientRect());
      const top = Math.min(Math.max(r.y, v.y), v.y + v.h);
      const bottom = Math.max(Math.min(r.y + r.h, v.y + v.h), v.y);
      return { x: r.x, y: top, w: r.w, h: Math.max(0, bottom - top) };
    };

    const arrows: Arrow[] = [];
    const backs: BackBadge[] = [];
    const incoming = new Map<PageId, number>();
    const onBoard = new Set(boardPages.map((page) => page.id));
    for (const link of all) {
      for (const page of link.sourcePages) {
        if (!onBoard.has(page)) continue;
        const source = layerRect(page, link.moduleId, link.elementId);
        if (!source) continue;
        if (link.action === 'back') {
          backs.push({ id: `${link.id}@${page}`, link, page, x: source.x + source.w + 6, y: source.y + source.h / 2 });
          continue;
        }
        if (!link.target || link.target === page || !onBoard.has(link.target)) continue;
        const target = frameOf(link.target);
        if (!target) continue;
        const slot = incoming.get(link.target) ?? 0;
        incoming.set(link.target, slot + 1);
        const ey = target.y + 70 + (slot % 12) * 18;
        const forward = source.x + source.w / 2 <= target.x;
        const sx = forward ? source.x + source.w : source.x;
        const sy = source.y + source.h / 2;
        const ex = forward ? target.x - 3 : target.x + target.w + 3;
        const sign = forward ? 1 : -1;
        const dx = Math.max(48, Math.abs(ex - sx) / 2.4) * sign;
        const c1 = { x: sx + dx, y: sy };
        const c2 = { x: ex - dx, y: ey };
        arrows.push({
          id: `${link.id}@${page}`, link, page,
          start: { x: sx, y: sy },
          d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
          mid: { x: (sx + 3 * c1.x + 3 * c2.x + ex) / 8, y: (sy + 3 * c1.y + 3 * c2.y + ey) / 8 },
        });
      }
    }
    const selected = sel?.moduleId ? layerRect(sel.pageId, sel.moduleId, sel.elementId) : null;
    const hovered = over && !(sel && over.pageId === sel.pageId && over.moduleId === sel.moduleId && over.elementId === sel.elementId)
      ? layerRect(over.pageId, over.moduleId, over.elementId) : null;
    const dropFrame = dragging?.over ? frameOf(dragging.over) : null;
    const w = Math.round(base.width / z);
    const h = Math.round(base.height / z);
    const signature = JSON.stringify([
      w, h, selected, hovered, dropFrame,
      arrows.map((a) => [a.id, a.d, a.link.event, a.link.transition.type, a.link.triggerId]),
      backs.map((b) => [b.id, Math.round(b.x), Math.round(b.y)]),
    ]);
    setGeometry((previous) => (previous.signature === signature ? previous : {
      signature, w, h, arrows, backs, selected, hover: hovered, dropFrame,
    }));
  }, [rowRef]);

  const schedule = React.useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      measure();
    });
  }, [measure]);

  // After every render (links, selection, zoom…), on any scroll inside the phones, on resize,
  // and now and then for images and fonts that load late.
  React.useLayoutEffect(() => { schedule(); });
  React.useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    row.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    const timer = window.setInterval(schedule, 700);
    return () => {
      row.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      window.clearInterval(timer);
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [rowRef, schedule]);

  /* ── Pointer input on the phones ── */

  React.useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const insideScreen = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      return target && !target.closest('[data-proto-ui]') && target.closest('[data-prototype-screen]') ? target : null;
    };
    const block = (event: Event) => {
      if (!insideScreen(event)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const target = insideScreen(event);
      if (!target) {
        // The phone's bezel selects its screen.
        const element = event.target instanceof Element ? event.target : null;
        const page = element && !element.closest('[data-proto-ui]') && element.closest('[data-prototype-frame]')
          ? element.closest<HTMLElement>('[data-prototype-page]')?.dataset.prototypePage as PageId | undefined
          : undefined;
        if (page) latest.current.onSelect({ pageId: page, moduleId: null, elementId: null, linkId: null });
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      const { links: all, onSelect: select } = latest.current;
      const pick = pickAt(target, all);
      const pageId = target.closest<HTMLElement>('[data-prototype-page]')?.dataset.prototypePage as PageId | undefined;
      if (!pageId) return;
      if (!pick) {
        select({ pageId, moduleId: null, elementId: null, linkId: null });
        return;
      }
      const key = logicKey(pick.moduleId, pick.elementId);
      const link = all.find((item) => item.key === key && item.sourcePages.includes(pick.pageId));
      select({ ...pick, linkId: link?.id ?? null });
    };
    const onPointerMove = (event: PointerEvent) => {
      if (latest.current.drag) return;
      const target = insideScreen(event);
      const pick = target ? pickAt(target, latest.current.links) : null;
      setHover((current) => (sameJson(current, pick) ? current : pick));
    };
    const onPointerLeave = () => setHover(null);

    row.addEventListener('pointerdown', onPointerDown, true);
    row.addEventListener('mousedown', block, true);
    row.addEventListener('click', block, true);
    row.addEventListener('dblclick', block, true);
    row.addEventListener('pointermove', onPointerMove);
    row.addEventListener('pointerleave', onPointerLeave);
    return () => {
      row.removeEventListener('pointerdown', onPointerDown, true);
      row.removeEventListener('mousedown', block, true);
      row.removeEventListener('click', block, true);
      row.removeEventListener('dblclick', block, true);
      row.removeEventListener('pointermove', onPointerMove);
      row.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [rowRef]);

  // Delete removes the selected connection; Escape clears the selection.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const { selection: sel, links: all, onSelect: select, onDeleteLink: remove } = latest.current;
      if (event.key === 'Escape' && sel) {
        select(null);
      } else if ((event.key === 'Delete' || event.key === 'Backspace') && sel?.linkId) {
        const link = all.find((item) => item.id === sel.linkId);
        if (link) {
          event.preventDefault();
          remove(link);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ── Dragging a connection from the ⊕ handle ── */

  const toRow = (clientX: number, clientY: number) => {
    const base = rowRef.current?.getBoundingClientRect();
    const z = zoom / 100;
    return base ? { x: (clientX - base.left) / z, y: (clientY - base.top) / z } : { x: 0, y: 0 };
  };
  const pageUnder = (clientX: number, clientY: number): PageId | null => {
    const section = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-prototype-page]');
    return (section?.dataset.prototypePage as PageId | undefined) ?? null;
  };

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!selection?.moduleId || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const source = { pageId: selection.pageId, moduleId: selection.moduleId, elementId: selection.elementId };
    event.currentTarget.setPointerCapture(event.pointerId);
    const move = (ev: PointerEvent) => {
      const point = toRow(ev.clientX, ev.clientY);
      const over = pageUnder(ev.clientX, ev.clientY);
      setDrag({ ...point, over: over && over !== source.pageId ? over : null });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setDrag(null);
      const over = pageUnder(ev.clientX, ev.clientY);
      if (over && over !== source.pageId) latest.current.onConnect(source, over);
    };
    const cancel = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    move(event.nativeEvent);
  };

  const selectedRect = geometry.selected;
  const handle = selectedRect ? { x: selectedRect.x + selectedRect.w, y: selectedRect.y + selectedRect.h / 2 } : null;
  const selectedLinkId = selection?.linkId ?? null;
  const selectedArrow = geometry.arrows.find((arrow) => arrow.link.id === selectedLinkId && arrow.page === selection?.pageId)
    ?? geometry.arrows.find((arrow) => arrow.link.id === selectedLinkId);
  const chip = selectedArrow
    ? `${eventLabel(selectedArrow.link.event)} → ${TRANSITION_TYPES.find((t) => t.value === selectedArrow.link.transition.type)?.label ?? 'Instant'}`
    : null;

  const selectArrow = (arrow: { link: ProtoLink; page: PageId }) => (event: React.PointerEvent) => {
    event.stopPropagation();
    onSelect({ pageId: arrow.page, moduleId: arrow.link.moduleId, elementId: arrow.link.elementId, linkId: arrow.link.id });
  };

  return (
    <div className="pointer-events-none absolute left-0 top-0 z-20" style={{ width: geometry.w, height: geometry.h }}>
      <svg width={geometry.w} height={geometry.h} className="absolute left-0 top-0 overflow-visible">
        <defs>
          <marker id="proto-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={BLUE} />
          </marker>
          <marker id="proto-arrow-faint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#7d93d8" />
          </marker>
        </defs>
        {geometry.arrows.map((arrow) => {
          const selected = arrow.link.id === selectedLinkId;
          const template = arrow.link.triggerId === null;
          return (
            <g key={arrow.id} data-proto-ui>
              <path d={arrow.d} fill="none" stroke="transparent" strokeWidth={14}
                className="pointer-events-auto cursor-pointer" onPointerDown={selectArrow(arrow)} />
              <path
                d={arrow.d} fill="none"
                stroke={selected || !template ? BLUE : '#7d93d8'}
                strokeWidth={selected ? 2.6 : 1.6}
                strokeDasharray={template ? '6 5' : undefined}
                opacity={selectedLinkId && !selected ? 0.45 : 1}
                markerEnd={`url(#${selected || !template ? 'proto-arrow' : 'proto-arrow-faint'})`}
              />
              <circle cx={arrow.start.x} cy={arrow.start.y} r={selected ? 3.6 : 2.6}
                fill={selected || !template ? BLUE : '#7d93d8'} opacity={selectedLinkId && !selected ? 0.45 : 1} />
            </g>
          );
        })}
        {geometry.hover && (
          <rect x={geometry.hover.x} y={geometry.hover.y} width={geometry.hover.w} height={geometry.hover.h}
            fill="none" stroke={BLUE} strokeOpacity={0.55} strokeWidth={1} rx={3} />
        )}
        {selectedRect && (
          <rect x={selectedRect.x - 1} y={selectedRect.y - 1} width={selectedRect.w + 2} height={selectedRect.h + 2}
            fill={`${BLUE}0d`} stroke={BLUE} strokeWidth={1.6} rx={4} />
        )}
        {geometry.dropFrame && (
          <rect x={geometry.dropFrame.x - 6} y={geometry.dropFrame.y - 6} width={geometry.dropFrame.w + 12} height={geometry.dropFrame.h + 12}
            fill={`${BLUE}10`} stroke={BLUE} strokeWidth={2.5} rx={44} />
        )}
        {drag && handle && (
          <path
            d={`M ${handle.x} ${handle.y} C ${handle.x + 60} ${handle.y}, ${drag.x - 60} ${drag.y}, ${drag.x} ${drag.y}`}
            fill="none" stroke={BLUE} strokeWidth={2.2} markerEnd="url(#proto-arrow)"
          />
        )}
      </svg>

      {geometry.backs.map((badge) => (
        <button
          key={badge.id}
          type="button"
          data-proto-ui
          onPointerDown={selectArrow(badge)}
          title={`${badge.link.name}: go back`}
          className={`pointer-events-auto absolute flex -translate-y-1/2 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow-sm ${badge.link.id === selectedLinkId ? 'bg-[#0040DF] text-white' : 'bg-white text-[#0040DF] ring-1 ring-[#0040DF]/40'}`}
          style={{ left: badge.x, top: badge.y }}
        >
          <CornerUpLeft className="h-2.5 w-2.5" /> Back
        </button>
      ))}

      {chip && selectedArrow && (
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#0040DF] px-2 py-0.5 text-[10px] font-semibold text-white shadow-md"
          style={{ left: selectedArrow.mid.x, top: selectedArrow.mid.y }}
        >
          {chip}
        </span>
      )}

      {handle && selection?.moduleId && (
        <button
          type="button"
          data-proto-ui
          aria-label="Drag onto a screen to connect"
          title="Drag onto a screen to connect"
          onPointerDown={startDrag}
          className="pointer-events-auto absolute grid h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 cursor-crosshair place-items-center rounded-full border-2 border-white bg-[#0040DF] text-white shadow-md transition hover:scale-110"
          style={{ left: handle.x + 9, top: handle.y }}
        >
          <Plus className="h-2.5 w-2.5" strokeWidth={3.5} />
        </button>
      )}
    </div>
  );
}
