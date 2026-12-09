'use client';

/** Draws a registered template component inside the Studio, themed from the project's look. */

import React, { createContext, useContext, useMemo } from 'react';
import { BOTTOM_DOCK_ID, BottomDockStyleContext, type ViewCtx } from './phone-cards';
import { templateComponentFor } from './template-registry';
import { TemplateComponentView, TemplateNavBar, type TemplateEnv } from '../templates/template-render';
import { EditableText, ModuleScope, useEdit, useModuleColor } from './edit-context';
import type { ColorSlot, TextSlot } from './editable-schema';
import { partStyleCss } from './template-part-style';
import { resolveTheme, type ResolvedTheme, type TemplateLook } from '../templates/template-theme';
import type { TemplateDoc, TemplateNav } from '../templates/template-types';

/**
 * The parts of the look the Studio's view context doesn't carry: the primary colour and
 * light/dark come from the context; the accent, font, text size and button shape from here.
 */
export type StudioTemplateLook = Pick<TemplateLook, 'accent' | 'font' | 'textSize' | 'shape'> & {
  /** The template the build was made from. */
  doc: TemplateDoc;
  vars: Record<string, string>;
};

export const StudioTemplateLookContext = createContext<StudioTemplateLook | null>(null);

/** The theme for a template in the Studio: the user's look over the template's defaults. */
export function useStudioTemplateTheme(doc: TemplateDoc | null | undefined, primary: string, dark: boolean): ResolvedTheme | null {
  const look = useContext(StudioTemplateLookContext);
  return useMemo(() => {
    if (!doc) return null;
    return resolveTheme(doc, {
      primary,
      accent: look?.accent ?? doc.look.accent,
      font: look?.font ?? doc.look.font,
      textSize: look?.textSize ?? doc.look.textSize,
      shape: look?.shape ?? doc.look.shape,
      dark,
    }, look?.vars);
  }, [doc, primary, dark, look]);
}

export function TemplateModuleView({ id, ctx }: { id: string; ctx: ViewCtx }) {
  const registered = templateComponentFor(id);
  const theme = useStudioTemplateTheme(registered?.doc, ctx.accent, ctx.isDark);
  const edit = useEdit();
  // Layers styled in the Design tab (saved with their part edits).
  const partEdits = edit?.elementBoxes[id];
  if (!registered || !theme) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-[11px] text-slate-400">
        This template component isn&apos;t available.
      </div>
    );
  }
  const env: TemplateEnv = {
    theme,
    // While designing, a click picks the layer under it; taps and toggles work in Prototype.
    interactive: ctx.interactive && edit?.mode !== 'edit',
    goTo: ctx.actions.goTo ? (pageId) => ctx.actions.goTo?.(pageId) : undefined,
    freeze: { on: ctx.isCardFrozen, toggle: ctx.actions.toggleFreeze },
    layerCss: partEdits ? (layer, kind) => partStyleCss(partEdits[layer]?.style, kind) : undefined,
  };
  return <TemplateComponentView component={registered.component} env={env} />;
}

/* ───────────────────────────── the template's tab bar ───────────────────────────── */

/** The text slot of a template tab's label (the same slots as the plain dock's, e.g. homeLabel). */
export const templateNavLabelSlot = (tab: string) => `${tab}Label`;

/**
 * The Design tab's text and colour fields for a template's tab bar, which is edited as the
 * Bottom navigation (BOTTOM_DOCK_ID), like the plain dock.
 */
export function templateNavSchema(nav: TemplateNav, theme: ResolvedTheme): { text: TextSlot[]; colors: ColorSlot[] } {
  const seen = new Set<string>();
  const text: TextSlot[] = [];
  for (const item of nav.items) {
    if (item.center || !item.label || seen.has(item.tab)) continue;
    seen.add(item.tab);
    text.push({ slot: templateNavLabelSlot(item.tab), label: `${item.label} tab`, defaultValue: item.label });
  }
  return {
    text,
    colors: [
      { slot: 'bg', label: 'Bar background', defaultValue: theme.colors.surface },
      { slot: 'activeColor', label: 'Current tab', defaultValue: theme.colors.primaryText },
      { slot: 'inactiveColor', label: 'Other tabs', defaultValue: theme.colors.muted },
    ],
  };
}

/**
 * A template's tab bar in the Studio. With `onTab` (the Prototype board and the Preview) its
 * tabs switch screens; with `editing` (the Design tab) a click selects it as the Bottom
 * navigation and its labels can be renamed. Its colour and box edits show either way.
 */
export function StudioTemplateNavBar({ editing, ...props }: {
  nav: TemplateNav;
  pageId: string;
  theme: ResolvedTheme;
  onTab?: (tab: string) => void;
  editing?: { selected: boolean; onSelect: () => void };
}) {
  return (
    <ModuleScope moduleId={BOTTOM_DOCK_ID} passive={!editing}>
      <EditedTemplateNavBar {...props} editing={editing} />
    </ModuleScope>
  );
}

function EditedTemplateNavBar({ nav, pageId, theme, onTab, editing }: {
  nav: TemplateNav;
  pageId: string;
  theme: ResolvedTheme;
  onTab?: (tab: string) => void;
  editing?: { selected: boolean; onSelect: () => void };
}) {
  const boxStyle = useContext(BottomDockStyleContext);
  const background = useModuleColor('bg', theme.colors.surface);
  const active = useModuleColor('activeColor', theme.colors.primaryText);
  const inactive = useModuleColor('inactiveColor', theme.colors.muted);
  return (
    <TemplateNavBar
      nav={nav}
      pageId={pageId}
      theme={theme}
      onTab={onTab}
      editing={editing}
      look={{ background, active, inactive, style: boxStyle }}
      renderLabel={(item, label) => <EditableText slot={templateNavLabelSlot(item.tab)} fallback={label} />}
    />
  );
}
