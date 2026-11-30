/** Loads the template list and template files from public/templates (cached per page load). */

import { getPath } from '@/utils/helper';
import {
  TEMPLATE_INDEX_PATH, readTemplateDoc, readTemplateIndex,
  type TemplateDoc, type TemplateIndex, type TemplateIndexEntry,
} from './template-types';

let indexRequest: Promise<TemplateIndex> | null = null;
const docRequests = new Map<string, Promise<TemplateDoc>>();

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(getPath(path), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

/** The templates listed in public/templates/index.json. */
export function loadTemplateIndex(): Promise<TemplateIndex> {
  indexRequest ??= fetchJson(TEMPLATE_INDEX_PATH).then((raw) => {
    const index = readTemplateIndex(raw);
    if (!index) throw new Error('The template list is not valid.');
    return index;
  });
  // A failed request is not cached, so it can be retried.
  indexRequest.catch(() => { indexRequest = null; });
  return indexRequest;
}

/** One template's file, checked against its index entry. */
export function loadTemplate(entry: TemplateIndexEntry): Promise<TemplateDoc> {
  const key = `${entry.id}@${entry.version}`;
  let request = docRequests.get(key);
  if (!request) {
    request = fetchJson(`/templates/${entry.file}`).then((raw) => {
      const doc = readTemplateDoc(raw);
      if (!doc || doc.id !== entry.id) throw new Error(`Template ${entry.id} is not valid.`);
      return doc;
    });
    docRequests.set(key, request);
    request.catch(() => docRequests.delete(key));
  }
  return request;
}

/** Finds a template by id and loads it. */
export async function loadTemplateById(templateId: string): Promise<TemplateDoc> {
  const index = await loadTemplateIndex();
  const entry = index.templates.find((item) => item.id === templateId);
  if (!entry) throw new Error(`Template ${templateId} is not listed.`);
  return loadTemplate(entry);
}
