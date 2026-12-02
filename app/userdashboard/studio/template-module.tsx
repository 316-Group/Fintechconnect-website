'use client';

/** Draws a registered template component inside the Studio, themed from the project's look. */

import React, { createContext, useContext, useMemo } from 'react';
import type { ViewCtx } from './phone-cards';
import { templateComponentFor } from './template-registry';
import { TemplateComponentView, type TemplateEnv } from '../templates/template-render';
import { useEdit } from './edit-context';
import { partStyleCss } from './template-part-style';
import { resolveTheme, type ResolvedTheme, type TemplateLook } from '../templates/template-theme';
import type { TemplateDoc } from '../templates/template-types';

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
