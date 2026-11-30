/**
 * Saves a template as a project's Studio build: every template page gets the template's
 * components in order, and the template itself is stored with the build so the Studio can
 * draw them (and keeps drawing them the same way if the template file changes later).
 * Loaded on demand by the Product Builder, since it brings in the Studio's component data.
 */

import { saveStudioBuild } from '../products/projectstorage';
import { PAGES } from '../studio/phone-cards';
import { templateModuleId } from '../studio/template-registry';
import { GENERATED_NOTICE_PREFIX } from '../studio/ai-generation';
import type { TemplateDoc } from './template-types';

export function saveTemplateBuild(projectId: string, doc: TemplateDoc) {
  const known = new Set<string>(PAGES.map((page) => page.id));
  const pageModules: Record<string, string[]> = {};
  let components = 0;
  for (const page of doc.pages) {
    if (!known.has(page.pageId)) continue;
    pageModules[page.pageId] = page.components.map((key) => templateModuleId(doc.id, key));
    components += page.components.length;
  }
  saveStudioBuild(projectId, {
    design: { appKind: doc.appKind, pageModules },
    comments: [],
    template: doc,
  });
  const screens = Object.keys(pageModules).length;
  try {
    window.sessionStorage.setItem(GENERATED_NOTICE_PREFIX + projectId, JSON.stringify({
      message: `Built ${screens} screens with ${components} components from the ${doc.name} template. Everything is editable.`,
    }));
  } catch { /* the notice is optional */ }
}
