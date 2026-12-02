"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Eye, MonitorSmartphone, Shapes } from "lucide-react";
import { getPath } from "@/utils/helper";
import { APP_THEMES, STUDIO_SCREENS } from "./builder-data";
import { PRIMARY_BUTTON, StepBreadcrumb, StepFooter } from "./step-chrome";
import { loadTemplate, loadTemplateIndex } from "../templates/template-store";
import { TemplateCover, TemplatePreviewDialog } from "../templates/TemplatePreview";
import type { TemplateDoc, TemplateIndexEntry } from "../templates/template-types";

type ThemeTemplate = { entry: TemplateIndexEntry; doc: TemplateDoc };

/** Soft backgrounds behind the card covers, taken in turn. */
const COVER_TINTS = ["#E9E6FD", "#C9F2E2", "#DDEAFE", "#FDE9DA"];

type ThemeTemplates = Record<string, ThemeTemplate>;

/** The loaded templates by app theme, once known (kept for the rest of the page's life). */
let themeTemplates: ThemeTemplates | null = null;
let themeTemplatesRequest: Promise<ThemeTemplates> | null = null;

/** Fetches the icons the templates draw, so the covers show complete instead of filling in. */
function warmIcons(doc: TemplateDoc) {
  const names = new Set<string>();
  for (const match of JSON.stringify(doc).matchAll(/"(?:icon|src)":"(?:iconify:)?([a-z0-9-]+:[a-z0-9-]+)"/g)) names.add(match[1]);
  for (const name of [...names].slice(0, 200)) {
    const [prefix, icon] = name.split(':');
    // Same URL and mode (CORS) as the icon masks, so the browser reuses the response.
    fetch(`https://api.iconify.design/${prefix}/${icon}.svg`).catch(() => { /* the icon loads when drawn */ });
  }
}

/**
 * Loads the templates in public/templates, by app theme. The builder calls this as soon as it
 * opens, so the Theme step usually has them by the time it is reached. Never rejects: without
 * the list, themes are offered without templates.
 */
export function preloadThemeTemplates(): Promise<ThemeTemplates> {
  themeTemplatesRequest ??= loadTemplateIndex()
    .then(async (index) => {
      const loaded = await Promise.all(index.templates.map(async (entry) => {
        try {
          return { entry, doc: await loadTemplate(entry) };
        } catch {
          return null;
        }
      }));
      const next: ThemeTemplates = {};
      // The first template listed for a theme is the one its card offers.
      for (const item of loaded) if (item && !next[item.entry.themeId]) next[item.entry.themeId] = item;
      for (const item of Object.values(next)) warmIcons(item.doc);
      return next;
    })
    .catch(() => ({}))
    .then((next) => {
      themeTemplates = next;
      // An empty result may be a network blip: let the next visit try again.
      if (Object.keys(next).length === 0) themeTemplatesRequest = null;
      return next;
    });
  return themeTemplatesRequest;
}

/** The templates by app theme, or null while they are still loading. */
function useThemeTemplates(): ThemeTemplates | null {
  // Already loaded (the usual case): shown on the first render, with no placeholder.
  const [byTheme, setByTheme] = useState<ThemeTemplates | null>(themeTemplates);
  useEffect(() => {
    let live = true;
    preloadThemeTemplates().then((next) => { if (live) setByTheme(next); });
    return () => { live = false; };
  }, []);
  return byTheme;
}

/** Stands in for a card's cover until it is known whether the theme has a template. */
function CoverPlaceholder() {
  return (
    <div aria-hidden className="flex h-full items-center justify-center gap-3">
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-[172px] w-[86px] animate-pulse rounded-[18px] bg-white/60" />
      ))}
    </div>
  );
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
  const loading = templates === null;
  const preview = previewThemeId ? templates?.[previewThemeId] : undefined;
  const continueWith = (themeId: string) => onContinue(themeId, templates?.[themeId]?.doc ?? null);

  return (
    <div className="mx-auto w-full max-w-7xl animate-in fade-in duration-300">
      <StepBreadcrumb onOverview={onOverview} />
      <h1 className="text-2xl font-bold text-slate-900 md:text-[28px]">Select Visual Theme &amp; Brand Experience</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Choose a curated design theme for your platform. Themes with a Preview are built screen for screen from a
        finished design, in the colours, font and button style you pick next.
      </p>

      <div role="radiogroup" aria-label="App theme" className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {APP_THEMES.map((theme, index) => {
          const selected = theme.id === selectedId;
          const template = templates?.[theme.id];
          return (
            <div key={theme.id} className="relative">
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setSelectedId(theme.id)}
                onDoubleClick={() => continueWith(theme.id)}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white text-left transition-all ${
                  selected
                    ? "border-2 border-[#0040DF] shadow-[0_8px_24px_rgba(0,64,223,0.12)]"
                    : "border-2 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div
                  className="relative h-56 shrink-0 overflow-hidden"
                  style={{ backgroundColor: COVER_TINTS[index % COVER_TINTS.length] }}
                >
                  {loading ? (
                    <CoverPlaceholder />
                  ) : template ? (
                    <TemplateCover doc={template.doc} pages={template.entry.cover} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getPath(theme.image)}
                      alt=""
                      className="absolute inset-x-[8%] top-1/2 aspect-[16/10] w-[84%] -translate-y-1/2 rounded-lg object-cover object-top shadow-[0_10px_24px_rgba(20,20,60,0.18)] transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                  <div className="flex min-h-7 items-center justify-between gap-3">
                    <p className="truncate text-lg font-semibold text-slate-900">{theme.name}</p>
                    {/* Room for the Preview button, which sits over the card (it can't be inside this one). */}
                    {template && <span aria-hidden className="w-20 shrink-0" />}
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{theme.description}</p>
                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-around gap-3 rounded-xl bg-slate-50 px-3 py-3 text-[13px] font-medium text-slate-700">
                      <span className="inline-flex items-center gap-2">
                        <MonitorSmartphone className="h-4 w-4 text-[#0040DF]" aria-hidden />
                        {loading ? "–" : template?.entry.screens ?? STUDIO_SCREENS} Screens
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Shapes className="h-4 w-4 text-violet-600" aria-hidden />
                        {theme.components} Components
                      </span>
                    </div>
                  </div>
                </div>
              </button>
              {template && (
                <button
                  type="button"
                  onClick={() => setPreviewThemeId(theme.id)}
                  aria-label={`Preview the ${template.entry.name} template for ${theme.name}`}
                  // Lines up with the name: card border (2px) + cover (h-56) + padding (pt-4).
                  className="absolute right-4 top-[242px] inline-flex h-7 items-center gap-1.5 rounded-lg px-1.5 text-[15px] font-medium text-[#0040DF] transition-colors hover:bg-[#0040DF]/5"
                >
                  <Eye className="h-[18px] w-[18px]" aria-hidden /> Preview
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
