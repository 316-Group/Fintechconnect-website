/**
 * The template loaded with the current build. Its components are registered as Studio
 * components (ids `tpl-<template>-<key>`), so the library, layers, Design tab, Code tab and
 * Logic tab treat them like library components.
 */

import type { ModuleAsset, ModuleId } from './phone-cards';
import { EDITABLE_SCHEMA, type ColorSlot, type TextSlot } from './editable-schema';
import type { TemplateComponent, TemplateDoc, TemplateNode } from '../templates/template-types';

const PREFIX = 'tpl-';

export type RegisteredComponent = { doc: TemplateDoc; key: string; component: TemplateComponent };

const components = new Map<string, RegisteredComponent>();
let assets: ModuleAsset[] = [];
let current: { id: string; version: number } | null = null;

export const templateModuleId = (templateId: string, key: string) => `${PREFIX}${templateId}-${key}` as ModuleId;
export const isTemplateModuleId = (id: string) => id.startsWith(PREFIX);
export const templateComponentFor = (id: string) => components.get(id);
export const templateAssets = (): ModuleAsset[] => assets;

/** "balanceCard" → "BalanceCard", for code names. */
const pascal = (text: string) => text.replace(/[^A-Za-z0-9]+(.)?/g, (_, next: string | undefined) => (next ?? '').toUpperCase())
  .replace(/^./, (first) => first.toUpperCase());

/** The editable text and colour slots of a component, for the Design tab and layers list. */
function slotsOf(root: TemplateNode): { text: TextSlot[]; colors: ColorSlot[] } {
  const text: TextSlot[] = [];
  const colors: ColorSlot[] = [];
  const walk = (node: TemplateNode | undefined) => {
    if (!node) return;
    if (node.type === 'text') {
      text.push({ slot: node.slot, label: node.label ?? node.text.slice(0, 32), defaultValue: node.text });
    } else if (node.type === 'frame') {
      if (node.colorSlot) {
        const bg = node.style?.bg;
        const fallback = typeof bg === 'string' && bg.startsWith('#') ? bg.slice(0, 7) : '#FFFFFF';
        colors.push({ slot: node.colorSlot, label: node.colorLabel ?? node.colorSlot, defaultValue: fallback });
      }
      node.children?.forEach(walk);
    }
  };
  walk(root);
  return { text, colors };
}

/** Makes a template's components available to the Studio (replacing any other template's). */
export function registerTemplate(doc: TemplateDoc) {
  if (current?.id === doc.id && current.version === doc.version) return;
  for (const id of components.keys()) delete EDITABLE_SCHEMA[id as ModuleId];
  components.clear();
  assets = [];
  current = { id: doc.id, version: doc.version };

  for (const [key, component] of Object.entries(doc.components)) {
    const id = templateModuleId(doc.id, key);
    components.set(id, { doc, key, component });
    EDITABLE_SCHEMA[id] = slotsOf(component.root);
    const name = `${pascal(doc.name)}${pascal(key)}`;
    assets.push({
      id,
      title: component.title,
      subtitle: component.subtitle,
      category: component.category,
      badge: doc.name,
      badgeColor: 'bg-slate-100 text-slate-700 border border-slate-200',
      code: {
        swiftui: `${name}()`,
        typescript: `<${name} />`,
        reactnative: `<${name} />`,
        kotlin: `${name}()`,
      },
    });
  }
}
