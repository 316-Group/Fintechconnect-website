'use client';

/**
 * Draws template components from their JSON nodes. Text is drawn with the Studio's
 * EditableText and frame fills read useModuleColor, so inside the Studio every text and
 * marked colour is editable like a library component's; outside it (builder previews) the
 * same code draws the template as designed.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { EditableText, useModuleColor } from '../studio/edit-context';
import { TEMPLATE_LAYER_ROOT, childLayerId } from '../studio/template-layers';
import {
  colorOf, ensureWebFont, fillOf, fillVars, radiusOf, type ResolvedTheme,
} from './template-theme';
import type {
  FrameNode, IconNode, ImageNode, Insets, NodeStyle, TemplateComponent, TemplateDoc,
  TemplateNav, TemplateNavItem, TemplateNode, TextNode, ToggleNode,
} from './template-types';

type Dir = 'row' | 'col';

/** What the nodes of one component draw with. */
export type TemplateEnv = {
  theme: ResolvedTheme;
  /** Taps open pages and toggles switch (the Studio's Preview; off in thumbnails). */
  interactive: boolean;
  goTo?: (pageId: string) => void;
  freeze?: { on: boolean; toggle: () => void };
  /** Studio only: the Design-tab styling saved for a layer, drawn over the template's own. */
  layerCss?: (layer: string, kind: 'frame' | 'icon' | 'image') => React.CSSProperties | undefined;
};

const EnvContext = createContext<TemplateEnv | null>(null);

/** Loads the theme's web font (once per page). */
export function useWebFont(family: string | null) {
  useEffect(() => { ensureWebFont(family); }, [family]);
}

/* ───────────────────────────── styles ───────────────────────────── */

const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' } as const;
const JUSTIFY = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between', around: 'space-around' } as const;

function insetsCss(value: Insets | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number') return `${value}px`;
  return value.map((side) => `${side}px`).join(' ');
}

/** Size, position, paint and text settings shared by every node type. */
function nodeCss(style: NodeStyle | undefined, theme: ResolvedTheme, parentDir: Dir): React.CSSProperties {
  const s = style ?? {};
  const css: React.CSSProperties = {};

  if (typeof s.w === 'number') {
    css.width = s.w;
    if (parentDir === 'row') css.flexShrink = 0;
  } else if (s.w === 'fill') {
    if (parentDir === 'row') { css.flex = '1 1 0%'; css.minWidth = 0; } else css.alignSelf = 'stretch';
  } else if (s.w === 'hug') {
    css.width = 'fit-content';
  }
  if (typeof s.h === 'number') {
    css.height = s.h;
    if (parentDir === 'col') css.flexShrink = 0;
  } else if (s.h === 'fill') {
    if (parentDir === 'col') { css.flex = '1 1 0%'; css.minHeight = 0; } else css.alignSelf = 'stretch';
  }
  if (s.minW !== undefined) css.minWidth = s.minW;
  if (s.maxW !== undefined) css.maxWidth = s.maxW;
  if (s.minH !== undefined) css.minHeight = s.minH;
  if (s.shrink !== undefined) css.flexShrink = s.shrink;
  if (s.m !== undefined) css.margin = insetsCss(s.m);
  if (s.p !== undefined) css.padding = insetsCss(s.p);

  if (s.abs) {
    css.position = 'absolute';
    Object.assign(css, s.abs);
  }
  if (s.z !== undefined) css.zIndex = s.z;
  if (s.clip) css.overflow = 'hidden';

  const background = fillOf(s.bg, theme);
  if (background) css.background = background;
  const radius = radiusOf(s.radius, theme);
  if (radius) css.borderRadius = radius;
  if (s.border) css.border = `${s.border.w}px ${s.border.style ?? 'solid'} ${colorOf(s.border.color, theme)}`;
  if (s.shadow) {
    const shadows = Array.isArray(s.shadow) ? s.shadow : [s.shadow];
    css.boxShadow = shadows
      .map((shadow) => `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread ?? 0}px ${colorOf(shadow.color, theme)}`)
      .join(', ');
  }
  if (s.opacity !== undefined) css.opacity = s.opacity;
  if (s.blur) {
    css.backdropFilter = `blur(${s.blur}px)`;
    css.WebkitBackdropFilter = `blur(${s.blur}px)`;
  }

  if (s.size !== undefined) css.fontSize = Math.round(s.size * theme.textScale * 10) / 10;
  if (s.weight !== undefined) css.fontWeight = s.weight;
  if (s.color !== undefined) css.color = colorOf(s.color, theme);
  if (s.lh !== undefined) css.lineHeight = s.lh;
  if (s.ls !== undefined) css.letterSpacing = s.ls;
  if (s.upper) css.textTransform = 'uppercase';
  if (s.ta) css.textAlign = s.ta;
  if (s.nowrap) css.whiteSpace = 'nowrap';
  if (s.ellipsis) {
    css.overflow = 'hidden';
    css.textOverflow = 'ellipsis';
    css.whiteSpace = 'nowrap';
    css.minWidth = 0;
  }
  return css;
}

/* ───────────────────────────── nodes ───────────────────────────── */

/**
 * `layer` is the node's layer id (see studio/template-layers), written to
 * data-template-layer so the Studio's Navigator can pick and outline the node.
 */
function NodeView({ node, parentDir, layer }: { node: TemplateNode; parentDir: Dir; layer: string }) {
  switch (node?.type) {
    case 'frame': return <FrameView node={node} parentDir={parentDir} layer={layer} />;
    case 'text': return <TextView node={node} parentDir={parentDir} />;
    case 'icon': return <IconView node={node} parentDir={parentDir} layer={layer} />;
    case 'image': return <ImageView node={node} parentDir={parentDir} layer={layer} />;
    case 'toggle': return <ToggleView node={node} parentDir={parentDir} layer={layer} />;
    default: return null;
  }
}

function FrameView({ node, parentDir, layer }: { node: FrameNode; parentDir: Dir; layer: string }) {
  const env = useContext(EnvContext)!;
  // An edited fill (Design tab) replaces the template's, gradient included.
  const editedFill = useModuleColor(node.colorSlot ?? '', '');
  const s = node.style ?? {};
  const dir: Dir = s.dir === 'row' ? 'row' : 'col';
  const css: React.CSSProperties = {
    display: 'flex',
    flexDirection: dir === 'row' ? 'row' : 'column',
    alignItems: ALIGN[s.align ?? (dir === 'row' ? 'center' : 'stretch')],
    justifyContent: JUSTIFY[s.justify ?? 'start'],
    flexWrap: s.wrap ? 'wrap' : undefined,
    gap: s.gap,
    position: 'relative',
    boxSizing: 'border-box',
    minWidth: 0,
    ...nodeCss(s, env.theme, parentDir),
  };
  if (node.colorSlot && editedFill) css.background = editedFill;
  Object.assign(css, env.layerCss?.(layer, 'frame'));

  const children = (node.children ?? []).map((child, index) => (
    <NodeView key={index} node={child} parentDir={dir} layer={childLayerId(layer, index)} />
  ));
  const target = node.tap;
  if (target && env.interactive && env.goTo) {
    const open = () => env.goTo?.(target);
    return (
      <div
        role="button"
        tabIndex={0}
        data-template-layer={layer}
        aria-label={node.name ?? `Open ${target}`}
        onClick={(event) => { event.stopPropagation(); open(); }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
        }}
        style={{ ...css, cursor: 'pointer' }}
      >
        {children}
      </div>
    );
  }
  return <div data-template-node={node.name} data-template-layer={layer} style={css}>{children}</div>;
}

function TextView({ node, parentDir }: { node: TextNode; parentDir: Dir }) {
  const env = useContext(EnvContext)!;
  return (
    <EditableText
      slot={node.slot}
      fallback={fillVars(node.text, env.theme)}
      style={{ display: 'block', ...nodeCss(node.style, env.theme, parentDir) }}
    />
  );
}

const ICONIFY = 'https://api.iconify.design';

/** `prefix:name` → the Iconify SVG URL, or null for anything else. */
function iconifyUrl(name: string): string | null {
  const match = /^([a-z0-9-]+):([a-z0-9-]+)$/.exec(name);
  return match ? `${ICONIFY}/${match[1]}/${match[2]}.svg` : null;
}

function IconView({ node, parentDir, layer }: { node: IconNode; parentDir: Dir; layer: string }) {
  const env = useContext(EnvContext)!;
  const url = iconifyUrl(node.icon);
  const size = node.size ?? 16;
  if (!url) return null;
  const mask = `url("${url}") center / contain no-repeat`;
  return (
    <span
      aria-hidden
      data-template-layer={layer}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        background: colorOf(node.color, env.theme) ?? 'currentColor',
        WebkitMask: mask,
        mask,
        ...nodeCss(node.style, env.theme, parentDir),
        ...env.layerCss?.(layer, 'icon'),
      }}
    />
  );
}

function imageUrl(src: string): string | null {
  if (src.startsWith('iconify:')) return iconifyUrl(src.slice('iconify:'.length));
  if (/^https:\/\/[^\s"']+$/.test(src)) return src;
  return null;
}

function ImageView({ node, parentDir, layer }: { node: ImageNode; parentDir: Dir; layer: string }) {
  const env = useContext(EnvContext)!;
  const url = imageUrl(node.src);
  if (!url) return null;
  const size = node.size;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- template pictures come from Iconify or the template folder
    <img
      src={url}
      alt={node.alt ?? ''}
      draggable={false}
      data-template-layer={layer}
      style={{
        display: 'block',
        flexShrink: 0,
        objectFit: 'cover',
        ...(size ? { width: size, height: size } : {}),
        ...nodeCss(node.style, env.theme, parentDir),
        ...env.layerCss?.(layer, 'image'),
      }}
    />
  );
}

function ToggleView({ node, parentDir, layer }: { node: ToggleNode; parentDir: Dir; layer: string }) {
  const env = useContext(EnvContext)!;
  const [localOn, setLocalOn] = useState(node.on ?? false);
  const bound = node.bind === 'freeze' && env.freeze
    ? env.freeze
    : { on: localOn, toggle: () => setLocalOn((value) => !value) };
  const on = bound.on;
  const track = (
    <span
      aria-hidden
      data-template-layer={env.interactive ? undefined : layer}
      style={{
        display: 'inline-flex',
        width: 34,
        height: 20,
        padding: 2,
        borderRadius: 999,
        boxSizing: 'border-box',
        flexShrink: 0,
        justifyContent: on ? 'flex-end' : 'flex-start',
        background: on ? colorOf(node.color, env.theme) ?? env.theme.colors.primary : env.theme.colors.track ?? '#D4D6DE',
        transition: 'background 150ms',
        ...nodeCss(node.style, env.theme, parentDir),
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: 999, background: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
    </span>
  );
  if (!env.interactive) return track;
  return (
    <button
      type="button"
      role="switch"
      data-template-layer={layer}
      aria-checked={on}
      aria-label="Toggle"
      onClick={(event) => { event.stopPropagation(); bound.toggle(); }}
      style={{ display: 'inline-flex', padding: 0, border: 0, background: 'none', cursor: 'pointer', borderRadius: 999 }}
    >
      {track}
    </button>
  );
}

/* ───────────────────────────── components & screens ───────────────────────────── */

/** One template component, drawn with the given theme. */
export function TemplateComponentView({ component, env }: { component: TemplateComponent; env: TemplateEnv }) {
  useWebFont(env.theme.webFont);
  return (
    <EnvContext.Provider value={env}>
      <div
        data-template-root
        style={{
          fontFamily: env.theme.fontStack,
          color: env.theme.colors.text,
          lineHeight: 1.25,
          fontSize: 12 * env.theme.textScale,
        }}
      >
        <NodeView node={component.root} parentDir="col" layer={TEMPLATE_LAYER_ROOT} />
      </div>
    </EnvContext.Provider>
  );
}

/** Which tab a page belongs to, for the tab bar's active state (matches the Studio's). */
const PAGE_TABS: Record<string, string> = {
  signin: 'home', home: 'home', accounts: 'home', transfers: 'home', send: 'send', payments: 'home',
  cards: 'cards', history: 'activity', notifications: 'home', profile: 'settings', splash: 'home',
};

/** The tab bar's colours, when the Studio's Design tab has changed them. */
export type TemplateNavLook = {
  background?: string;
  active?: string;
  inactive?: string;
  /** The bar's box styling (fill, corners, stroke…), drawn over its own. */
  style?: React.CSSProperties;
};

/** The template's own tab bar, drawn at the bottom of the screen. */
export function TemplateNavBar({
  nav, pageId, theme, onTab, look, renderLabel, editing,
}: {
  nav: TemplateNav;
  pageId: string;
  theme: ResolvedTheme;
  onTab?: (tab: string) => void;
  look?: TemplateNavLook;
  /** Draws a tab's label (the Studio makes it editable). */
  renderLabel?: (item: TemplateNavItem, label: string) => React.ReactNode;
  /** Studio Design tab: a click selects the bar to edit it, instead of switching tabs. */
  editing?: { selected: boolean; onSelect: () => void };
}) {
  useWebFont(theme.webFont);
  const ownTab = nav.pageTabs && typeof nav.pageTabs === 'object' ? nav.pageTabs[pageId] : undefined;
  const activeTab = (typeof ownTab === 'string' ? ownTab : PAGE_TABS[pageId]) ?? 'home';
  const { colors } = theme;
  const activeColor = look?.active ?? colors.primaryText;
  const inactiveColor = look?.inactive ?? colors.muted;
  const dotColor = look?.active ?? colors.primary;
  // Without onTab (previews, which may sit inside a button, and the Design tab) the items are plain, not buttons.
  const Item = onTab ? 'button' : 'span';
  const itemProps = (tab: string) => (onTab ? { type: 'button' as const, onClick: () => onTab(tab) } : {});
  return (
    <nav
      aria-label="App tabs"
      aria-hidden={onTab || editing ? undefined : true}
      data-bottom-dock={editing ? '' : undefined}
      title={editing && !editing.selected ? 'Bottom navigation: click to edit' : undefined}
      onClick={editing ? (event) => { event.stopPropagation(); editing.onSelect(); } : undefined}
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        padding: '8px 10px 14px',
        backgroundColor: look?.background ?? colors.surface,
        borderRadius: '20px 20px 0 0',
        boxShadow: theme.dark ? '0 -1px 0 rgba(255,255,255,0.06)' : '0 -6px 20px rgba(20,20,43,0.06)',
        fontFamily: theme.fontStack,
        ...(editing ? {
          cursor: editing.selected ? 'default' : 'pointer',
          outline: editing.selected ? '2px solid #0040DF' : undefined,
          outlineOffset: editing.selected ? 2 : undefined,
        } : {}),
        ...look?.style,
      }}
    >
      {nav.items.map((item) => {
        const active = !item.center && item.tab === activeTab;
        const url = iconifyUrl(item.icon);
        const mask = url ? `url("${url}") center / contain no-repeat` : undefined;
        if (item.center) {
          return (
            <Item
              key={item.tab}
              {...itemProps(item.tab)}
              aria-label={item.label ?? 'Transfer'}
              style={{
                display: 'grid', placeItems: 'center', width: 40, height: 40, marginTop: -14,
                border: 0, cursor: onTab ? 'pointer' : 'default',
                borderRadius: radiusOf('tile', theme) === '9999px' ? 14 : radiusOf('tile', theme),
                background: colors.accent,
                boxShadow: `0 8px 18px ${colorOf('$accent@0.45', theme)}`,
              }}
            >
              <span aria-hidden style={{ width: 18, height: 18, background: colors.onAccent, WebkitMask: mask, mask }} />
            </Item>
          );
        }
        return (
          <Item
            key={item.tab}
            {...itemProps(item.tab)}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            style={{
              position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              minWidth: 40, padding: '2px 4px', border: 0, background: 'none',
              cursor: onTab ? 'pointer' : 'default',
              color: active ? activeColor : inactiveColor,
            }}
          >
            <span aria-hidden style={{ width: 16, height: 16, background: 'currentColor', WebkitMask: mask, mask }} />
            <span style={{ fontSize: 8 * theme.textScale, fontWeight: active ? 700 : 500 }}>
              {renderLabel ? renderLabel(item, item.label ?? '') : item.label}
            </span>
            {active && (
              <span aria-hidden style={{ position: 'absolute', bottom: -5, width: 4, height: 4, borderRadius: 999, background: dotColor }} />
            )}
          </Item>
        );
      })}
    </nav>
  );
}

/** A phone a screen can be shown on, for its status bar and camera cut-out. */
export type TemplateDevice = 'iphone' | 'pixel';

/** The phone's status bar: the time, then signal, Wi-Fi and battery (in Android's order on a Pixel). */
function StatusBar({ device }: { device?: TemplateDevice }) {
  const pixel = device === 'pixel';
  return (
    <div
      aria-hidden
      style={{
        position: 'relative', display: 'flex', height: 32, alignItems: 'center', justifyContent: 'space-between',
        padding: pixel ? '2px 18px 0' : '2px 26px 0', fontSize: pixel ? 10.5 : 11, fontWeight: 600, letterSpacing: '-0.01em',
      }}
    >
      <span>9:41</span>
      {device === 'iphone' && (
        <span style={{ position: 'absolute', left: '50%', top: 6, width: 80, height: 22, marginLeft: -40, borderRadius: 999, background: '#000' }} />
      )}
      {pixel && (
        <span style={{ position: 'absolute', left: '50%', top: 10, width: 12, height: 12, marginLeft: -6, borderRadius: 999, background: '#000' }} />
      )}
      {pixel ? (
        <svg width="40" height="11" viewBox="0 0 40 11" fill="currentColor">
          <path d="M6 10.4 0.6 4.2a8.6 8.6 0 0 1 10.8 0Z" />
          <path d="M14.5 10.4 24 1v9.4Z" />
          <rect x="31" y="0.6" width="6.4" height="9.8" rx="1.3" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
          <rect x="32.3" y="3.4" width="3.8" height="5.7" rx="0.6" />
          <rect x="32.8" y="0" width="2.8" height="1" rx="0.4" opacity="0.45" />
        </svg>
      ) : (
        <svg width="64" height="11" viewBox="0 0 64 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="3.5" rx="0.8" />
          <rect x="4.3" y="5" width="3" height="5.5" rx="0.8" />
          <rect x="8.6" y="3" width="3" height="7.5" rx="0.8" />
          <rect x="12.9" y="1" width="3" height="9.5" rx="0.8" />
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M20.2 4.2a8.2 8.2 0 0 1 11.6 0" />
            <path d="M22.7 6.7a4.6 4.6 0 0 1 6.6 0" />
          </g>
          <circle cx="26" cy="9.3" r="1.3" />
          <rect x="37.5" y="1.2" width="22" height="9" rx="2.7" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
          <rect x="39.2" y="2.9" width="15.6" height="5.6" rx="1.4" />
          <rect x="60.4" y="4.2" width="1.6" height="3" rx="0.8" opacity="0.45" />
        </svg>
      )}
    </div>
  );
}

/**
 * A whole template screen in a phone outline, as it will look in the Studio: status bar,
 * the page's components with the Studio's spacing, and the tab bar. Used by previews.
 * With `height`, the screen is cut to that height like a phone display, with the tab bar
 * kept at its bottom; otherwise it grows to fit the page. With `device`, the status bar has
 * that phone's camera cut-out.
 */
export function TemplateScreen({
  doc, pageId, theme, minHeight = 640, height, radius = 28, device,
}: {
  doc: TemplateDoc;
  pageId: string;
  theme: ResolvedTheme;
  minHeight?: number;
  height?: number;
  /** Corner radius of the display. */
  radius?: number;
  device?: TemplateDevice;
}) {
  const page = doc.pages.find((item) => item.pageId === pageId);
  const showNav = !!doc.nav && !(doc.nav.hideOn ?? []).includes(pageId);
  const env: TemplateEnv = { theme, interactive: false };
  const textColor = colorOf(doc.screen.text, theme);
  return (
    <div
      style={{
        position: 'relative', width: 320, ...(height ? { height } : { minHeight }), overflow: 'hidden', borderRadius: radius,
        background: fillOf(doc.screen.bg, theme), color: textColor,
        fontFamily: theme.fontStack,
      }}
    >
      <StatusBar device={device} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: `4px 12px ${showNav ? 80 : 20}px` }}>
        {(page?.components ?? []).map((key) => {
          const component = doc.components[key];
          return component ? <TemplateComponentView key={key} component={component} env={env} /> : null;
        })}
      </div>
      {showNav && doc.nav && <TemplateNavBar nav={doc.nav} pageId={pageId} theme={theme} />}
    </div>
  );
}
