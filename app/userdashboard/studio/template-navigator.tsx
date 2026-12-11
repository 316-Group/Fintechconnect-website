'use client';

/**
 * The Navigator for builds made from an app template. It lists the template's screens in
 * its order and with its names (Login, Home Dashboard…). Each screen opens to the
 * components on it, and each component to its layers (frames, text, icons, pictures and
 * toggles), like the Created Components layers tree.
 *
 * Picking a layer selects that part in the phone, so the canvas handles and the Design and
 * Logic tabs work on it. Hovering a row outlines the part in the phone, and the eye hides or
 * shows it. Selecting something on the canvas opens the tree down to it.
 */

import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ChevronRight, Eye, EyeOff, Frame, Image as ImageIcon, Palette, Plus, ScanEye, Shapes,
  ToggleRight, Trash2, Type, X,
} from 'lucide-react';
import { EDITABLE_SCHEMA } from './editable-schema';
import { getElementDisplayName, useEdit } from './edit-context';
import { PAGES, moduleFor, type ModuleId, type PageId } from './phone-cards';
import { templateComponentFor } from './template-registry';
import { StudioTemplateLookContext } from './template-module';
import {
  TEMPLATE_LAYER_ATTR, countLayers, layerPath, templateLayerTree, type TemplateLayer,
} from './template-layers';
import type { TemplateDoc } from '../templates/template-types';

export type NavigatorIconMeta = { Icon: React.ComponentType<{ className?: string }>; bg: string; text: string };

/* ═══════════════════════════ Screens ═══════════════════════════ */

export type NavigatorPage = { id: PageId; label: string };

/** A screen's name in a build made from this template (e.g. "Home Dashboard"). */
export function templatePageLabel(doc: TemplateDoc | null | undefined, pageId: string): string | undefined {
  return doc?.pages.find((page) => page.pageId === pageId)?.label;
}

/**
 * The screens a template build lists: the template's, in its order. Any other Studio
 * screen is added after them once something is placed on it, so nothing is out of reach.
 */
export function templateNavigatorPages(
  doc: TemplateDoc,
  pageModules: Partial<Record<PageId, ModuleId[]>>,
): NavigatorPage[] {
  const studioPages = new Set<string>(PAGES.map((page) => page.id));
  const listed = new Set<string>();
  const pages: NavigatorPage[] = [];
  for (const page of doc.pages) {
    if (!studioPages.has(page.pageId) || listed.has(page.pageId)) continue;
    listed.add(page.pageId);
    pages.push({ id: page.pageId as PageId, label: page.label });
  }
  for (const page of PAGES) {
    if (!listed.has(page.id) && (pageModules[page.id]?.length ?? 0) > 0) pages.push({ id: page.id, label: page.label });
  }
  return pages;
}

/* ═══════════════════════════ Part names ═══════════════════════════ */

const singleLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/**
 * A readable name for a part of a component, for the Design and Logic tabs: a template
 * layer's name ("Row · Total Balance") or a template text's label ("Transaction 1 name").
 */
export function partDisplayName(moduleId: string | null | undefined, elementId: string): string {
  const registered = moduleId ? templateComponentFor(moduleId) : undefined;
  if (registered) {
    const path = layerPath(templateLayerTree(registered.component), elementId);
    const layer = path && path.length > 1 ? path[path.length - 1] : null;
    if (layer) return layer.kind === 'text' ? layer.label ?? singleLine(layer.name) : layer.name;
  }
  return getElementDisplayName(elementId);
}

/**
 * The text and colour slots inside a part of a component (the part itself and everything in
 * it), so the AI Copilot can change just that part with edit_component.
 */
export function partSlots(moduleId: string, elementId: string): { text: string[]; colors: string[] } {
  const registered = templateComponentFor(moduleId);
  if (registered) {
    const path = layerPath(templateLayerTree(registered.component), elementId);
    const text: string[] = [];
    const colors: string[] = [];
    const walk = (layer: TemplateLayer) => {
      if (layer.slot) text.push(layer.slot);
      if (layer.colorSlot) colors.push(layer.colorSlot);
      layer.children.forEach(walk);
    };
    if (path) walk(path[path.length - 1]);
    return { text, colors };
  }
  // Other library components only pick text slots, whose id is the slot itself.
  const schema = EDITABLE_SCHEMA[moduleId as ModuleId];
  return {
    text: schema?.text?.some((field) => field.slot === elementId) ? [elementId] : [],
    colors: schema?.colors?.some((field) => field.slot === elementId) ? [elementId] : [],
  };
}

/* ═══════════════════════════ Tree ═══════════════════════════ */

type NavKind = TemplateLayer['kind'] | 'color';

type NavNode = {
  /** Unique in the panel: screen, component and layer. */
  key: string;
  name: string;
  /** Tooltip and search words: the text's label, or what kind of layer it is. */
  hint: string;
  kind: NavKind;
  /** The part it picks (text slot or layer id); null picks the whole component. */
  elementId: string | null;
  textSlot?: string;
  children: NavNode[];
};

type NavComponent = {
  key: string;
  moduleId: ModuleId;
  title: string;
  layerCount: number;
  children: NavNode[];
};

const KIND_ICONS: Record<NavKind, React.ComponentType<{ className?: string }>> = {
  frame: Frame,
  text: Type,
  icon: Shapes,
  image: ImageIcon,
  toggle: ToggleRight,
  color: Palette,
};

const KIND_LABELS: Record<NavKind, string> = {
  frame: 'Frame',
  text: 'Text',
  icon: 'Icon',
  image: 'Picture',
  toggle: 'Toggle',
  color: 'Colour',
};

function fillVars(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) => vars[name] ?? match);
}

/** A template layer and everything in it; text rows show the text as it is now. */
function templateNode(
  componentKey: string,
  layer: TemplateLayer,
  texts: Record<string, string> | undefined,
  vars: Record<string, string>,
): NavNode {
  const key = `${componentKey}|${layer.layerId}`;
  if (layer.kind === 'text' && layer.slot) {
    const value = singleLine(texts?.[layer.slot] ?? fillVars(layer.name, vars));
    return {
      key,
      kind: 'text',
      name: value.slice(0, 60) || layer.label || 'Text',
      hint: layer.label ?? 'Text',
      elementId: layer.elementId,
      textSlot: layer.slot,
      children: [],
    };
  }
  return {
    key,
    kind: layer.kind,
    name: layer.name,
    hint: KIND_LABELS[layer.kind],
    elementId: layer.elementId,
    children: layer.children.map((child) => templateNode(componentKey, child, texts, vars)),
  };
}

/** A library component added to a template screen: its editable text and colours. */
function libraryNodes(componentKey: string, moduleId: ModuleId): NavNode[] {
  const schema = EDITABLE_SCHEMA[moduleId];
  return [
    ...(schema?.text ?? []).map((field): NavNode => ({
      key: `${componentKey}|text:${field.slot}`,
      kind: 'text',
      name: field.label,
      hint: 'Text',
      elementId: field.slot,
      textSlot: field.slot,
      children: [],
    })),
    ...(schema?.colors ?? []).map((field): NavNode => ({
      key: `${componentKey}|color:${field.slot}`,
      kind: 'color',
      name: field.label,
      hint: 'Colour',
      elementId: null,
      children: [],
    })),
  ];
}

function countNodes(nodes: NavNode[]): number {
  return nodes.reduce((total, node) => total + 1 + countNodes(node.children), 0);
}

/** The path of nodes from the top of `nodes` down to the one picking `elementId`. */
function nodePath(nodes: NavNode[], elementId: string): NavNode[] | null {
  for (const node of nodes) {
    if (node.elementId === elementId) return [node];
    const below = nodePath(node.children, elementId);
    if (below) return [node, ...below];
  }
  return null;
}

/**
 * Keeps the nodes whose name or hint matches, with the frames around them (opened, in
 * `open`). A matching frame keeps all of its layers.
 */
function filterNodes(nodes: NavNode[], query: string, open: Set<string>): NavNode[] {
  const out: NavNode[] = [];
  for (const node of nodes) {
    const children = filterNodes(node.children, query, open);
    const matches = node.name.toLowerCase().includes(query) || node.hint.toLowerCase().includes(query);
    if (!matches && children.length === 0) continue;
    if (children.length) open.add(node.key);
    out.push(children.length ? { ...node, children } : node);
  }
  return out;
}

/** Scrolls the Navigator list (not the page) just enough to show a row. */
function revealRow(row: HTMLElement | null) {
  const list = row?.closest<HTMLElement>('[data-navigator-scroll]');
  if (!row || !list) return;
  const rowBox = row.getBoundingClientRect();
  const listBox = list.getBoundingClientRect();
  if (rowBox.top < listBox.top) list.scrollTop -= listBox.top - rowBox.top + 8;
  else if (rowBox.bottom > listBox.bottom) list.scrollTop += rowBox.bottom - listBox.bottom + 8;
}

/** CSS outlining the hovered part (or component) in the phone. */
function hoverOutlineCss(hover: { moduleId: ModuleId; elementId: string | null }): string {
  const item = `[data-module-id="${CSS.escape(hover.moduleId)}"]`;
  const outline = 'outline: 1.5px dashed #0040DF !important;';
  if (!hover.elementId) return `${item} [data-studio-tinker-host] { ${outline} outline-offset: 2px; }`;
  const id = CSS.escape(hover.elementId);
  return `${item} :is([${TEMPLATE_LAYER_ATTR}="${id}"], [data-text-name="${id}"], [data-studio-element="${id}"]) { ${outline} outline-offset: 1px; }`;
}

/* ═══════════════════════════ Rows ═══════════════════════════ */

type RowHandlers = {
  isOpen: (key: string) => boolean;
  onToggle: (key: string) => void;
  onPick: (node: NavNode) => void;
  onHover: (node: NavNode | null) => void;
  onSetHidden: (node: NavNode, hidden: boolean) => void;
  isHidden: (node: NavNode) => boolean;
  selectedKey: string | null;
};

function useRevealWhenSelected(selected: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected) revealRow(ref.current);
  }, [selected]);
  return ref;
}

/** Enter/Space picks the row; the right and left arrows open and close it. */
function rowKeys(event: React.KeyboardEvent, pick: () => void, open: boolean, hasChildren: boolean, toggle: () => void) {
  if (event.target !== event.currentTarget) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    pick();
  } else if (hasChildren && ((event.key === 'ArrowRight' && !open) || (event.key === 'ArrowLeft' && open))) {
    event.preventDefault();
    toggle();
  }
}

function LayerTreeRow({ node, depth, handlers }: { node: NavNode; depth: number; handlers: RowHandlers }) {
  const Icon = KIND_ICONS[node.kind];
  const hasChildren = node.children.length > 0;
  const open = hasChildren && handlers.isOpen(node.key);
  const selected = handlers.selectedKey === node.key;
  const hidden = handlers.isHidden(node);
  const ref = useRevealWhenSelected(selected);

  return (
    <li className="list-none">
      <div
        ref={ref}
        role="treeitem"
        tabIndex={0}
        aria-selected={selected}
        aria-expanded={hasChildren ? open : undefined}
        title={node.kind === 'text' ? `${node.hint}: ${node.name}` : node.name}
        onClick={() => handlers.onPick(node)}
        onKeyDown={(event) => rowKeys(event, () => handlers.onPick(node), open, hasChildren, () => handlers.onToggle(node.key))}
        onMouseEnter={() => handlers.onHover(node)}
        onMouseLeave={() => handlers.onHover(null)}
        className={`group flex h-7 cursor-pointer items-center gap-1 rounded-md pr-1 text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/40 ${
          selected ? 'bg-[#0040DF] text-white' : 'text-slate-700 hover:bg-slate-100'
        }`}
        style={{ paddingLeft: 4 + depth * 14 }}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? 'Collapse layer' : 'Expand layer'}
          onClick={(event) => {
            event.stopPropagation();
            if (hasChildren) handlers.onToggle(node.key);
          }}
          className={`grid h-4 w-4 shrink-0 place-items-center rounded ${hasChildren ? '' : 'invisible'}`}
        >
          <ChevronRight className={`h-3 w-3 transition-transform ${open ? 'rotate-90' : ''} ${selected ? 'text-white/80' : 'text-slate-400'}`} />
        </button>
        <Icon className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-white' : node.kind === 'frame' ? 'text-[#0040DF]' : 'text-slate-400'}`} />
        <span className={`min-w-0 flex-1 truncate ${node.kind === 'frame' ? 'font-semibold' : 'font-medium'} ${hidden ? 'opacity-45' : ''}`}>
          {node.name}
        </span>
        {node.elementId && (
          <button
            type="button"
            aria-label={hidden ? `Show ${node.name}` : `Hide ${node.name}`}
            title={hidden ? 'Show layer' : 'Hide layer'}
            onClick={(event) => {
              event.stopPropagation();
              handlers.onSetHidden(node, !hidden);
            }}
            className={`grid h-5 w-5 shrink-0 place-items-center rounded ${
              hidden ? '' : 'opacity-0 focus:opacity-100 group-hover:opacity-100'
            } ${selected ? 'text-white/80 hover:bg-white/20 hover:text-white' : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'}`}
          >
            {hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </button>
        )}
      </div>
      {open && (
        <ul role="group" className="m-0 p-0">
          {node.children.map((child) => (
            <LayerTreeRow key={child.key} node={child} depth={depth + 1} handlers={handlers} />
          ))}
        </ul>
      )}
    </li>
  );
}

function ComponentTreeRow({
  component, handlers, contains, icon, canRemove, onPick, onRemove, onPreview,
}: {
  component: NavComponent;
  handlers: RowHandlers;
  /** A part of this component is selected. */
  contains: boolean;
  icon: NavigatorIconMeta;
  canRemove: boolean;
  onPick: () => void;
  onRemove: () => void;
  onPreview: (event: React.MouseEvent) => void;
}) {
  const hasChildren = component.children.length > 0;
  const open = hasChildren && handlers.isOpen(component.key);
  const selected = handlers.selectedKey === component.key;
  const ref = useRevealWhenSelected(selected);
  const componentNode: NavNode = {
    key: component.key, name: component.title, hint: 'Component', kind: 'frame', elementId: null, children: [],
  };

  return (
    <li className="list-none">
      <div
        ref={ref}
        role="treeitem"
        tabIndex={0}
        aria-selected={selected}
        aria-expanded={hasChildren ? open : undefined}
        title={component.title}
        onClick={onPick}
        onKeyDown={(event) => rowKeys(event, onPick, open, hasChildren, () => handlers.onToggle(component.key))}
        onMouseEnter={() => handlers.onHover(componentNode)}
        onMouseLeave={() => handlers.onHover(null)}
        className={`group flex h-8 cursor-pointer items-center gap-1.5 rounded-md pl-1 pr-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/40 ${
          selected ? 'bg-[#0040DF] text-white' : contains ? 'bg-[#DCE3FF] text-slate-800' : 'text-slate-700 hover:bg-slate-100/80'
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? 'Collapse component' : 'Expand component'}
          onClick={(event) => {
            event.stopPropagation();
            if (hasChildren) handlers.onToggle(component.key);
          }}
          className={`grid h-4 w-4 shrink-0 place-items-center rounded ${hasChildren ? '' : 'invisible'}`}
        >
          <ChevronRight className={`h-3 w-3 transition-transform ${open ? 'rotate-90' : ''} ${selected ? 'text-white/80' : 'text-slate-400'}`} />
        </button>
        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md ${selected ? 'bg-white/20 text-white' : `${icon.bg} ${icon.text}`}`}>
          <icon.Icon className="h-3 w-3" />
        </span>
        <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">{component.title}</span>
        <span className={`shrink-0 text-[9px] font-medium group-focus-within:hidden group-hover:hidden ${selected ? 'text-white/75' : 'text-slate-400'}`}>
          {component.layerCount} {component.layerCount === 1 ? 'layer' : 'layers'}
        </span>
        <span className="hidden shrink-0 items-center gap-0.5 group-focus-within:flex group-hover:flex">
          <button
            type="button"
            title="Preview component"
            aria-label={`Preview ${component.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onPreview(event);
            }}
            className={`grid h-5 w-5 place-items-center rounded ${selected ? 'text-white/80 hover:bg-white/20 hover:text-white' : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'}`}
          >
            <ScanEye className="h-3.5 w-3.5" />
          </button>
          {canRemove && (
            <button
              type="button"
              title="Remove from this screen"
              aria-label={`Remove ${component.title} from this screen`}
              onClick={(event) => {
                event.stopPropagation();
                onRemove();
              }}
              className={`grid h-5 w-5 place-items-center rounded ${selected ? 'text-white/80 hover:bg-white/20 hover:text-white' : 'text-slate-400 hover:bg-red-50 hover:text-red-500'}`}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </span>
      </div>
      {open && (
        <ul role="group" className="m-0 p-0">
          {component.children.map((child) => (
            <LayerTreeRow key={child.key} node={child} depth={1} handlers={handlers} />
          ))}
        </ul>
      )}
    </li>
  );
}

/* ═══════════════════════════ Navigator ═══════════════════════════ */

type Toggle = { open: boolean; at: string };

export function TemplateNavigator({
  doc, pageModules, activePage, expandedPage, query, selectedId,
  onSelectPage, onToggleExpand, onSelectModule, onSelectTextSlot, onSelectPart,
  onRemoveModule, onShowPreview, pageIcon, moduleIcon,
}: {
  doc: TemplateDoc;
  pageModules: Record<PageId, ModuleId[]>;
  activePage: PageId;
  expandedPage: PageId | null;
  query: string;
  selectedId: ModuleId | null;
  onSelectPage: (page: PageId) => void;
  onToggleExpand: (page: PageId) => void;
  onSelectModule: (id: ModuleId) => void;
  onSelectTextSlot: (id: ModuleId, slot: string | null) => void;
  /** Select a part of a component (a template layer id or another part id). */
  onSelectPart: (id: ModuleId, elementId: string) => void;
  /** Removes a component from the screen in the phone. */
  onRemoveModule: (id: ModuleId) => void;
  onShowPreview: (id: ModuleId, event: React.MouseEvent) => void;
  pageIcon: (page: PageId, label: string) => NavigatorIconMeta;
  moduleIcon: (id: ModuleId, title: string) => NavigatorIconMeta;
}) {
  const edit = useEdit();
  const vars = useContext(StudioTemplateLookContext)?.vars ?? {};
  const [toggles, setToggles] = useState<Record<string, Toggle>>({});
  const [hover, setHover] = useState<{ moduleId: ModuleId; elementId: string | null } | null>(null);

  const search = query.trim().toLowerCase();
  const activePart = edit?.activeElementId ?? edit?.activeTextSlot ?? null;

  const screens = templateNavigatorPages(doc, pageModules).map((page) => {
    const components = (pageModules[page.id] ?? []).flatMap((moduleId): NavComponent[] => {
      const key = `${page.id}|${moduleId}`;
      const registered = templateComponentFor(moduleId);
      if (registered) {
        const tree = templateLayerTree(registered.component);
        return [{
          key,
          moduleId,
          title: registered.component.title,
          layerCount: countLayers(tree),
          children: tree.children.map((layer) => templateNode(key, layer, edit?.overrides[moduleId]?.text, vars)),
        }];
      }
      // Library components placed on the screen; shapes and frames drawn on it are in
      // Created Components → Layers.
      const meta = moduleFor(moduleId);
      if (!meta) return [];
      const children = libraryNodes(key, moduleId);
      return [{ key, moduleId, title: meta.title, layerCount: countNodes(children), children }];
    });
    return { ...page, components };
  });

  // What is selected, and the rows to open so it shows.
  const selectedComponent = selectedId
    ? screens.find((screen) => screen.id === activePage)?.components.find((component) => component.moduleId === selectedId)
    : undefined;
  const selectedPath = selectedComponent && activePart ? nodePath(selectedComponent.children, activePart) : null;
  const selectedKey = selectedPath ? selectedPath[selectedPath.length - 1].key : selectedComponent && !activePart ? selectedComponent.key : null;
  const reveal = new Set<string>();
  if (selectedComponent) {
    reveal.add(selectedComponent.key);
    selectedPath?.slice(0, -1).forEach((node) => reveal.add(node.key));
  }

  // While searching, only matching screens, components and layers are listed, opened.
  const searchOpen = new Set<string>();
  const shown = search
    ? screens.flatMap((screen) => {
      const components = screen.components.flatMap((component) => {
        const children = filterNodes(component.children, search, searchOpen);
        const matches = component.title.toLowerCase().includes(search);
        if (!matches && children.length === 0) return [];
        if (children.length) searchOpen.add(component.key);
        return [children.length ? { ...component, children } : component];
      });
      if (components.length === 0 && !screen.label.toLowerCase().includes(search)) return [];
      if (components.length) searchOpen.add(`page|${screen.id}`);
      return [{ ...screen, components }];
    })
    : screens;

  // Rows the selection or search opens stay open until closed again for that selection
  // or search; other rows open and close only when clicked.
  const epoch = `${selectedKey ?? ''}|${search}`;
  const forced = (key: string) => searchOpen.has(key) || reveal.has(key);
  const isOpen = (key: string) => {
    const toggle = toggles[key];
    if (toggle && (toggle.at === epoch || !forced(key))) return toggle.open;
    return forced(key);
  };
  const toggleOpen = (key: string) => {
    const next = !isOpen(key);
    setToggles((previous) => ({ ...previous, [key]: { open: next, at: epoch } }));
  };

  const pick = (pageId: PageId, moduleId: ModuleId, node: NavNode | null) => {
    if (pageId !== activePage) onSelectPage(pageId);
    if (!node || (!node.elementId && !node.textSlot)) onSelectModule(moduleId);
    else if (node.textSlot) onSelectTextSlot(moduleId, node.textSlot);
    else if (node.elementId) onSelectPart(moduleId, node.elementId);
  };

  const handlersFor = (pageId: PageId, moduleId: ModuleId): RowHandlers => ({
    isOpen,
    onToggle: toggleOpen,
    onPick: (node) => pick(pageId, moduleId, node),
    onHover: (node) => setHover(node && pageId === activePage ? { moduleId, elementId: node.elementId } : null),
    onSetHidden: (node, hidden) => {
      if (node.elementId) edit?.setElementHidden(moduleId, node.elementId, hidden);
    },
    isHidden: (node) => !!node.elementId && !!edit?.hiddenElements[moduleId]?.includes(node.elementId),
    selectedKey,
  });

  if (search && shown.length === 0) {
    return (
      <li className="list-none px-2 py-6 text-center text-[10px] text-slate-400">
        No screens, components or layers match “{query.trim()}”.
      </li>
    );
  }

  return (
    <>
      {shown.map((screen) => {
        const active = screen.id === activePage;
        const expanded = search ? isOpen(`page|${screen.id}`) || expandedPage === screen.id : expandedPage === screen.id;
        const meta = pageIcon(screen.id, screen.label);
        const count = screens.find((item) => item.id === screen.id)?.components.length ?? 0;

        return (
          <li key={screen.id} className="relative mb-2 list-none">
            {active && hover && <style>{hoverOutlineCss(hover)}</style>}
            <div className={`rounded-xl border transition ${expanded ? 'border-slate-200 bg-white shadow-sm' : 'border-transparent'}`}>
              <div
                role="button"
                tabIndex={0}
                aria-expanded={expanded}
                onClick={() => {
                  if (!active) onSelectPage(screen.id);
                  if (search && searchOpen.has(`page|${screen.id}`)) toggleOpen(`page|${screen.id}`);
                  else onToggleExpand(screen.id);
                }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
                  event.preventDefault();
                  event.currentTarget.click();
                }}
                className={`flex cursor-pointer items-center gap-2 px-2.5 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/40 ${
                  !expanded && active ? 'rounded-xl bg-[#EDEFFC]' : 'rounded-xl'
                }`}
              >
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md ${meta.bg} ${meta.text}`}>
                  <meta.Icon className="h-3.5 w-3.5" />
                </span>
                <span className={`min-w-0 flex-1 truncate text-left text-[12px] ${active ? 'font-semibold text-[#0040DF]' : 'font-medium text-slate-700'}`}>
                  {screen.label}
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-[#0040DF] font-semibold text-white' : 'bg-[#E3E6F7] font-medium text-slate-500'}`}>
                  {count} comps
                </span>
                <span className="grid h-5 w-5 place-items-center rounded-full text-slate-400">
                  {expanded ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </div>

              {expanded && (
                <div className="border-t border-slate-100 px-1.5 pb-2 pt-1">
                  {screen.components.length === 0 ? (
                    <p className="rounded-md bg-[#F7F8FF] px-2 py-2 text-[10px] text-slate-500">
                      Nothing on this screen yet. Add components from the Comps tab.
                    </p>
                  ) : (
                    <ul role="tree" aria-label={`${screen.label} components`} className="m-0 space-y-0.5 p-0">
                      {screen.components.map((component) => (
                        <ComponentTreeRow
                          key={component.key}
                          component={component}
                          handlers={handlersFor(screen.id, component.moduleId)}
                          contains={!!selectedComponent && selectedComponent.key === component.key && !!activePart && selectedKey !== component.key}
                          icon={moduleIcon(component.moduleId, component.title)}
                          canRemove={active}
                          onPick={() => {
                            const wasSelected = selectedKey === component.key;
                            pick(screen.id, component.moduleId, null);
                            // Picking the selected component again opens or closes its layers.
                            if (wasSelected) toggleOpen(component.key);
                          }}
                          onRemove={() => onRemoveModule(component.moduleId)}
                          onPreview={(event) => onShowPreview(component.moduleId, event)}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </>
  );
}
