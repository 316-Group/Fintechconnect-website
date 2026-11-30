"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Check, Eye } from "lucide-react";
import { getPath } from "@/utils/helper";
import { APP_THEMES } from "./builder-data";
import { PRIMARY_BUTTON, StepBreadcrumb, StepFooter } from "./step-chrome";
import { loadTemplate, loadTemplateIndex } from "../templates/template-store";
import { TemplateCover, TemplatePreviewDialog } from "../templates/TemplatePreview";
import type { TemplateDoc, TemplateIndexEntry } from "../templates/template-types";

type ThemeTemplate = { entry: TemplateIndexEntry; doc: TemplateDoc };

/** The templates in public/templates, by app theme (empty until loaded, or if loading fails). */
function useThemeTemplates(): Record<string, ThemeTemplate> {
  const [byTheme, setByTheme] = useState<Record<string, ThemeTemplate>>({});
  useEffect(() => {
    let live = true;
    loadTemplateIndex()
      .then(async (index) => {
        const loaded = await Promise.all(index.templates.map(async (entry) => {
          try {
            return { entry, doc: await loadTemplate(entry) };
          } catch {
            return null;
          }
        }));
        const next: Record<string, ThemeTemplate> = {};
        // The first template listed for a theme is the one its card offers.
        for (const item of loaded) if (item && !next[item.entry.themeId]) next[item.entry.themeId] = item;
        if (live) setByTheme(next);
      })
      .catch(() => { /* without the list, themes are offered without templates */ });
    return () => { live = false; };
  }, []);
  return byTheme;
}

/** "Select Visual Theme & Brand Experience": pick one of the app themes (some come with a template). */
export default function ThemeSelection({
  initialThemeId,
  onBack,
  onOverview,
  onContinue,
}: {
  initialThemeId?: string;
  /** Gets the current pick, so it is kept when coming back. */
  onBack: (themeId: string) => void;
  onOverview: () => void;
  /** Gets the theme and, when the theme has one, its template. */
  onContinue: (themeId: string, template: TemplateDoc | null) => void;
}) {
  const [selectedId, setSelectedId] = useState(initialThemeId ?? APP_THEMES[0].id);
  const [previewThemeId, setPreviewThemeId] = useState<string | null>(null);
  const templates = useThemeTemplates();
  const preview = previewThemeId ? templates[previewThemeId] : undefined;
  const continueWith = (themeId: string) => onContinue(themeId, templates[themeId]?.doc ?? null);

  return (
    <div className="mx-auto w-full max-w-7xl animate-in fade-in duration-300">
      <StepBreadcrumb onOverview={onOverview} />
      <h1 className="text-2xl font-bold text-slate-900 md:text-[28px]">Select Visual Theme &amp; Brand Experience</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Choose a curated design theme for your platform. Themes with a Preview are built screen for screen from a
        finished design, in the colours, font and button style you pick next.
      </p>

      <div role="radiogroup" aria-label="App theme" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {APP_THEMES.map((theme) => {
          const selected = theme.id === selectedId;
          const template = templates[theme.id];
          return (
            <div key={theme.id} className="relative">
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setSelectedId(theme.id)}
                onDoubleClick={() => continueWith(theme.id)}
                className={`group relative block w-full overflow-hidden rounded-xl bg-white text-left transition-all ${
                  selected
                    ? "border-2 border-[#0040DF] shadow-[0_6px_18px_rgba(0,64,223,0.12)]"
                    : "border-2 border-transparent ring-1 ring-slate-200 hover:ring-slate-300"
                }`}
              >
                <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#E9E4FF] via-[#EEF0FF] to-[#DCE6FF]">
                  {template ? (
                    <TemplateCover doc={template.doc} pages={template.entry.cover} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getPath(theme.image)}
                      alt=""
                      className="absolute inset-x-[12%] top-3 h-[calc(100%-12px)] w-[76%] rounded-t-md object-cover object-top shadow-sm transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                  {selected && (
                    <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#0040DF] text-white shadow">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="border-t border-slate-100 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900">{theme.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {template
                      ? `${template.entry.name} template · ${template.entry.screens} screens`
                      : `${theme.components} components`}
                  </p>
                </div>
              </button>
              {template && (
                <button
                  type="button"
                  onClick={() => setPreviewThemeId(theme.id)}
                  aria-label={`Preview the ${template.entry.name} template for ${theme.name}`}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-slate-50 hover:text-slate-900"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden /> Preview
                </button>
              )}
            </div>
          );
        })}
      </div>

      <StepFooter
        backLabel="Back to Configuration"
        onBack={() => onBack(selectedId)}
        primary={
          <button type="button" onClick={() => continueWith(selectedId)} className={PRIMARY_BUTTON}>
            Proceed to Preferences <ArrowRight className="h-4 w-4" />
          </button>
        }
      />

      {preview && previewThemeId && (
        <TemplatePreviewDialog
          doc={preview.doc}
          pages={preview.entry.cover}
          themeName={APP_THEMES.find((theme) => theme.id === previewThemeId)?.name ?? ""}
          selected={selectedId === previewThemeId}
          onClose={() => setPreviewThemeId(null)}
          onUse={() => {
            setSelectedId(previewThemeId);
            setPreviewThemeId(null);
          }}
        />
      )}
    </div>
  );
}
