'use client';

import React from 'react';
import {
  Check, ChevronRight, CornerLeftUp, CornerUpLeft, Flag, Info, LayoutGrid, PanelLeftClose, PanelRightClose,
  Pencil, Play, Plus, RotateCcw, Search, Smartphone, Trash2, Unlink, Workflow, X,
} from 'lucide-react';
import type { PageId } from './phone-cards';
import type { LogicEvent } from './logictab';
import type { TemplateDoc } from '../templates/template-types';
import {
  DIRECTIONS, EASINGS, PROTO_EVENTS, TRANSITION_TYPES, describeTransition, eventLabel, flowScreens, layerName,
  componentTitle, linksFrom,
  type PrototypeFlow, type ProtoDirection, type ProtoEasing, type ProtoLink, type ProtoSelection,
  type ProtoTransition, type ProtoTransitionType,
} from './prototype-links';
import type { PrototypeScreen } from './prototype-board';

const kicker = 'text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500';

/** Shows a `.scrollbar-on-scroll` scrollbar while scrolling, then hides it again shortly after. */
function useScrollReveal() {
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (event: React.UIEvent<HTMLElement>) => {
    const el = event.currentTarget;
    el.dataset.scrolling = '';
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => delete el.dataset.scrolling, 900);
  };
}
const fieldCls = 'h-9 w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 text-[12.5px] font-medium text-slate-800 outline-none focus:border-[#0040DF] focus:bg-white';
const pad = (n: number) => String(n).padStart(2, '0');

/* ═══════════════════════════ Left: flows and screens ═══════════════════════════ */

export function PrototypeFlowsPanel({
  pages, flows, activeFlowId, onActiveFlow, links, template, selectedPage, onSelectPage, onCollapse,
}: {
  pages: PrototypeScreen[];
  flows: PrototypeFlow[];
  activeFlowId: string | null;
  onActiveFlow: (flowId: string) => void;
  links: ProtoLink[];
  template: TemplateDoc | null;
  selectedPage: PageId | null;
  onSelectPage: (page: PageId) => void;
  onCollapse: () => void;
}) {
  const [query, setQuery] = React.useState('');
  const revealScrollbar = useScrollReveal();
  const activeFlow = flows.find((flow) => flow.id === activeFlowId) ?? flows[0] ?? null;
  const reached = new Map(flows.map((flow) => [flow.id, flowScreens(flow.startPage, links, pages, template)]));
  const inAnyFlow = new Set([...reached.values()].flat());
  const label = (id: PageId) => pages.find((page) => page.id === id)?.label ?? id;
  const matches = (id: PageId) => !query.trim() || label(id).toLowerCase().includes(query.trim().toLowerCase());
  const activeScreens = activeFlow ? reached.get(activeFlow.id) ?? [] : [];
  const unreached = pages.filter((page) => !inAnyFlow.has(page.id));
  const hotspots = links.reduce((count, link) => count + link.sourcePages.filter((page) => pages.some((p) => p.id === page)).length, 0);
  const number = (id: PageId) => pad(pages.findIndex((page) => page.id === id) + 1);

  const screenRow = (id: PageId, start: boolean) => {
    const outgoing = linksFrom(links, id).length;
    const selected = id === selectedPage;
    return (
      <li key={id}>
        <button
          type="button"
          onClick={() => onSelectPage(id)}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition ${selected ? 'bg-[#0040DF]/[0.08] text-[#0040DF]' : 'text-slate-700 hover:bg-slate-50'}`}
        >
          {start ? <Flag className="h-3.5 w-3.5 shrink-0" />
            : outgoing >= 3 ? <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            : <Smartphone className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
          <span className="min-w-0 flex-1 truncate">{number(id)}. {label(id)}</span>
          {start ? (
            <span className="rounded bg-[#0040DF] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white">START</span>
          ) : outgoing >= 3 ? (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-slate-600">HUB</span>
          ) : (
            <span className="text-[11px] text-slate-400">{outgoing ? `${outgoing} ${outgoing === 1 ? 'link' : 'links'}` : '—'}</span>
          )}
        </button>
      </li>
    );
  };

  return (
    <aside className="flex h-full w-full min-w-0 min-h-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <p className={kicker}>Flows &amp; screens</p>
        <button type="button" onClick={onCollapse} aria-label="Collapse left panel" title="Collapse"
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>
      <div onScroll={revealScrollbar} className="scrollbar-on-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <label className="mb-3 flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-slate-400 focus-within:border-[#0040DF]">
          <Search className="h-3.5 w-3.5" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter screens"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-slate-800 outline-none placeholder:text-slate-400" />
        </label>

        {activeFlow && (
          <section>
            <div className="mb-1 flex items-center justify-between px-1">
              <p className={`${kicker} truncate`}>{activeFlow.name} ({activeScreens.length} {activeScreens.length === 1 ? 'screen' : 'screens'})</p>
              <span className="text-[10px] font-bold tracking-wide text-[#0040DF]">ACTIVE</span>
            </div>
            <ul className="space-y-0.5">
              {activeScreens.filter(matches).map((id) => screenRow(id, id === activeFlow.startPage))}
            </ul>
          </section>
        )}

        {flows.length > 1 && (
          <section className="mt-4">
            <p className={`${kicker} mb-1 px-1`}>Other flows</p>
            <ul className="space-y-0.5">
              {flows.filter((flow) => flow.id !== activeFlow?.id).map((flow) => (
                <li key={flow.id}>
                  <button type="button" onClick={() => onActiveFlow(flow.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium text-slate-700 hover:bg-slate-50">
                    <Workflow className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate">{flow.name}: from {label(flow.startPage)}</span>
                    <span className="text-[11px] text-slate-400">{reached.get(flow.id)?.length ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {unreached.length > 0 && (
          <section className="mt-4">
            <p className={`${kicker} mb-1 px-1`} title="No flow reaches these screens through a connection or the tab bar">Not in a flow</p>
            <ul className="space-y-0.5">
              {unreached.filter((page) => matches(page.id)).map((page) => (
                <li key={page.id}>
                  <button type="button" onClick={() => onSelectPage(page.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium ${page.id === selectedPage ? 'bg-[#0040DF]/[0.08] text-[#0040DF]' : 'text-slate-500 hover:bg-slate-50'}`}>
                    <Unlink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate">{number(page.id)}. {page.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="m-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className={`${kicker} mb-2`}>Flow routing legend</p>
        <ul className="space-y-1.5 text-[11.5px] text-slate-600">
          <li className="flex items-center gap-2.5">
            <svg width="28" height="6" aria-hidden><line x1="0" y1="3" x2="28" y2="3" stroke="#0040DF" strokeWidth="2.2" /></svg>
            Your connection
          </li>
          <li className="flex items-center gap-2.5">
            <svg width="28" height="6" aria-hidden><line x1="0" y1="3" x2="28" y2="3" stroke="#7d93d8" strokeWidth="1.8" strokeDasharray="5 4" /></svg>
            Template link
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex w-7 justify-center"><CornerUpLeft className="h-3 w-3 text-[#0040DF]" /></span>
            Back to previous screen
          </li>
        </ul>
        <p className="mt-2.5 flex justify-between border-t border-slate-200 pt-2 text-[11px] text-slate-500">
          <span>Hotspots: <b className="text-slate-700">{hotspots}</b></span>
          <span>Not in a flow: <b className="text-slate-700">{unreached.length}</b></span>
        </p>
      </div>
    </aside>
  );
}

/* ═══════════════════════════ Right: flows, interactions, inspector ═══════════════════════════ */

export type LinkPatch = Partial<{ event: LogicEvent; action: 'navigate' | 'back'; target: PageId; transition: ProtoTransition }>;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">{label}</span>
      {children}
    </label>
  );
}

/** The easing as a curve (time across, progress up), like Figma's animation preview. */
function EasingCurve({ easing, type }: { easing: ProtoEasing; type: ProtoTransitionType }) {
  const [x1, y1, x2, y2] = EASINGS[easing].points;
  const w = 220;
  const h = 64;
  const top = 12;
  const span = h - top - 10;
  const px = (x: number) => 8 + x * (w - 16);
  const py = (y: number) => top + (1 - y) * span;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" aria-hidden>
      <line x1={px(0)} y1={py(1)} x2={px(1)} y2={py(1)} stroke="#CBD5E1" strokeDasharray="3 4" />
      <path
        d={`M ${px(0)} ${py(0)} C ${px(x1)} ${py(y1)}, ${px(x2)} ${py(y2)}, ${px(1)} ${py(1)}`}
        fill="none" stroke={type === 'instant' ? '#CBD5E1' : '#0040DF'} strokeWidth={2.4} strokeLinecap="round"
      />
      <circle cx={px(0)} cy={py(0)} r={3.2} fill="#0040DF" />
      <circle cx={px(1)} cy={py(1)} r={3.2} fill="#0040DF" />
    </svg>
  );
}

export function PrototypeInspector({
  selection, links, pages, flows, activeFlowId, onActiveFlow, onFlowsChange, templateTarget, templateName,
  onSelectLink, onClearSelection, onCreateLink, onUpdateLink, onDeleteLink, onResetTemplateLink,
  onSelectParent, onPreview, onCollapse,
}: {
  selection: ProtoSelection | null;
  links: ProtoLink[];
  pages: PrototypeScreen[];
  flows: PrototypeFlow[];
  activeFlowId: string | null;
  onActiveFlow: (flowId: string) => void;
  onFlowsChange: (flows: PrototypeFlow[]) => void;
  /** The screen the template itself links the selected layer to (when it has such a link). */
  templateTarget: PageId | null;
  templateName: string | null;
  onSelectLink: (link: ProtoLink, page?: PageId) => void;
  onClearSelection: () => void;
  onCreateLink: (target: PageId | 'back') => void;
  onUpdateLink: (link: ProtoLink, patch: LinkPatch) => void;
  onDeleteLink: (link: ProtoLink) => void;
  onResetTemplateLink: () => void;
  onSelectParent: () => void;
  onPreview: (flowId: string | null) => void;
  onCollapse: () => void;
}) {
  const label = (id: PageId | null) => (id ? pages.find((page) => page.id === id)?.label ?? id : 'Back');
  const number = (id: PageId) => pad(pages.findIndex((page) => page.id === id) + 1);
  const activeFlow = flows.find((flow) => flow.id === activeFlowId) ?? flows[0] ?? null;

  const header = (
    <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 px-4">
      <p className={kicker}>{selection?.moduleId ? 'Interaction inspector' : 'Flows & interactions'}</p>
      <div className="flex items-center gap-1">
        <span className="rounded bg-[#0040DF]/10 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-[#0040DF]">PROTOTYPE</span>
        <button type="button" onClick={onCollapse} aria-label="Collapse right panel" title="Collapse"
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <PanelRightClose className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  const footer = (
    <div className="shrink-0 space-y-2 border-t border-slate-200 p-3">
      <button
        type="button"
        onClick={() => onPreview(activeFlow?.id ?? null)}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0040DF] text-[12.5px] font-bold text-white hover:bg-[#0036BF]"
      >
        <Play className="h-4 w-4 fill-current" /> Preview{activeFlow ? ` · ${activeFlow.name}` : ''}
      </button>
    </div>
  );

  /* ── A layer is selected: its interaction ── */
  if (selection?.moduleId) {
    const key = selection.elementId;
    const layerLinks = links.filter((link) => link.moduleId === selection.moduleId && link.elementId === key);
    const link = layerLinks.find((item) => item.id === selection.linkId) ?? layerLinks[0] ?? null;
    const name = layerName(selection.moduleId, selection.elementId);
    const template = link?.triggerId === null;
    const overridesTemplate = !!templateTarget && !!link && link.triggerId !== null;
    const transition = link?.transition;
    const setTransition = (patch: Partial<ProtoTransition>) => {
      if (link && transition) onUpdateLink(link, { transition: { ...transition, ...patch } });
    };

    return (
      <aside className="flex h-full w-full min-w-0 min-h-0 flex-col border-l border-slate-200 bg-white">
        {header}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="border-b border-slate-200 px-4 py-3">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-slate-900" title={name}>
                  {name}{link ? <span className="text-[#0040DF]"> → {label(link.target)}</span> : null}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                  {componentTitle(selection.moduleId)} · on {label(selection.pageId)}
                </p>
              </div>
              <button type="button" onClick={onSelectParent} disabled={!selection.elementId} title="Select the layer around it"
                aria-label="Select parent layer"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40">
                <CornerLeftUp className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={onClearSelection} title="Deselect (Esc)" aria-label="Deselect"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {layerLinks.length > 1 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {layerLinks.map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelectLink(item, selection.pageId)}
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${item.id === link?.id ? 'bg-[#0040DF] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                    {eventLabel(item.event)} → {label(item.target)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!link ? (
            <div className="space-y-3 px-4 py-4">
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-[12px] leading-relaxed text-slate-600">
                <p className="font-semibold text-slate-800">No interaction on this layer yet</p>
                <p className="mt-1">Drag the <span className="inline-grid h-3.5 w-3.5 place-items-center rounded-full bg-[#0040DF] align-[-2px] text-white"><Plus className="h-2.5 w-2.5" strokeWidth={3.5} /></span> handle on the canvas onto a screen, or choose where it goes:</p>
              </div>
              <Field label="Navigate to">
                <select className={fieldCls} value="" onChange={(event) => {
                  if (event.target.value) onCreateLink(event.target.value as PageId | 'back');
                }}>
                  <option value="">Choose a screen…</option>
                  {pages.filter((page) => page.id !== selection.pageId).map((page) => (
                    <option key={page.id} value={page.id}>{number(page.id)}. {page.label}</option>
                  ))}
                  <option value="back">← Back (previous screen)</option>
                </select>
              </Field>
              {templateTarget && (
                <div className="rounded-lg bg-slate-50 p-3 text-[11.5px] text-slate-600">
                  <p>{templateName ?? 'The template'} links this to <b>{label(templateTarget)}</b>, but the link is switched off.</p>
                  <button type="button" onClick={onResetTemplateLink}
                    className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0040DF] hover:underline">
                    <RotateCcw className="h-3 w-3" /> Restore the template link
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {template && (
                <p className="flex gap-2 bg-[#0040DF]/[0.04] px-4 py-2.5 text-[11.5px] leading-snug text-slate-600">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0040DF]" />
                  A link from {templateName ?? 'the template'}. Changing it saves your own version over it.
                </p>
              )}
              <section className="space-y-3 px-4 py-3.5">
                <p className={kicker}>Trigger &amp; action</p>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Trigger">
                    <select className={fieldCls} value={link.event}
                      onChange={(event) => onUpdateLink(link, { event: event.target.value as LogicEvent })}>
                      {PROTO_EVENTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Action">
                    <select className={fieldCls} value={link.action}
                      onChange={(event) => onUpdateLink(link, { action: event.target.value as 'navigate' | 'back' })}>
                      <option value="navigate">Navigate to</option>
                      <option value="back">Back</option>
                    </select>
                  </Field>
                </div>
                {link.action === 'navigate' && (
                  <Field label="Destination">
                    <select className={fieldCls} value={link.target ?? ''}
                      onChange={(event) => onUpdateLink(link, { target: event.target.value as PageId })}>
                      {pages.map((page) => (
                        <option key={page.id} value={page.id} disabled={page.id === selection.pageId}>
                          {number(page.id)}. {page.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
              </section>
              {transition && (
                <section className="space-y-3 px-4 py-3.5">
                  <div className="flex items-center justify-between">
                    <p className={kicker}>Animation</p>
                    <span className="text-[10.5px] font-bold uppercase tracking-wide text-[#0040DF]">{describeTransition(transition)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Type">
                      <select className={fieldCls} value={transition.type}
                        onChange={(event) => setTransition({ type: event.target.value as ProtoTransitionType })}>
                        {TRANSITION_TYPES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </Field>
                    <Field label="Direction">
                      <select className={fieldCls} value={transition.direction}
                        disabled={transition.type !== 'push' && transition.type !== 'slideIn'}
                        onChange={(event) => setTransition({ direction: event.target.value as ProtoDirection })}>
                        {DIRECTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className={`rounded-lg border border-slate-200 bg-slate-50 px-2 pt-1 ${transition.type === 'instant' ? 'opacity-50' : ''}`}>
                    <EasingCurve easing={transition.easing} type={transition.type} />
                    <p className="flex justify-between px-1 pb-1.5 text-[10.5px] text-slate-500">
                      <span>{EASINGS[transition.easing].label}</span><span>{transition.duration}ms</span>
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Easing">
                      <select className={fieldCls} value={transition.easing} disabled={transition.type === 'instant'}
                        onChange={(event) => setTransition({ easing: event.target.value as ProtoEasing })}>
                        {(Object.keys(EASINGS) as ProtoEasing[]).map((easing) => (
                          <option key={easing} value={easing}>{EASINGS[easing].label}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Duration (ms)">
                      <input type="number" min={0} max={2000} step={50} className={fieldCls}
                        value={transition.duration} disabled={transition.type === 'instant'}
                        onChange={(event) => setTransition({ duration: Math.min(2000, Math.max(0, Number(event.target.value) || 0)) })} />
                    </Field>
                  </div>
                </section>
              )}
              <section className="flex flex-wrap gap-2 px-4 py-3.5">
                <button type="button" onClick={() => onDeleteLink(link)}
                  className="flex h-8 items-center gap-1.5 rounded-md border border-rose-200 px-2.5 text-[11.5px] font-semibold text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-3.5 w-3.5" /> Remove interaction
                </button>
                {overridesTemplate && (
                  <button type="button" onClick={onResetTemplateLink}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset to template link
                  </button>
                )}
              </section>
            </div>
          )}
        </div>
        {footer}
      </aside>
    );
  }

  /* ── Nothing (or a screen) selected: flows and the interactions on the canvas ── */
  const screen = selection?.pageId ?? null;
  const shown = screen ? linksFrom(links, screen) : links;
  return (
    <aside className="flex h-full w-full min-w-0 min-h-0 flex-col border-l border-slate-200 bg-white">
      {header}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <FlowList
          flows={flows} pages={pages} activeFlowId={activeFlow?.id ?? null} onActiveFlow={onActiveFlow}
          onFlowsChange={onFlowsChange} newFlowStart={screen ?? pages[0]?.id ?? null} number={number}
        />
        <section className="px-4 py-3.5">
          <div className="mb-2 flex items-center justify-between">
            <p className={kicker}>{screen ? `Interactions on ${label(screen)}` : 'Interactions on canvas'}</p>
            <span className="rounded-full bg-slate-100 px-1.5 text-[10.5px] font-bold text-slate-600">{shown.length}</span>
          </div>
          {shown.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-[11.5px] leading-relaxed text-slate-500">
              Click a layer on a phone, then drag its handle onto another screen.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {shown.map((link) => {
                const from = screen ?? link.sourcePages[0];
                const more = screen ? 0 : link.sourcePages.length - 1;
                return (
                  <li key={link.id}>
                    <button type="button" onClick={() => onSelectLink(link, from)}
                      className="group flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-[#0040DF]/40 hover:bg-[#0040DF]/[0.03]">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${link.triggerId ? 'bg-[#0040DF]' : 'bg-[#7d93d8]'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold text-slate-800">
                          {link.name} → {label(link.target)}
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          {label(from)}{more > 0 ? ` +${more}` : ''} · {eventLabel(link.event)} · {link.action === 'back' ? 'Back' : describeTransition(link.transition)}
                          {link.triggerId ? '' : ' · Template'}
                        </span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-[#0040DF]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      {footer}
    </aside>
  );
}

/** Flow starting points: add, rename, change the start, remove. */
function FlowList({
  flows, pages, activeFlowId, onActiveFlow, onFlowsChange, newFlowStart, number,
}: {
  flows: PrototypeFlow[];
  pages: PrototypeScreen[];
  activeFlowId: string | null;
  onActiveFlow: (flowId: string) => void;
  onFlowsChange: (flows: PrototypeFlow[]) => void;
  newFlowStart: PageId | null;
  number: (id: PageId) => string;
}) {
  const [editing, setEditing] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<{ name: string; startPage: PageId } | null>(null);
  const label = (id: PageId) => pages.find((page) => page.id === id)?.label ?? id;

  const add = () => {
    if (!newFlowStart) return;
    const flow: PrototypeFlow = { id: `flow-${Date.now().toString(36)}`, name: `Flow ${flows.length + 1}`, startPage: newFlowStart };
    onFlowsChange([...flows, flow]);
    onActiveFlow(flow.id);
    setEditing(flow.id);
    setDraft({ name: flow.name, startPage: flow.startPage });
  };
  const save = () => {
    if (!editing || !draft) return;
    onFlowsChange(flows.map((flow) => (flow.id === editing ? { ...flow, name: draft.name.trim() || flow.name, startPage: draft.startPage } : flow)));
    setEditing(null);
    setDraft(null);
  };

  return (
    <section className="border-b border-slate-200 px-4 py-3.5">
      <div className="mb-2 flex items-center justify-between">
        <p className={kicker}>Flow starting points <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-slate-600">{flows.length}</span></p>
        <button type="button" onClick={add} title="Add a flow starting on the selected screen" aria-label="Add flow"
          className="grid h-7 w-7 place-items-center rounded-md text-[#0040DF] hover:bg-[#0040DF]/10">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <ul className="space-y-2">
        {flows.map((flow, index) => {
          const active = flow.id === activeFlowId;
          if (editing === flow.id && draft) {
            return (
              <li key={flow.id} className="space-y-2 rounded-lg border border-[#0040DF]/40 bg-[#0040DF]/[0.03] p-2.5">
                <input autoFocus value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  onKeyDown={(event) => { if (event.key === 'Enter') save(); if (event.key === 'Escape') { setEditing(null); setDraft(null); } }}
                  aria-label="Flow name" className={fieldCls} />
                <select value={draft.startPage} aria-label="Starts on" className={fieldCls}
                  onChange={(event) => setDraft({ ...draft, startPage: event.target.value as PageId })}>
                  {pages.map((page) => <option key={page.id} value={page.id}>Starts on {number(page.id)}. {page.label}</option>)}
                </select>
                <div className="flex justify-end gap-1.5">
                  <button type="button" onClick={() => { setEditing(null); setDraft(null); }}
                    className="h-7 rounded-md px-2.5 text-[11.5px] font-semibold text-slate-500 hover:bg-slate-100">Cancel</button>
                  <button type="button" onClick={save}
                    className="flex h-7 items-center gap-1 rounded-md bg-[#0040DF] px-2.5 text-[11.5px] font-semibold text-white"><Check className="h-3.5 w-3.5" /> Save</button>
                </div>
              </li>
            );
          }
          return (
            <li key={flow.id}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => onActiveFlow(flow.id)}
                onKeyDown={(event) => { if (event.key === 'Enter') onActiveFlow(flow.id); }}
                className={`group flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 ${active ? 'border-[#0040DF]/40 bg-[#0040DF]/[0.04]' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-white ${index % 2 ? 'bg-violet-600' : 'bg-[#0040DF]'}`}>
                  <Play className="h-3 w-3 fill-current" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-semibold text-slate-800">{flow.name}</span>
                  <span className="block truncate text-[11px] text-slate-500">Starts on {number(flow.startPage)}. {label(flow.startPage)}</span>
                </span>
                <button type="button" title="Edit flow" aria-label={`Edit ${flow.name}`}
                  onClick={(event) => { event.stopPropagation(); setEditing(flow.id); setDraft({ name: flow.name, startPage: flow.startPage }); }}
                  className="grid h-6 w-6 place-items-center rounded text-slate-400 opacity-0 hover:bg-slate-200 hover:text-slate-700 group-hover:opacity-100 focus:opacity-100">
                  <Pencil className="h-3 w-3" />
                </button>
                {flows.length > 1 && (
                  <button type="button" title="Remove flow" aria-label={`Remove ${flow.name}`}
                    onClick={(event) => { event.stopPropagation(); onFlowsChange(flows.filter((item) => item.id !== flow.id)); }}
                    className="grid h-6 w-6 place-items-center rounded text-slate-400 opacity-0 hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus:opacity-100">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
