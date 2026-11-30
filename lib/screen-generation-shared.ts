/**
 * "Generate Project with AI": the shapes passed between the Product Builder, the server route
 * (POST /api/studio/generate/) and Claude. Plain data and checks only, so the browser and the
 * server can both import it.
 *
 * The browser sends the project brief plus a catalogue of the Studio's components (it owns
 * that library, since it renders it). The server asks Claude to pick components for every
 * screen and rewrite their text and colours, and returns them as a GeneratedApp, which the
 * browser turns into an ordinary, editable Studio build.
 */

export const GENERATION_ENDPOINT = '/api/studio/generate/';

/* ------------------------------- Catalogue ------------------------------- */

/** One editable text or colour slot of a component, with the value it shows by default. */
export type CatalogueSlot = { slot: string; label: string; default: string };

export type CatalogueModule = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  text: CatalogueSlot[];
  colors: CatalogueSlot[];
};

export type CataloguePage = {
  id: string;
  label: string;
  /** The page holds a single component (the Studio swaps it rather than stacking). */
  singleSlot: boolean;
  /** The components the Studio suggests for this page, for banking/wallet apps and for crypto apps. */
  suggested: { banking: string[]; crypto: string[] };
};

export type GenerationCatalogue = {
  appKinds: { id: string; label: string; blurb: string }[];
  pages: CataloguePage[];
  modules: CatalogueModule[];
};

/* --------------------------------- Brief --------------------------------- */

/** What the Product Builder knows about the project, in words Claude can use directly. */
export type ProjectBrief = {
  projectName: string;
  description: string;
  archetype: string;
  targetCustomer: string;
  region: string;
  jurisdiction: string;
  currencies: { code: string; symbol: string; name: string; base: boolean }[];
  capabilities: { title: string; description: string }[];
  channel: string;
  theme: string;
  look: {
    primary: string;
    accent: string;
    palette: string | null;
    appearance: string;
    font: string;
    textSize: string;
    buttonShape: string;
    brandFeel: string;
  };
  vision: string;
};

/* --------------------------------- Result -------------------------------- */

export type GeneratedComponent = {
  moduleId: string;
  /** Text slot → new text. Only the slots Claude changed. */
  text: Record<string, string>;
  /** Colour slot → #RRGGBB. */
  colors: Record<string, string>;
};

export type GeneratedApp = {
  appKind: string;
  /** One sentence describing what was built, shown to the user. */
  summary: string;
  pages: { pageId: string; components: GeneratedComponent[] }[];
};

export type GenerationUsage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  seconds: number;
};

export type GenerationErrorCode =
  | 'bad_request'
  | 'not_configured'
  | 'bad_key'
  | 'billing'
  | 'rate_limited'
  | 'overloaded'
  | 'refused'
  | 'incomplete'
  | 'invalid_output'
  | 'upstream';

/** The route streams these, one JSON object per line. */
export type GenerationEvent =
  | { type: 'status'; stage: 'started' | 'thinking' | 'writing' }
  | { type: 'page'; pageId: string }
  | { type: 'done'; app: GeneratedApp; usage: GenerationUsage }
  | { type: 'error'; code: GenerationErrorCode; message: string };

/* ---------------------------------- Checks --------------------------------- */

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
/** Longest text accepted for a slot; components are sized for short copy. */
const MAX_SLOT_TEXT = 160;

type SlotValue = { slot?: unknown; value?: unknown };

function slotMap(raw: unknown, allowed: Set<string>, accept: (value: string) => string | null) {
  const out: Record<string, string> = {};
  if (!Array.isArray(raw)) return out;
  for (const item of raw as SlotValue[]) {
    if (!item || typeof item.slot !== 'string' || typeof item.value !== 'string') continue;
    if (!allowed.has(item.slot) || item.slot in out) continue;
    const value = accept(item.value);
    if (value !== null) out[item.slot] = value;
  }
  return out;
}

const acceptText = (value: string) => {
  const text = value.replace(/\s+/g, ' ').trim();
  return text ? text.slice(0, MAX_SLOT_TEXT) : null;
};
const acceptColor = (value: string) => (HEX_COLOR.test(value.trim()) ? value.trim().toUpperCase() : null);

/**
 * Checks Claude's reply against the catalogue and keeps only what the Studio can use:
 * known screens and components, each component once in the whole app (its edits are shared
 * wherever it appears), real slots, plain text and #RRGGBB colours. Returns null when
 * nothing usable is left.
 */
export function cleanGeneratedApp(raw: unknown, catalogue: GenerationCatalogue): GeneratedApp | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as { appKind?: unknown; summary?: unknown; pages?: unknown };
  const modules = new Map(catalogue.modules.map((entry) => [entry.id, entry]));
  const pages = new Map(catalogue.pages.map((page) => [page.id, page]));
  const used = new Set<string>();
  const seenPages = new Set<string>();
  const outPages: GeneratedApp['pages'] = [];

  for (const page of Array.isArray(data.pages) ? data.pages : []) {
    const pageId = (page as { pageId?: unknown })?.pageId;
    if (typeof pageId !== 'string' || !pages.has(pageId) || seenPages.has(pageId)) continue;
    seenPages.add(pageId);
    const components: GeneratedComponent[] = [];
    const rawComponents = (page as { components?: unknown }).components;
    for (const component of Array.isArray(rawComponents) ? rawComponents : []) {
      const item = component as { moduleId?: unknown; text?: unknown; colors?: unknown };
      const entry = typeof item?.moduleId === 'string' ? modules.get(item.moduleId) : undefined;
      if (!entry || used.has(entry.id)) continue;
      if (pages.get(pageId)!.singleSlot && components.length) break;
      used.add(entry.id);
      components.push({
        moduleId: entry.id,
        text: slotMap(item.text, new Set(entry.text.map((slot) => slot.slot)), acceptText),
        colors: slotMap(item.colors, new Set(entry.colors.map((slot) => slot.slot)), acceptColor),
      });
    }
    outPages.push({ pageId, components });
  }

  if (!used.size) return null;
  const kinds = catalogue.appKinds.map((kind) => kind.id);
  return {
    appKind: typeof data.appKind === 'string' && kinds.includes(data.appKind) ? data.appKind : kinds[0],
    summary: typeof data.summary === 'string' ? data.summary.replace(/\s+/g, ' ').trim().slice(0, 300) : '',
    pages: outPages,
  };
}
