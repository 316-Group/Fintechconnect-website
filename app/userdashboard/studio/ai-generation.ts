/**
 * Browser side of "Generate Project with AI": describes the Studio's component library for
 * Claude, calls the generation route, and turns its answer into a normal Studio build that is
 * saved for the project, so every generated screen opens editable in the Studio.
 */

import { APP_KINDS, PAGES, SINGLE_SLOT, allModulesFor, pageModulesFor, type PageId } from './phone-cards';
import { EDITABLE_SCHEMA } from './editable-schema';
import { saveStudioBuild } from '../products/projectstorage';
import { getPath } from '@/utils/helper';
import {
  GENERATION_ENDPOINT, cleanGeneratedApp,
  type GeneratedApp, type GenerationCatalogue, type GenerationErrorCode, type GenerationEvent,
  type GenerationUsage, type ProjectBrief,
} from '@/lib/screen-generation-shared';

/* -------------------------------- Catalogue -------------------------------- */

let catalogueCache: GenerationCatalogue | null = null;

/** Every component the Studio can place, with its editable slots, and each screen's suggestions. */
export function buildGenerationCatalogue(): GenerationCatalogue {
  if (catalogueCache) return catalogueCache;
  const seen = new Set<string>();
  const modules: GenerationCatalogue['modules'] = [];
  for (const item of allModulesFor()) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const schema = EDITABLE_SCHEMA[item.id];
    modules.push({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      category: item.category,
      text: (schema?.text ?? []).map(({ slot, label, defaultValue }) => ({ slot, label, default: defaultValue })),
      colors: (schema?.colors ?? []).map(({ slot, label, defaultValue }) => ({ slot, label, default: defaultValue })),
    });
  }
  const known = (ids: string[]) => ids.filter((id) => seen.has(id));
  catalogueCache = {
    appKinds: APP_KINDS.map(({ id, label, blurb }) => ({ id, label, blurb })),
    pages: PAGES.map((page) => ({
      id: page.id,
      label: page.label,
      singleSlot: !!SINGLE_SLOT[page.id],
      suggested: {
        banking: known(pageModulesFor(page.id, 'banking')),
        crypto: known(pageModulesFor(page.id, 'crypto')),
      },
    })),
    modules,
  };
  return catalogueCache;
}

/* --------------------------------- Request --------------------------------- */

export type GenerationProgress =
  | { stage: 'started' | 'thinking' | 'writing' }
  | { stage: 'page'; pageId: string; pageLabel: string; index: number; total: number };

export type GenerationFailureCode = GenerationErrorCode | 'no_server' | 'offline' | 'cancelled';

export class GenerationRequestError extends Error {
  constructor(public code: GenerationFailureCode, message: string = code) {
    super(message);
  }
}

/**
 * Asks the server to generate the app, reporting progress as it streams in. Resolves with the
 * generated app (re-checked against the catalogue here too); rejects with a GenerationRequestError.
 */
export async function requestGeneration(
  brief: ProjectBrief,
  onProgress: (progress: GenerationProgress) => void,
  signal?: AbortSignal,
): Promise<{ app: GeneratedApp; usage: GenerationUsage }> {
  const catalogue = buildGenerationCatalogue();
  let response: Response;
  try {
    response = await fetch(getPath(GENERATION_ENDPOINT), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief, catalogue }),
      signal,
    });
  } catch (caught) {
    if ((caught as Error).name === 'AbortError') throw new GenerationRequestError('cancelled');
    throw new GenerationRequestError('offline');
  }
  // The static site has no API routes, so these come back as 404/405 pages, not JSON.
  if (response.status === 404 || response.status === 405) throw new GenerationRequestError('no_server');
  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as { code?: GenerationErrorCode; message?: string } | null;
    throw new GenerationRequestError(data?.code ?? 'upstream', data?.message);
  }

  const total = catalogue.pages.length;
  const labels = new Map(catalogue.pages.map((page) => [page.id, page.label]));
  const pagesSeen = new Set<string>();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffered = '';
  const outcome: { result: { app: GeneratedApp; usage: GenerationUsage } | null } = { result: null };

  const handle = (line: string) => {
    if (!line.trim()) return;
    let event: GenerationEvent;
    try {
      event = JSON.parse(line) as GenerationEvent;
    } catch {
      return;
    }
    if (event.type === 'status') onProgress({ stage: event.stage });
    else if (event.type === 'page' && labels.has(event.pageId) && !pagesSeen.has(event.pageId)) {
      pagesSeen.add(event.pageId);
      onProgress({ stage: 'page', pageId: event.pageId, pageLabel: labels.get(event.pageId)!, index: pagesSeen.size, total });
    } else if (event.type === 'error') throw new GenerationRequestError(event.code, event.message);
    else if (event.type === 'done') {
      const app = cleanGeneratedApp(event.app, catalogue);
      if (!app) throw new GenerationRequestError('invalid_output');
      outcome.result = { app, usage: event.usage };
    }
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffered += decoder.decode(value, { stream: true });
      const lines = buffered.split('\n');
      buffered = lines.pop() ?? '';
      lines.forEach(handle);
    }
    handle(buffered + decoder.decode());
  } catch (caught) {
    if (caught instanceof GenerationRequestError) throw caught;
    if ((caught as Error).name === 'AbortError') throw new GenerationRequestError('cancelled');
    throw new GenerationRequestError('offline');
  }
  if (!outcome.result) throw new GenerationRequestError('upstream', 'The generation stopped before it finished.');
  return outcome.result;
}

/** What to tell the user when generation fails. */
export function generationFailureMessage(code: GenerationFailureCode): string {
  const dev = process.env.NODE_ENV === 'development';
  switch (code) {
    case 'not_configured':
      return 'AI generation isn\'t connected yet. Add STUDIO_ANTHROPIC_API_KEY to client/.env, then restart npm run dev.';
    case 'bad_key':
      return 'Claude refused the API key. Check STUDIO_ANTHROPIC_API_KEY in client/.env, then restart npm run dev.';
    case 'billing':
      return 'The Claude account behind STUDIO_ANTHROPIC_API_KEY has run out of credit. Add credit in the Claude Console and try again.';
    case 'rate_limited':
      return 'Too many generations in a short time. Wait a few minutes and try again.';
    case 'overloaded':
      return 'Claude is busy right now. Try again in a minute.';
    case 'refused':
      return 'Claude declined to generate this project. Try rewording your vision.';
    case 'incomplete':
    case 'invalid_output':
      return 'The generated screens came back incomplete. Try again.';
    case 'no_server':
      return dev
        ? 'The dev server didn\'t load the generation route. Stop npm run dev and start it again.'
        : 'AI generation runs on the app server, which isn\'t part of this static site.';
    case 'offline':
      return 'Couldn\'t reach the app server. Check your connection and try again.';
    default:
      return 'Something went wrong generating your screens. Try again.';
  }
}

/* ---------------------------------- Save ---------------------------------- */

/** Marks a build as just generated, so the Studio can say so once when it opens. */
export const GENERATED_NOTICE_PREFIX = 'fintechconnect:studio:generated:';

/**
 * Saves the generated app as the project's Studio build: each screen's components in order,
 * with the new text and colours as ordinary edits the user can change or reset.
 */
export function saveGeneratedBuild(projectId: string, app: GeneratedApp) {
  const pageModules = Object.fromEntries(PAGES.map((page) => [page.id, [] as string[]])) as Record<PageId, string[]>;
  const overrides: Record<string, { text: Record<string, string>; colors: Record<string, string> }> = {};
  let components = 0;
  for (const page of app.pages) {
    pageModules[page.pageId as PageId] = page.components.map((component) => component.moduleId);
    for (const component of page.components) {
      components += 1;
      if (Object.keys(component.text).length || Object.keys(component.colors).length) {
        overrides[component.moduleId] = { text: component.text, colors: component.colors };
      }
    }
  }
  const design = {
    appKind: app.appKind,
    pageModules,
    boxes: {},
    workspaceShapes: [],
    logic: {},
    overrides,
    textStyles: {},
    elementBoxes: {},
    placedAssets: {},
    hiddenElements: {},
  };
  saveStudioBuild(projectId, { design, comments: [] });
  const screens = app.pages.filter((page) => page.components.length).length;
  try {
    window.sessionStorage.setItem(GENERATED_NOTICE_PREFIX + projectId, JSON.stringify({ screens, components }));
  } catch { /* storage blocked: the Studio just won't announce it */ }
}

/** The "just generated" note for this project, read once (it is removed). */
export function takeGeneratedNotice(projectId: string): string | null {
  try {
    const key = GENERATED_NOTICE_PREFIX + projectId;
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    window.sessionStorage.removeItem(key);
    const { screens, components, message } = JSON.parse(raw) as { screens?: number; components?: number; message?: string };
    // Template builds store their own wording.
    if (typeof message === 'string') return message;
    return `Generated ${screens} screens with ${components} components from your brief. Everything is editable.`;
  } catch {
    return null;
  }
}
