"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ArchetypeSelectionForm, { archetypes } from "../products/archetypeselectionform";
import ProjectDetailsForm from "../products/projectdetailsform";
import PlatformConfigurationForm, { type PlatformConfigurationData } from "../products/platformconfigurationform";
import StudioLoadingScreen, { LOADING_PREVIEW_SCALE, type LoadingScreenCard } from "../products/StudioLoadingScreen";
import type { GenerationProgress } from "../studio/ai-generation";
import type { ProjectBrief } from "@/lib/screen-generation-shared";
import { baseCurrencyOf, rememberActiveProject, studioUrlFor } from "../products/projectstorage";
import { ScaledTemplateScreen } from "../templates/TemplatePreview";
import { resolveTheme, type TemplateLook } from "../templates/template-theme";
import {
  generateProjectId,
  loadProjects,
  saveProjects,
  type AppLook,
  type Project,
  type ProjectDetailsData,
} from "../products/projectrecords";
import BuilderLanding from "./landing";
import ThemeSelection, { preloadThemeTemplates } from "./themeselection";
import AppLookStep from "./applook";
import VisionStep, { type VisionData } from "./vision";
import { APP_THEMES, DEFAULT_LOOK, PALETTES } from "./builder-data";
import type { TemplateDoc } from "../templates/template-types";

/**
 * The Product Builder guide:
 * landing → archetype → project details → configuration (the My Products forms)
 * → app theme → app look → vision → loading screen → Studio.
 * The project is saved to Projects & Deployments when "Generate Project with AI" is pressed.
 * Claude then designs every Studio screen from the answers (see studio/ai-generation.ts), and
 * the Studio opens with those screens saved as the project's build. Themes with an app template
 * (public/templates) are built from the template instead, in the look picked on the look step.
 */
type Step = "landing" | "archetype" | "details" | "configuration" | "theme" | "look" | "vision" | "loading";

type Draft = {
  archetypeId?: string;
  details?: ProjectDetailsData;
  preferences?: PlatformConfigurationData;
  themeId?: string;
  /** The app template of the picked theme, if it has one. */
  templateId?: string;
  templateName?: string;
  look?: AppLook;
  /** The look the look step started from (the template's, or the default), to tell if it was changed. */
  lookDefault?: AppLook;
  vision?: VisionData;
};

/** The look a template was designed with, as the look step's starting point. */
function lookForTemplate(doc: TemplateDoc): AppLook {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const palette = PALETTES.find((item) => same(item.primary, doc.look.primary) && same(item.accent, doc.look.accent));
  return {
    paletteId: palette?.id ?? null,
    primary: doc.look.primary,
    accent: doc.look.accent,
    appearance: doc.look.appearance,
    font: doc.look.font,
    textSize: doc.look.textSize,
    shape: doc.look.shape,
    brandFeel: "modern",
  };
}

const REGION_NAMES: Record<string, string> = {
  us: "the United States",
  eu: "the European Union",
  uk: "the United Kingdom",
  wa: "West Africa",
};

/** Sentences describing the earlier choices, which "Enhance Prompt" adds to the vision text. */
function describeDraft(draft: Draft): string[] {
  const facts: string[] = [];
  const { details, preferences, look } = draft;
  if (details?.projectName) facts.push(`The product is called ${details.projectName}.`);
  if (details?.targetCustomer) {
    const audience = { individuals: "individual consumers", businesses: "businesses", hybrid: "both consumers and businesses" }[details.targetCustomer];
    facts.push(`It serves ${audience}.`);
  }
  if (preferences?.selectedRegion) facts.push(`It launches in ${REGION_NAMES[preferences.selectedRegion] ?? preferences.selectedRegion}.`);
  const currencies = preferences?.currencies.filter((currency) => currency.enabled).map((currency) => currency.code) ?? [];
  if (currencies.length) facts.push(`Accounts support ${currencies.join(", ")}.`);
  const capabilities = preferences?.capabilities.filter((capability) => capability.selected).map((capability) => capability.title) ?? [];
  if (capabilities.length) facts.push(`Core capabilities: ${capabilities.join(", ")}.`);
  const theme = APP_THEMES.find((item) => item.id === draft.themeId);
  if (theme && look) {
    const palette = PALETTES.find((item) => item.id === look.paletteId);
    const appearance = { light: "light mode", dark: "dark mode", dual: "light and dark modes" }[look.appearance];
    facts.push(
      `The app follows the ${theme.name} theme in ${palette ? `the ${palette.name} palette` : `brand colour ${look.primary}`}, ${appearance}, ${look.font} type and ${look.shape} buttons.`,
    );
  }
  return facts;
}

const JURISDICTION_NAMES: Record<string, string> = {
  us: "United States",
  uk: "United Kingdom",
  eu: "European Union",
};

const AUDIENCES: Record<string, string> = {
  individuals: "individual consumers (B2C)",
  businesses: "businesses (B2B)",
  hybrid: "both consumers and businesses",
};

/** The guide's answers as the brief Claude designs the screens from. */
function briefFor(draft: Required<Pick<Draft, "details" | "preferences" | "themeId" | "look">>, vision: VisionData): ProjectBrief {
  const { details, preferences, look } = draft;
  const enabled = preferences.currencies.filter((currency) => currency.enabled);
  const currencies = enabled.length
    ? enabled.map((currency) => ({ code: currency.code, symbol: currency.symbol, name: currency.name, base: currency.isBase }))
    : (details.supportedCurrencies ?? []).map((code, index) => ({ code, symbol: "", name: code, base: index === 0 }));
  return {
    projectName: details.projectName?.trim() || "Untitled app",
    description: details.description ?? "",
    archetype: archetypes.find((item) => item.id === details.archetypeId)?.title ?? details.archetypeId ?? "",
    targetCustomer: AUDIENCES[details.targetCustomer] ?? details.targetCustomer ?? "",
    region: REGION_NAMES[preferences.selectedRegion] ?? preferences.selectedRegion ?? "",
    jurisdiction: JURISDICTION_NAMES[details.jurisdiction] ?? details.jurisdiction ?? "",
    currencies,
    capabilities: preferences.capabilities
      .filter((capability) => capability.selected)
      .map((capability) => ({ title: capability.title, description: capability.desc })),
    channel: preferences.selectedChannel,
    theme: APP_THEMES.find((theme) => theme.id === draft.themeId)?.name ?? draft.themeId,
    look: {
      primary: look.primary,
      accent: look.accent,
      palette: PALETTES.find((palette) => palette.id === look.paletteId)?.name ?? null,
      appearance: look.appearance,
      font: look.font,
      textSize: look.textSize,
      buttonShape: look.shape,
      brandFeel: look.brandFeel,
    },
    vision: vision.text,
  };
}

/** One screen on the loading screen. */
type ScreenProgress = Omit<LoadingScreenCard, "preview">;

/** The loading screen while the app is generated (by Claude) or built from its template. */
type Generation =
  | { phase: "running"; progress: number; status: string; screens?: ScreenProgress[]; template?: TemplateDoc }
  | { phase: "failed"; message: string };

/** Where the bar may climb to while each stage runs (it eases towards it, so it never stalls). */
const STAGE_TARGETS = { started: 14, thinking: 46, writing: 52 } as const;
const STAGE_LABELS = {
  started: "Reading your brief…",
  thinking: "Planning your screens and components…",
  writing: "Designing your screens…",
} as const;
const EASE_MS = 22_000;
/**
 * How quickly the screen Claude is writing fills up on its card. The stream only says when a
 * screen starts, so the card eases towards 95% until the next one starts.
 */
const AI_SCREEN_EASE_MS = 7000;
/** How long the finished screens stay on the loading screen before the Studio opens. */
const AI_OUTRO_MS = 900;

/**
 * Has Claude design the project's screens and saves them as its Studio build, reporting
 * progress and failures through `onState`, then calls `onDone`. Abort the returned controller
 * to stop it; nothing is reported after that.
 */
function startGeneration(
  projectId: string,
  brief: ProjectBrief,
  onState: (generation: Generation) => void,
  onDone: () => void,
): AbortController {
  const abort = new AbortController();
  const live = () => !abort.signal.aborted;

  // The Studio's screens (known once the generation code loads), in the order Claude writes
  // them, then the ones it hasn't reached. When it finishes, only the ones it wrote are left.
  let pages: { id: string; label: string }[] = [];
  const written: string[] = [];
  let writingSince = 0;
  let finished = false;
  const screens = (): ScreenProgress[] => {
    const labels = new Map(pages.map((page) => [page.id, page.label]));
    const waiting = pages.map((page) => page.id).filter((id) => !written.includes(id));
    const order = finished && written.length ? written : [...written, ...waiting];
    return order.map((id, index) => {
      const state = finished || index < written.length - 1 ? "done" : index === written.length - 1 ? "active" : "queued";
      const percent = state === "done"
        ? 100
        : state === "active" ? Math.min(95, Math.floor(100 * (1 - Math.exp(-(Date.now() - writingSince) / AI_SCREEN_EASE_MS)))) : 0;
      return { id, label: labels.get(id) ?? id, code: `ai.${id}.v1`, state, percent };
    });
  };

  // The bar eases from where it is towards the current stage's target.
  let shown = 0;
  let from = 0;
  let to: number = STAGE_TARGETS.started;
  let since = Date.now();
  let status: string = STAGE_LABELS.started;
  const show = () => {
    shown = Math.max(shown, from + (to - from) * (1 - Math.exp(-(Date.now() - since) / EASE_MS)));
    if (live()) onState({ phase: "running", progress: shown, status, screens: screens() });
  };
  const enter = (target: number, label: string) => {
    from = shown;
    to = Math.max(target, shown);
    since = Date.now();
    status = label;
    show();
  };
  const fail = (message: string) => {
    if (live()) onState({ phase: "failed", message });
  };
  const onProgress = (progress: GenerationProgress) => {
    if (progress.stage !== "page") {
      enter(STAGE_TARGETS[progress.stage], STAGE_LABELS[progress.stage]);
      return;
    }
    written.push(progress.pageId);
    writingSince = Date.now();
    const span = 95 - STAGE_TARGETS.writing;
    shown = Math.max(shown, STAGE_TARGETS.writing + (span * (progress.index - 1)) / progress.total);
    enter(
      STAGE_TARGETS.writing + (span * progress.index) / progress.total,
      `Designing ${progress.pageLabel} · ${progress.index} of ${progress.total}`,
    );
  };

  show();
  const timer = window.setInterval(show, 250);
  void (async () => {
    // Loaded only now: it brings in the Studio's component library.
    let generation: typeof import("../studio/ai-generation") | null = null;
    try {
      generation = await import("../studio/ai-generation");
      pages = generation.buildGenerationCatalogue().pages.map(({ id, label }) => ({ id, label }));
      show();
      const { app } = await generation.requestGeneration(brief, onProgress, abort.signal);
      if (!live()) return;
      try {
        generation.saveGeneratedBuild(projectId, app);
      } catch {
        fail("Your screens were generated, but this browser couldn't save them. Free up some storage and try again.");
        return;
      }
      window.clearInterval(timer);
      finished = true;
      onState({ phase: "running", progress: 100, status: "Opening the Studio…", screens: screens() });
      window.setTimeout(() => { if (live()) onDone(); }, AI_OUTRO_MS);
    } catch (caught) {
      if (generation && caught instanceof generation.GenerationRequestError) {
        if (caught.code !== "cancelled") fail(generation.generationFailureMessage(caught.code));
      } else {
        fail("Something went wrong generating your screens. Try again.");
      }
    } finally {
      window.clearInterval(timer);
    }
  })();
  return abort;
}

/*
 * Pace of the template build's loading screen. Saving the build takes a moment; the screens
 * are then shown being designed one by one, each for longer the more it holds, so the user
 * can follow what is being built (about 30 seconds for a ten-screen template).
 */
const TEMPLATE_INTRO_MS = 1800;
const SCREEN_BASE_MS = 1600;
const SCREEN_MS_PER_NODE = 10;
const SCREEN_MAX_MS = 4200;
const TEMPLATE_OUTRO_MS = 900;

function nodeCount(node: unknown): number {
  if (!node || typeof node !== "object") return 0;
  const children = (node as { children?: unknown }).children;
  return 1 + (Array.isArray(children) ? children.reduce((sum: number, child) => sum + nodeCount(child), 0) : 0);
}

/** How long a screen is shown being designed. */
function designMs(doc: TemplateDoc, components: string[]): number {
  const nodes = components.reduce((sum, key) => sum + nodeCount(doc.components[key]?.root), 0);
  return Math.min(SCREEN_MAX_MS, SCREEN_BASE_MS + nodes * SCREEN_MS_PER_NODE);
}

/** The template's screens `elapsed` ms into the build, with the bar's progress and status. */
function templateBuildAt(doc: TemplateDoc, durations: number[], elapsed: number) {
  let start = TEMPLATE_INTRO_MS;
  const screens: ScreenProgress[] = doc.pages.map((page, index) => {
    const t = (elapsed - start) / durations[index];
    start += durations[index];
    const state = t >= 1 ? "done" : t >= 0 ? "active" : "queued";
    // Quick at first, slower towards the end, like real work.
    const percent = state === "done" ? 100 : state === "active" ? Math.floor(100 * (1 - (1 - t) ** 1.7)) : 0;
    return { id: page.pageId, label: page.label, code: `${doc.id}.${page.pageId}.v${doc.version}`, state, percent };
  });
  const designTotal = start - TEMPLATE_INTRO_MS;
  const designed = Math.min(1, Math.max(0, (elapsed - TEMPLATE_INTRO_MS) / designTotal));
  const progress = elapsed < TEMPLATE_INTRO_MS ? (6 * elapsed) / TEMPLATE_INTRO_MS : 6 + 92 * designed;
  const current = screens.findIndex((screen) => screen.state === "active");
  const status = current >= 0
    ? `Designing ${screens[current].label} · ${current + 1} of ${screens.length}`
    : elapsed < TEMPLATE_INTRO_MS ? "Preparing your project…" : "Opening the Studio…";
  return { screens, progress, status, finished: elapsed >= start };
}

/** The builder's look as a template look. */
function templateLookOf(look: AppLook): TemplateLook {
  return {
    primary: look.primary,
    accent: look.accent,
    font: look.font,
    shape: look.shape,
    dark: look.appearance === "dark",
    textSize: look.textSize,
  };
}

/**
 * Saves the project's build from its app template, then shows its screens being designed one
 * by one (reporting through `onState`) and calls `onDone`. Abort the returned controller to stop it.
 */
function startTemplateBuild(
  projectId: string,
  templateId: string,
  onState: (generation: Generation) => void,
  onDone: () => void,
): AbortController {
  const abort = new AbortController();
  const live = () => !abort.signal.aborted;
  onState({ phase: "running", progress: 0, status: "Preparing your project…", screens: [] });
  void (async () => {
    let doc: TemplateDoc;
    try {
      const store = await import("../templates/template-store");
      doc = await store.loadTemplateById(templateId);
    } catch {
      if (live()) onState({ phase: "failed", message: "The template couldn't be loaded. Check your connection and try again." });
      return;
    }
    if (!live()) return;
    try {
      const { saveTemplateBuild } = await import("../templates/template-build");
      if (!live()) return;
      saveTemplateBuild(projectId, doc);
    } catch {
      if (live()) onState({ phase: "failed", message: "Your screens couldn't be saved in this browser. Free up some storage and try again." });
      return;
    }
    if (!live()) return;

    const durations = doc.pages.map((page) => designMs(doc, page.components));
    const startedAt = Date.now();
    const report = () => {
      const now = templateBuildAt(doc, durations, Date.now() - startedAt);
      onState({ phase: "running", progress: now.progress, status: now.status, screens: now.screens, template: doc });
      return now.finished;
    };
    report();
    const timer = window.setInterval(() => {
      if (!live() || !report()) return;
      window.clearInterval(timer);
      onState({ phase: "running", progress: 100, status: "Opening the Studio…", screens: templateBuildAt(doc, durations, Infinity).screens, template: doc });
      window.setTimeout(() => { if (live()) onDone(); }, TEMPLATE_OUTRO_MS);
    }, 90);
    abort.signal.addEventListener("abort", () => window.clearInterval(timer));
  })();
  return abort;
}

export default function ProductBuilderPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("landing");
  const [draft, setDraft] = useState<Draft>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [generation, setGeneration] = useState<Generation | null>(null);
  /** The brief last sent, so "Try again" can resend it. */
  const [brief, setBrief] = useState<ProjectBrief | null>(null);
  const generationRef = useRef<AbortController | null>(null);
  // Fetch the template covers now, so the Theme step shows them straight away.
  useEffect(() => { void preloadThemeTemplates(); }, []);

  // Leaving the builder stops a generation that is still running.
  useEffect(() => () => generationRef.current?.abort(), []);

  // Every build shows its screens as cards; a template build also draws each screen in the
  // project's own look as it is designed (an AI build's screens only exist once it finishes).
  const running = generation?.phase === "running" ? generation : null;
  const buildingTemplate = running?.template ?? null;
  const buildTheme = useMemo(() => {
    if (!buildingTemplate || !draft.look) return null;
    const currency = baseCurrencyOf(draft.preferences);
    return resolveTheme(buildingTemplate, templateLookOf(draft.look), {
      ...(draft.details?.projectName?.trim() ? { brand: draft.details.projectName.trim() } : {}),
      ...(currency ? { cur: currency.symbol, code: currency.code } : {}),
    });
  }, [buildingTemplate, draft]);
  const loadingScreens: LoadingScreenCard[] = (running?.screens ?? []).map((screen) => ({
    ...screen,
    preview: buildingTemplate && buildTheme ? (
      <ScaledTemplateScreen doc={buildingTemplate} pageId={screen.id} theme={buildTheme} scale={LOADING_PREVIEW_SCALE} />
    ) : undefined,
  }));

  const go = (next: Step) => {
    setError(null);
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  const openStudioFor = useCallback((id: string | null) => {
    if (id) {
      rememberActiveProject(id);
      router.push(studioUrlFor(id));
    } else {
      router.push("/userdashboard/studio");
    }
  }, [router]);
  const openStudio = useCallback(() => openStudioFor(projectId), [openStudioFor, projectId]);

  /** Generates the project's screens on the loading screen, then opens the Studio. */
  const runGeneration = (id: string, next: ProjectBrief) => {
    generationRef.current?.abort();
    setBrief(next);
    generationRef.current = startGeneration(id, next, setGeneration, () => openStudioFor(id));
  };

  /** Builds the project's screens from its app template, then opens the Studio. */
  const runTemplateBuild = (id: string, templateId: string) => {
    generationRef.current?.abort();
    generationRef.current = startTemplateBuild(id, templateId, setGeneration, () => openStudioFor(id));
  };

  const retryGeneration = () => {
    if (projectId && draft.templateId) runTemplateBuild(projectId, draft.templateId);
    else if (projectId && brief) runGeneration(projectId, brief);
  };

  /** Saves the new project to Projects & Deployments, then generates its screens. */
  const generate = async (vision: VisionData) => {
    if (savingRef.current) return;
    const { details, preferences, themeId, look } = draft;
    if (!details || !preferences || !themeId || !look) {
      setError("Some earlier steps are missing. Go back through the guide and try again.");
      return;
    }
    savingRef.current = true;
    setSaving(true);
    update({ vision });
    try {
      const id = generateProjectId();
      const project: Project = {
        id,
        createdAt: new Date().toISOString(),
        details,
        preferences,
        design: {
          themeId,
          themeName: APP_THEMES.find((theme) => theme.id === themeId)?.name ?? themeId,
          ...(draft.templateId ? { templateId: draft.templateId, templateName: draft.templateName } : {}),
          look,
          vision,
        },
      };
      await saveProjects([...loadProjects(), project]);
      setProjectId(id);
      go("loading");
      if (draft.templateId) runTemplateBuild(id, draft.templateId);
      else runGeneration(id, briefFor({ details, preferences, themeId, look }, vision));
    } catch {
      setError("The project couldn't be saved in this browser. Check available storage and try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="w-full">
      {error && (
        <p role="alert" className="mx-auto mb-4 max-w-7xl rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {step === "landing" && <BuilderLanding onStart={() => go("archetype")} />}

      {step === "archetype" && (
        <ArchetypeSelectionForm
          onBack={() => go("landing")}
          onContinue={(archetypeId) => {
            // A different archetype starts the details over, as My Products does.
            if (archetypeId !== draft.archetypeId) update({ archetypeId, details: undefined });
            go("details");
          }}
        />
      )}

      {step === "details" && (
        <ProjectDetailsForm
          onBack={() => go("archetype")}
          initialValues={draft.details ?? { archetypeId: draft.archetypeId }}
          onContinue={(details) => {
            update({ details, archetypeId: details.archetypeId });
            go("configuration");
          }}
        />
      )}

      {step === "configuration" && (
        <PlatformConfigurationForm
          onBack={() => go("details")}
          initialValues={draft.preferences}
          onComplete={(preferences) => {
            update({ preferences });
            go("theme");
          }}
          onNext={(preferences) => {
            update({ preferences });
            go("theme");
          }}
        />
      )}

      {step === "theme" && (
        <ThemeSelection
          initialThemeId={draft.themeId}
          onBack={(themeId) => {
            update({ themeId });
            go("configuration");
          }}
          onOverview={() => go("landing")}
          onContinue={(themeId, template) => {
            // A look left as it started follows the new pick: the template's own look, or the default.
            const lookDefault = template ? lookForTemplate(template) : DEFAULT_LOOK;
            const untouched = !draft.look
              || JSON.stringify(draft.look) === JSON.stringify(draft.lookDefault ?? DEFAULT_LOOK);
            update({
              themeId,
              templateId: template?.id,
              templateName: template?.name,
              lookDefault,
              ...(untouched ? { look: lookDefault } : {}),
            });
            go("look");
          }}
        />
      )}

      {step === "look" && (
        <AppLookStep
          initialLook={draft.look ?? DEFAULT_LOOK}
          onBack={(look) => {
            update({ look });
            go("theme");
          }}
          onOverview={() => go("landing")}
          onContinue={(look) => {
            update({ look });
            go("vision");
          }}
        />
      )}

      {step === "vision" && (
        <VisionStep
          initial={draft.vision}
          enhanceContext={describeDraft(draft)}
          generating={saving}
          {...(draft.templateId ? {
            generateLabel: "Build Project from Template",
            generateNote: `Your screens are built from the ${draft.templateName ?? "selected"} template, in the colours, font, text size and button shape you picked`,
          } : {})}
          onBack={(vision) => {
            update({ vision });
            go("look");
          }}
          onGenerate={generate}
        />
      )}

      {step === "loading" && (
        <StudioLoadingScreen
          heading={draft.templateId ? "Generating your project" : "Generating your app with AI"}
          message={draft.templateId
            ? "Building your project workflow and architecture to match your theme"
            : "We're designing every screen from your answers, with your brand colours and Studio components. This can take a minute or two."}
          progress={running ? running.progress : 0}
          status={running ? running.status : undefined}
          screens={loadingScreens}
          failure={generation?.phase === "failed" ? {
            title: draft.templateId ? "We couldn't build your screens" : "We couldn't generate your screens",
            message: generation.message,
            actions: [
              { label: draft.templateId ? "Open an empty Studio" : "Open the Studio without AI", onClick: openStudio },
              { label: "Try again", onClick: retryGeneration, primary: true },
            ],
          } : null}
        />
      )}
    </div>
  );
}
