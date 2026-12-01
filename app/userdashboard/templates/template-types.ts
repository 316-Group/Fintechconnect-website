/**
 * App templates: complete app designs stored as JSON files in `public/templates`.
 *
 * `public/templates/index.json` lists the templates and the app theme (builder step) each
 * belongs to. Each template file describes its pages, the components on each page as trees
 * of layout nodes, and the design tokens those nodes use. Brand values are never written into
 * the nodes: they point at tokens (`$primary`, `$accent`, `button` radius…), which are filled
 * from the look the user picks, so the layout stays exact while the colours, font, text size
 * and button shape follow the user's choices.
 */

/** Where the list of templates is served from (passed through getPath). */
export const TEMPLATE_INDEX_PATH = '/templates/index.json';

/**
 * A colour: `$token`, `$token@0.4` (the token at 40% opacity), `#RRGGBB`, `#RRGGBBAA`,
 * `rgba(…)`, `white`, `black` or `transparent`.
 */
export type ColorRef = string;
export type Gradient = { angle: number; stops: ColorRef[] };
export type Fill = ColorRef | Gradient;

/**
 * Corner radius: pixels, or a role that follows the button shape picked in the builder
 * (`button`, `chip`, `tile` for icon tiles, `field` for inputs, `card`), or `full` for circles.
 */
export type RadiusRef = number | 'button' | 'chip' | 'tile' | 'field' | 'card' | 'full' | [number, number, number, number];
export type Shadow = { x: number; y: number; blur: number; spread?: number; color: ColorRef };
/** One value, [vertical, horizontal], or [top, right, bottom, left]. */
export type Insets = number | [number, number] | [number, number, number, number];

/** How a node is laid out and painted. Text settings are inherited by the nodes inside. */
export type NodeStyle = {
  /** Frames lay out their children in a column (default) or a row. */
  dir?: 'row' | 'col';
  gap?: number;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
  p?: Insets;
  m?: Insets;
  /** Pixels, `fill` (take the free space) or `hug` (fit the content). */
  w?: number | 'fill' | 'hug';
  h?: number | 'fill' | 'hug';
  minW?: number;
  maxW?: number;
  minH?: number;
  shrink?: number;
  /** Placed against the parent frame's edges instead of in its layout. */
  abs?: { top?: number; right?: number; bottom?: number; left?: number };
  z?: number;
  /** Clips content to the frame (and its corners). */
  clip?: boolean;
  bg?: Fill;
  radius?: RadiusRef;
  border?: { w: number; color: ColorRef; style?: 'solid' | 'dashed' };
  shadow?: Shadow | Shadow[];
  opacity?: number;
  /** Frosted glass: blurs what is behind the frame. */
  blur?: number;
  size?: number;
  weight?: number;
  color?: ColorRef;
  /** Line height as a multiple of the font size. */
  lh?: number;
  /** Letter spacing in pixels. */
  ls?: number;
  upper?: boolean;
  ta?: 'left' | 'center' | 'right';
  nowrap?: boolean;
  /** One line, cut off with "…" when too long. */
  ellipsis?: boolean;
};

export type FrameNode = {
  type: 'frame';
  name?: string;
  style?: NodeStyle;
  children?: TemplateNode[];
  /** In the Studio's Preview, tapping the frame opens this page (a Studio page id). */
  tap?: string;
  /** Makes the frame's fill editable in the Studio's Design tab under this slot name. */
  colorSlot?: string;
  colorLabel?: string;
};

export type TextNode = {
  type: 'text';
  /** The text's slot name: edits made in the Studio are stored under it. Unique per component. */
  slot: string;
  /** Shown in the Studio's layer list. */
  label?: string;
  /** May use {{brand}}, {{cur}} (currency symbol) and {{code}} (currency code). */
  text: string;
  style?: NodeStyle;
};

/** A single-colour icon from Iconify (e.g. `hugeicons:home-01`), drawn in `color`. */
export type IconNode = {
  type: 'icon';
  icon: string;
  size?: number;
  color?: ColorRef;
  style?: NodeStyle;
};

/**
 * A picture: `iconify:<prefix>:<name>` for a multi-colour Iconify icon (avatars, logos),
 * an absolute https URL, or a path under /templates.
 */
export type ImageNode = {
  type: 'image';
  src: string;
  size?: number;
  alt?: string;
  style?: NodeStyle;
};

/**
 * An on/off switch. `bind: "freeze"` follows the prototype's card freeze state; otherwise it
 * starts at `on` and flips by itself in the Studio's Preview.
 */
export type ToggleNode = {
  type: 'toggle';
  on?: boolean;
  bind?: 'freeze';
  /** The track colour while on (default `$primary`). */
  color?: ColorRef;
  style?: NodeStyle;
};

export type TemplateNode = FrameNode | TextNode | IconNode | ImageNode | ToggleNode;

/** Library groups, as used by the Studio's component library. */
export type TemplateCategory = 'balances' | 'actions' | 'fx' | 'ledger' | 'security' | 'onboarding';

export type TemplateComponent = {
  title: string;
  subtitle: string;
  category: TemplateCategory;
  root: TemplateNode;
};

export type TemplatePage = {
  /** A Studio page: home, send, transfers, cards, history, profile, accounts, payments… */
  pageId: string;
  /** Label for this screen in previews (the Studio keeps its own page names). */
  label: string;
  /** Component keys, top to bottom. */
  components: string[];
};

export type TemplateNavItem = {
  /** Studio tab: home, activity, send, cards or settings. */
  tab: string;
  label?: string;
  icon: string;
  /** The raised button in the middle of the bar. */
  center?: boolean;
};

export type TemplateNav = {
  items: TemplateNavItem[];
  /** Pages shown without the tab bar (e.g. a transfer flow). */
  hideOn?: string[];
  /** The tab shown as active on a page, where it differs from the Studio's (page id → tab). */
  pageTabs?: Record<string, string>;
};

export type TokenValue = string | { light: string; dark: string };

/** The look a template was designed with, used until the user picks their own. */
export type TemplateLookDefaults = {
  primary: string;
  accent: string;
  font: string;
  shape: 'sharp' | 'rounded' | 'pill';
  appearance: 'light' | 'dark';
  textSize: 'standard' | 'large';
};

export type TemplateDoc = {
  schema: 1;
  id: string;
  version: number;
  name: string;
  /** A few words after the name in the Preview dialog, e.g. "Neobank & Wealth Experience". */
  tagline?: string;
  themeId: string;
  description: string;
  appKind: 'banking' | 'wallet' | 'crypto';
  look: TemplateLookDefaults;
  /**
   * Colours by name. `primary` and `accent` come from the user's look; `onPrimary`,
   * `onAccent`, `primarySoft`, `accentSoft`, `primaryLight` and `primaryDark` are worked
   * out from them. Others (bg, surface, text, muted…) are set here, with light/dark values.
   */
  tokens: Record<string, TokenValue>;
  screen: { bg: ColorRef; text: ColorRef };
  nav?: TemplateNav;
  pages: TemplatePage[];
  components: Record<string, TemplateComponent>;
};

/** One entry of public/templates/index.json. */
export type TemplateIndexEntry = {
  id: string;
  themeId: string;
  name: string;
  description: string;
  /** Path of the template file, relative to /templates. */
  file: string;
  version: number;
  screens: number;
  /** Pages shown on the theme card, in order. */
  cover: string[];
};

export type TemplateIndex = { schema: 1; templates: TemplateIndexEntry[] };

/* ───────────────────────────── reading files ───────────────────────────── */

const ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
const KEY = /^[A-Za-z][A-Za-z0-9]{0,47}$/;
const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === 'string';

/** The template list, or null when the file isn't a usable index. */
export function readTemplateIndex(raw: unknown): TemplateIndex | null {
  if (!isObject(raw) || raw.schema !== 1 || !Array.isArray(raw.templates)) return null;
  const templates = raw.templates.filter((entry): entry is TemplateIndexEntry =>
    isObject(entry)
    && isString(entry.id) && ID.test(entry.id)
    && isString(entry.themeId) && isString(entry.name) && isString(entry.description)
    && isString(entry.file) && /^[a-z0-9/_-]+\.json$/.test(entry.file) && !entry.file.includes('..')
    && typeof entry.version === 'number' && typeof entry.screens === 'number'
    && Array.isArray(entry.cover) && entry.cover.every(isString));
  return { schema: 1, templates };
}

/**
 * Checks a template's outline (ids, pages, components). Nodes are drawn defensively, so
 * unknown node types or style values are skipped rather than rejected here.
 */
export function readTemplateDoc(raw: unknown): TemplateDoc | null {
  if (!isObject(raw) || raw.schema !== 1) return null;
  if (!isString(raw.id) || !ID.test(raw.id) || typeof raw.version !== 'number') return null;
  if (!isString(raw.name) || !isString(raw.themeId)) return null;
  if (!['banking', 'wallet', 'crypto'].includes(raw.appKind as string)) return null;
  if (!isObject(raw.look) || !isObject(raw.tokens) || !isObject(raw.screen)) return null;
  if (!isObject(raw.components) || !Array.isArray(raw.pages)) return null;
  const components = raw.components as Record<string, unknown>;
  for (const [key, component] of Object.entries(components)) {
    if (!KEY.test(key) || !isObject(component) || !isObject(component.root)) return null;
    if (!isString(component.title) || !isString(component.subtitle)) return null;
  }
  for (const page of raw.pages) {
    if (!isObject(page) || !isString(page.pageId) || !Array.isArray(page.components)) return null;
    if (!page.components.every((key) => isString(key) && key in components)) return null;
  }
  return raw as unknown as TemplateDoc;
}
