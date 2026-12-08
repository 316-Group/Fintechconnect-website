/**
 * Prototype connections: which component (or part of one) opens which screen, as drawn on
 * the Prototype board and played in the Preview.
 *
 * A connection made in the Prototype tab is a Logic trigger ("On tap → Navigate to Screen")
 * on that layer, so it is saved with the build, takes part in undo/redo and shows in the
 * Logic tab. A template also brings its own links (Pulse's "Log in" slider opens Home); they
 * are listed as template links until they are changed (which saves a trigger over them) or
 * removed (`noTemplateLink` on the layer).
 */

import { PAGES, TAB_TO_PAGE, allModulesFor, type ModuleId, type PageId, type TabId } from './phone-cards';
import { logicKey, splitKey, type LogicEvent, type LogicMap, type LogicTrigger } from './logictab';
import { isTemplateModuleId, templateComponentFor } from './template-registry';
import { TEMPLATE_LAYER_ROOT, childLayerId } from './template-layers';
import { partDisplayName } from './template-navigator';
import type { TemplateDoc, TemplateNode } from '../templates/template-types';

/* ─────────────────────────── Transitions ─────────────────────────── */

export type ProtoTransitionType = 'instant' | 'dissolve' | 'push' | 'slideIn';
/** The way the new screen moves: `left` comes in from the right edge. */
export type ProtoDirection = 'left' | 'right' | 'up' | 'down';
export type ProtoEasing = 'easeOut' | 'easeInOut' | 'linear' | 'spring';

export type ProtoTransition = {
  type: ProtoTransitionType;
  direction: ProtoDirection;
  easing: ProtoEasing;
  /** Milliseconds. */
  duration: number;
};

export const TRANSITION_TYPES: { value: ProtoTransitionType; label: string }[] = [
  { value: 'instant', label: 'Instant' },
  { value: 'dissolve', label: 'Dissolve' },
  { value: 'push', label: 'Push' },
  { value: 'slideIn', label: 'Slide in' },
];

export const DIRECTIONS: { value: ProtoDirection; label: string }[] = [
  { value: 'left', label: 'From right' },
  { value: 'right', label: 'From left' },
  { value: 'up', label: 'From bottom' },
  { value: 'down', label: 'From top' },
];

/** Each easing's CSS timing function, and its cubic-bezier points for the curve preview. */
export const EASINGS: Record<ProtoEasing, { label: string; css: string; points: [number, number, number, number] }> = {
  easeOut: { label: 'Ease out', css: 'cubic-bezier(0.22, 1, 0.36, 1)', points: [0.22, 1, 0.36, 1] },
  easeInOut: { label: 'Ease in and out', css: 'cubic-bezier(0.65, 0, 0.35, 1)', points: [0.65, 0, 0.35, 1] },
  linear: { label: 'Linear', css: 'linear', points: [0, 0, 1, 1] },
  spring: { label: 'Spring (overshoot)', css: 'cubic-bezier(0.34, 1.56, 0.64, 1)', points: [0.34, 1.56, 0.64, 1] },
};

/** New connections made in the Prototype tab. */
export const DEFAULT_TRANSITION: ProtoTransition = { type: 'push', direction: 'left', easing: 'easeOut', duration: 300 };
/** A template's own links. */
export const TEMPLATE_TRANSITION: ProtoTransition = { type: 'dissolve', direction: 'left', easing: 'easeOut', duration: 200 };
/** The tab bar switches tabs without an animation, like a native app. */
export const TAB_TRANSITION: ProtoTransition = { type: 'instant', direction: 'left', easing: 'easeOut', duration: 0 };

const isOneOf = <T extends string>(value: unknown, options: { value: T }[]): value is T =>
  options.some((option) => option.value === value);

/** A transition read from saved data, with defaults for anything missing or invalid. */
export function readTransition(raw: unknown, fallback: ProtoTransition = DEFAULT_TRANSITION): ProtoTransition {
  if (!raw || typeof raw !== 'object') return fallback;
  const value = raw as Partial<ProtoTransition>;
  return {
    type: isOneOf(value.type, TRANSITION_TYPES) ? value.type : fallback.type,
    direction: isOneOf(value.direction, DIRECTIONS) ? value.direction : fallback.direction,
    easing: value.easing && value.easing in EASINGS ? value.easing : fallback.easing,
    duration: typeof value.duration === 'number' && Number.isFinite(value.duration)
      ? Math.min(2000, Math.max(0, Math.round(value.duration)))
      : fallback.duration,
  };
}

/** "Push · 300ms", "Instant". */
export function describeTransition(transition: ProtoTransition): string {
  const type = TRANSITION_TYPES.find((option) => option.value === transition.type)?.label ?? 'Instant';
  return transition.type === 'instant' ? type : `${type} · ${transition.duration}ms`;
}

/** The Logic tab's animation text for a transition ("Push (300ms)"). */
export const animationLabel = (transition: ProtoTransition) => {
  const type = TRANSITION_TYPES.find((option) => option.value === transition.type)?.label ?? 'Instant';
  return transition.type === 'instant' ? 'None' : `${type} (${transition.duration}ms)`;
};

/* ─────────────────────────── Flows ─────────────────────────── */

/** A flow: a named starting screen, like a Figma flow starting point. */
export type PrototypeFlow = { id: string; name: string; startPage: PageId };

const isPage = (id: unknown): id is PageId => typeof id === 'string' && PAGES.some((page) => page.id === id);

export function readFlows(raw: unknown): PrototypeFlow[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): PrototypeFlow[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, name, startPage } = item as Partial<PrototypeFlow>;
    return typeof id === 'string' && typeof name === 'string' && isPage(startPage) ? [{ id, name, startPage }] : [];
  });
}

/** The flows to show: the saved ones, or "Flow 1" from the first screen until one is made. */
export function effectiveFlows(flows: PrototypeFlow[], pages: { id: PageId }[]): PrototypeFlow[] {
  if (flows.length) return flows;
  return pages.length ? [{ id: 'flow-default', name: 'Flow 1', startPage: pages[0].id }] : [];
}

/** Where the user has dragged each phone on the Prototype board, in the board's own pixels. */
export type BoardPositions = Partial<Record<PageId, { x: number; y: number }>>;

export function readBoardPositions(raw: unknown): BoardPositions {
  if (!raw || typeof raw !== 'object') return {};
  const positions: BoardPositions = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    const { x, y } = (value ?? {}) as { x?: unknown; y?: unknown };
    if (isPage(id) && typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) {
      positions[id] = { x: Math.max(0, x), y: Math.max(0, y) };
    }
  }
  return positions;
}

/* ─────────────────────────── Connections ─────────────────────────── */

/** The gestures a connection can start from (the ones the Preview plays). */
export const PROTO_EVENTS: { value: LogicEvent; label: string }[] = [
  { value: 'tap', label: 'On tap' },
  { value: 'doubleTap', label: 'On double tap' },
  { value: 'longPress', label: 'On long press' },
  { value: 'hold', label: 'On hold (1s)' },
  { value: 'swipe', label: 'On swipe' },
];
export const eventLabel = (event: LogicEvent) => PROTO_EVENTS.find((option) => option.value === event)?.label ?? 'On tap';

export type ProtoLink = {
  /** Unique: the layer's logic key and the trigger (or `template`). */
  id: string;
  key: string;
  moduleId: ModuleId;
  elementId: string | null;
  /** The Logic trigger behind it; null for a template's own link. */
  triggerId: string | null;
  event: LogicEvent;
  action: 'navigate' | 'back';
  /** The screen it opens (null for Back). */
  target: PageId | null;
  transition: ProtoTransition;
  /** "Log in", "Notifications"… */
  name: string;
  /** The component's title ("Login actions"). */
  componentTitle: string;
  /** The screens the component is on (a shared header is on several). */
  sourcePages: PageId[];
};

/** What the Prototype tab has selected: a screen, or a layer on it (and the connection picked). */
export type ProtoSelection = {
  pageId: PageId;
  moduleId: ModuleId | null;
  elementId: string | null;
  linkId: string | null;
};

export function componentTitle(moduleId: string): string {
  return templateComponentFor(moduleId)?.component.title
    ?? allModulesFor().find((module) => module.id === moduleId)?.title
    ?? 'Component';
}

/** "Log in", or the component's title for the whole component. */
export function layerName(moduleId: string, elementId: string | null): string {
  // Template layers are named by kind and content ("Frame · See All"); the content is enough here.
  return elementId ? partDisplayName(moduleId, elementId).replace(/^(Frame|Row|Column|Stack|Group) · /, '') : componentTitle(moduleId);
}

/** The links a template component opens by itself: its frames with a `tap` page. */
function templateTaps(moduleId: string): { elementId: string; target: PageId; name?: string }[] {
  const registered = templateComponentFor(moduleId);
  if (!registered) return [];
  const found: { elementId: string; target: PageId; name?: string }[] = [];
  const walk = (node: TemplateNode, layer: string) => {
    if (node.type !== 'frame') return;
    if (node.tap && isPage(node.tap)) found.push({ elementId: layer, target: node.tap, name: node.name });
    node.children?.forEach((child, index) => walk(child, childLayerId(layer, index)));
  };
  walk(registered.component.root, TEMPLATE_LAYER_ROOT);
  return found;
}

const asProtoAction = (trigger: LogicTrigger): 'navigate' | 'back' | null =>
  trigger.action === 'back' ? 'back' : trigger.action === 'navigate' && isPage(trigger.target) ? 'navigate' : null;

/**
 * Every connection on the given screens, and the template's own links by layer key (including
 * those changed or switched off, so they can be reset).
 */
export function prototypeLinks(
  logic: LogicMap,
  pageModules: Partial<Record<PageId, ModuleId[]>>,
  pages: { id: PageId }[],
): { links: ProtoLink[]; templateTargets: Map<string, PageId> } {
  const sources = new Map<string, PageId[]>();
  for (const page of pages) {
    for (const moduleId of pageModules[page.id] ?? []) {
      const list = sources.get(moduleId) ?? [];
      if (!list.includes(page.id)) list.push(page.id);
      sources.set(moduleId, list);
    }
  }

  const links: ProtoLink[] = [];
  for (const [key, entry] of Object.entries(logic)) {
    const [moduleId, elementId] = splitKey(key);
    const sourcePages = sources.get(moduleId);
    if (!sourcePages) continue;
    for (const trigger of entry.triggers) {
      const action = asProtoAction(trigger);
      if (!action || !PROTO_EVENTS.some((option) => option.value === trigger.event)) continue;
      links.push({
        id: `${key}#${trigger.id}`,
        key,
        moduleId: moduleId as ModuleId,
        elementId,
        triggerId: trigger.id,
        event: trigger.event,
        action,
        target: action === 'navigate' ? trigger.target as PageId : null,
        transition: readTransition(trigger.transition),
        name: layerName(moduleId, elementId),
        componentTitle: componentTitle(moduleId),
        sourcePages,
      });
    }
  }

  const templateTargets = new Map<string, PageId>();
  for (const [moduleId, sourcePages] of sources) {
    if (!isTemplateModuleId(moduleId)) continue;
    for (const tap of templateTaps(moduleId)) {
      const key = logicKey(moduleId, tap.elementId);
      templateTargets.set(key, tap.target);
      const entry = logic[key];
      // Switched off, or replaced by the user's own tap (a double-tap trigger also takes the tap over).
      if (entry?.noTemplateLink || entry?.triggers.some((t) => t.event === 'tap' || t.event === 'doubleTap')) continue;
      links.push({
        id: `${key}#template`,
        key,
        moduleId: moduleId as ModuleId,
        elementId: tap.elementId,
        triggerId: null,
        event: 'tap',
        action: 'navigate',
        target: tap.target,
        transition: TEMPLATE_TRANSITION,
        name: layerName(moduleId, tap.elementId),
        componentTitle: componentTitle(moduleId),
        sourcePages,
      });
    }
  }
  return { links, templateTargets };
}

/** The screens a page's tab bar opens (they count as reachable in a flow). */
export function tabBarTargets(template: TemplateDoc | null, page: PageId): PageId[] {
  if (template?.nav) {
    if ((template.nav.hideOn ?? []).includes(page)) return [];
    return template.nav.items.flatMap((item) => (item.tab in TAB_TO_PAGE ? [TAB_TO_PAGE[item.tab as TabId]] : []));
  }
  return (['home', 'cards', 'activity', 'settings'] as TabId[]).map((tab) => TAB_TO_PAGE[tab]);
}

/** The screens a flow reaches from its start, in the order they are first reached. */
export function flowScreens(
  start: PageId,
  links: ProtoLink[],
  pages: { id: PageId }[],
  template: TemplateDoc | null,
): PageId[] {
  const onBoard = new Set(pages.map((page) => page.id));
  if (!onBoard.has(start)) return [];
  const order: PageId[] = [start];
  for (let index = 0; index < order.length; index += 1) {
    const page = order[index];
    const next = [
      ...links.filter((link) => link.target && link.sourcePages.includes(page)).map((link) => link.target as PageId),
      ...tabBarTargets(template, page),
    ];
    for (const target of next) if (onBoard.has(target) && !order.includes(target)) order.push(target);
  }
  return order;
}

/** Connections that start on a screen. */
export const linksFrom = (links: ProtoLink[], page: PageId) => links.filter((link) => link.sourcePages.includes(page));

/** A connection's trigger, for a new connection made in the Prototype tab. */
export function newLinkTrigger(id: string, target: PageId, scheme: string, transition = DEFAULT_TRANSITION): LogicTrigger {
  return {
    id,
    event: 'tap',
    action: 'navigate',
    target,
    payload: `${scheme}://${target}`,
    animation: animationLabel(transition),
    haptic: 'None',
    throttle: 'None',
    requireKyc: false,
    transition,
  };
}
