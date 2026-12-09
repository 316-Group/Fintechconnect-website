"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Plus,
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  Menu,
  FolderCode,
  BookOpen,
  Clock,
  Settings2,
  CheckCircle2,
  Lightbulb,
  Boxes,
  Settings,
  X,
  Pencil,
  ExternalLink,
  Hammer,
  Trash2,
  LoaderCircle,
} from "lucide-react";
import ProjectDetailsForm from "./projectdetailsform";
import ArchetypeSelectionForm, {
  archetypes,
} from "./archetypeselectionform";
import PlatformConfigurationForm, {
  PlatformConfigurationData,
} from "./platformconfigurationform";
import TeamsForm, { type TeamsFormData } from "./teamsform";
import { getPath } from "@/utils/helper";
import StudioLoadingScreen from "./StudioLoadingScreen";
import ProjectGridCard, { useFilePreviewUrl } from "./ProjectGridCard";
import { useMyAccess } from "../team/access-store";
import { canEdit } from "@/lib/permissions";
import { forgetStudioProject, rememberActiveProject, studioUrlFor } from "./projectstorage";
import {
  generateProjectId,
  loadProjects,
  saveProjects,
  type Project,
  type ProjectDetailsData,
} from "./projectrecords";

/* --------------------------- Full Screen Build Options --------------------------- */

function BuildOptionsView({
  onClose,
  onSelectGuided,
}: {
  onClose: () => void;
  onSelectGuided: () => void;
}) {
  return (
    <div className="w-full flex flex-col h-full animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Let's build something.</h2>
          <p className="text-sm text-slate-500 max-w-3xl">
            Choose how you want to create your financial product. Start with a guided experience or design your own infrastructure from the ground up.
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        {/* Guided Builder Card */}
        <div className="border border-slate-200 rounded-xl p-6 flex flex-col hover:border-slate-300 transition-colors bg-#6941C61F">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wide">
              <Sparkles className="w-3 h-3" /> Recommended for Teams
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5" /> ~8 min guided setup
            </div>
          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-2">Guided Builder</h3>
          <p className="text-sm text-slate-500 mb-6">
            Build faster with a recommended architecture tailored to your financial product. We'll walk you through the setup.
          </p>

          <div className="relative w-full h-[190px] rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center mb-6 overflow-hidden">
            <img src={getPath("/dashboard/guidedbuilderimg.png")} alt="" className="w-full h-full object-cover" />
          </div>

          <ul className="space-y-3 mb-8 flex-1">
            {[
              "Recommended modules and automated dependencies",
              "Preconfigured financial ledger & settlement flows",
              "Step-by-step regulatory & tier validation",
              "Ready-to-customize customer onboarding screens",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={onSelectGuided}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            Start with Guided Builder <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Custom Builder Card */}
        <div className="border border-slate-200 rounded-xl p-6 flex flex-col hover:border-slate-300 transition-colors bg-#6941C61F">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wide">
              <Settings2 className="w-3 h-3" /> Advanced Architects
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Settings className="w-3.5 h-3.5" /> Full architectural freedom
            </div>
          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-2">Custom Builder</h3>
          <p className="text-sm text-slate-500 mb-6">
            Take complete control of your architecture. Select, connect, and configure infrastructure modules yourself.
          </p>

          <div className="relative w-full h-[190px] rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center mb-6 overflow-hidden">
            <img src={getPath("/dashboard/custombuilderimg.png")} alt="" className="w-full h-full object-cover" />
          </div>

          <ul className="space-y-3 mb-8 flex-1">
            {[
              "Complete 40+ modular financial primitives catalog",
              "Unconstrained visual node canvas & routing mesh",
              "Raw webhook handlers, filters, and custom event relays",
              "Direct granular JSON payload & schema configurations",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button className="w-full py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            <Boxes className="w-4 h-4" /> Start from Scratch
          </button>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Not sure where to start?</p>
            <p className="text-xs text-slate-500">Explore our verified blueprint templates and preconfigured architectures.</p>
          </div>
        </div>
        <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 whitespace-nowrap">
          Browse Templates <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- Helpers -------------------------------- */

function formatSavedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function ProjectCard({
  project,
  onEdit,
  onOpen,
  onContinueBuilding,
  onDelete,
}: {
  project: Project;
  /** Left out when the viewer's role can't change projects (View Only). */
  onEdit?: () => void;
  onOpen: () => void;
  onContinueBuilding: () => void;
  onDelete?: () => void;
}) {
  const archetype = archetypes.find(
    (item) => item.id === project.details.archetypeId,
  );
  const ArchetypeIcon = archetype?.icon ?? FolderCode;
  const previewUrl = useFilePreviewUrl(project.details.brandMark);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-sm transition-all">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-blue-100">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <ArchetypeIcon className="w-5 h-5 text-blue-600" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 truncate">
            {project.details.projectName || "Untitled Project"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {archetype?.title ?? "Custom Archetype"}
            {project.design && ` · ${project.design.themeName}`}
          </p>
          {project.studioSavedAt && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              App build saved {formatSavedAt(project.studioSavedAt)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Pencil className="w-3 h-3" /> Edit details
          </button>
        )}
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3 h-3" /> Open project
        </button>
        {project.studioSavedAt && (
          <button
            type="button"
            onClick={onContinueBuilding}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap"
          >
            <Hammer className="w-3 h-3" /> Continue building
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            title="Delete project"
            aria-label={`Delete ${project.details.projectName || "Untitled Project"}`}
            className="grid h-[30px] w-[30px] place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Asks before a project is deleted; Escape or the backdrop cancels. */
function DeleteProjectDialog({
  name,
  deleting,
  onCancel,
  onConfirm,
}: {
  name: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-project-title"
        aria-describedby="delete-project-body"
        className="relative w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-[0_24px_64px_rgba(15,23,42,0.24)]"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
            <Trash2 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 id="delete-project-title" className="text-sm font-bold text-slate-900">
              Delete {name}?
            </h2>
            <p id="delete-project-body" className="mt-1 text-xs leading-relaxed text-slate-500">
              This removes the project and its saved app build from this browser. It can&apos;t be undone.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-70"
          >
            {deleting ? <LoaderCircle className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
            Delete project
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Main Page -------------------------------- */

type ProjectLayout = "grid" | "list";
/** Remembers the grid/list choice in this browser. */
const LAYOUT_STORAGE_KEY = "fintechconnect:userdashboard:projectsLayout";

export default function MyProductsPage() {
  const router = useRouter();
  // 'list' = default, 'options' = build options,
  // 'archetype' → 'details' → 'preferences' → 'teams' = guided flow,
  // then 'loading' → studio.
  const [view, setView] = useState<
    | "list"
    | "options"
    | "archetype"
    | "details"
    | "preferences"
    | "teams"
    | "loading"
  >("list");

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [projectStorageError, setProjectStorageError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Project>>({});
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState("");
  const savingProject = useRef(false);
  /** The project the Studio opens after the loading screen. */
  const [studioProjectId, setStudioProjectId] = useState<string | null>(null);
  /** The project waiting for delete confirmation. */
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [layout, setLayout] = useState<ProjectLayout>("grid");
  // View Only roles see the projects without the controls that change them (spec §7).
  const access = useMyAccess();
  const canCreate = access.can("create-products");
  const canChange = canEdit(access.level("my-products"));

  const chooseLayout = (next: ProjectLayout) => {
    setLayout(next);
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  useEffect(() => {
    try {
      if (window.localStorage.getItem(LAYOUT_STORAGE_KEY) === "list") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLayout("list");
      }
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProjects(loadProjects());
    } catch {
      setProjectStorageError("Saved projects could not be loaded from this browser.");
    } finally {
      setProjectsLoaded(true);
    }
  }, []);

  const resetDraft = () => {
    setDraft({});
    setEditingProjectId(null);
    setSelectedArchetypeId("");
  };

  const handleStartNew = () => {
    resetDraft();
    setProjectStorageError(null);
    setView("options");
  };

  const handleEditProject = (projectId: string) => {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;
    setDraft(project);
    setEditingProjectId(project.id);
    setSelectedArchetypeId(project.details.archetypeId);
    setView("details");
  };

  const handleOpenProject = (projectId: string) => {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;
    setDraft(project);
    setEditingProjectId(project.id);
    setSelectedArchetypeId(project.details.archetypeId);
    setView("preferences");
  };

  const handleDetailsContinue = (detailsData: ProjectDetailsData) => {
    setDraft((prev) => ({ ...prev, details: detailsData }));
    setSelectedArchetypeId(detailsData.archetypeId);
    setView("preferences");
  };

  /**
   * Preferences step no longer persists the project — it just stages the
   * data on the draft and moves forward into the teams step, where the user
   * confirms collaborators and the project is finally saved.
   */
  const handlePreferencesNext = (preferencesData: PlatformConfigurationData) => {
    setDraft((prev) => ({ ...prev, preferences: preferencesData }));
    setView("teams");
  };

  const handleTeamsBack = () => {
    setView("preferences");
  };

  /**
   * Final save of the whole guided flow — combines the staged draft data
   * with whatever the teams form returned, persists, and sends the user to
   * the studio via the loading screen.
   */
  const handleTeamsComplete = async (teamsData: TeamsFormData) => {
    if (savingProject.current) return;
    if (!projectsLoaded) {
      setProjectStorageError("Projects are still loading. Please try again in a moment.");
      return;
    }
    if (!draft.details && !editingProjectId) {
      setProjectStorageError("Project details are missing. Return to the details step and try again.");
      return;
    }
    if (!draft.preferences) {
      setProjectStorageError("Platform configuration is missing. Return to the configuration step and try again.");
      return;
    }

    savingProject.current = true;
    const preferencesData = draft.preferences;

    const updatedProjects = editingProjectId
      ? projects.map((project) =>
          project.id === editingProjectId
            ? {
                ...project,
                details: draft.details ?? project.details,
                preferences: preferencesData,
                teams: teamsData,
              }
            : project,
        )
      : projects;

    let openedProjectId = editingProjectId;
    if (!editingProjectId && draft.details) {
      openedProjectId = generateProjectId();
      const newProject: Project = {
        id: openedProjectId,
        createdAt: new Date().toISOString(),
        details: draft.details,
        preferences: preferencesData,
        teams: teamsData,
      };
      updatedProjects.push(newProject);
    }

    try {
      await saveProjects(updatedProjects);
      setProjects(updatedProjects);
      setStudioProjectId(openedProjectId);
      setProjectStorageError(null);
      resetDraft();
      setView("loading");
    } catch {
      setProjectStorageError("The project could not be saved in this browser. Check available storage and try again.");
    } finally {
      savingProject.current = false;
    }
  };

  const handleLoadingDone = useCallback(() => {
    if (studioProjectId) {
      rememberActiveProject(studioProjectId);
      router.push(studioUrlFor(studioProjectId));
    } else {
      router.push("/userdashboard/studio");
    }
  }, [router, studioProjectId]);

  const handleContinueBuilding = (projectId: string) => {
    rememberActiveProject(projectId);
    router.push(studioUrlFor(projectId));
  };

  const pendingDelete = projects.find((project) => project.id === pendingDeleteId) ?? null;
  const closeDeleteDialog = useCallback(() => setPendingDeleteId(null), []);

  const handleDeleteProject = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const remaining = projects.filter((project) => project.id !== pendingDelete.id);
    try {
      await saveProjects(remaining);
      forgetStudioProject(pendingDelete.id);
      setProjects(remaining);
      setProjectStorageError(null);
      setPendingDeleteId(null);
    } catch {
      setProjectStorageError("The project could not be deleted from this browser's storage. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const handleDetailsBack = () => {
    if (editingProjectId) {
      resetDraft();
      setView("list");
    } else {
      setView("archetype");
    }
  };

  return (
    <div className="w-full h-full">
      {pendingDelete && (
        <DeleteProjectDialog
          name={pendingDelete.details.projectName || "Untitled Project"}
          deleting={deleting}
          onCancel={closeDeleteDialog}
          onConfirm={handleDeleteProject}
        />
      )}
      {projectStorageError && (
        <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {projectStorageError}
        </p>
      )}

      {(view === "list" || view === "loading") && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Projects & Deployments</h1>
              <p className="text-sm text-slate-500 mt-1">Orchestrate and deploy your institutional BaaS modules, custom virtual cards, and payment pipelines.</p>
            </div>
            {canCreate ? (
              <button
                onClick={handleStartNew}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" /> New Project
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 sm:self-auto">
                View only
              </span>
            )}
          </div>

          {/* Tabs & Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-200 gap-4 pt-4">
            <div className="flex items-center gap-6">
              <button className="text-sm font-semibold text-blue-600 border-b-2 border-blue-600 pb-3 flex items-center gap-2">
                Recently viewed{" "}
                <span className="bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full text-[10px]">
                  {projects.length}
                </span>
              </button>
              <button className="text-sm font-medium text-slate-500 hover:text-slate-700 pb-3 flex items-center gap-2">
                Shared with me{" "}
                <span className="bg-slate-100 text-slate-500 py-0.5 px-2 rounded-full text-[10px]">0</span>
              </button>
              <button className="text-sm font-medium text-slate-500 hover:text-slate-700 pb-3">
                Archived
              </button>
            </div>

            <div className="flex items-center gap-3 pb-3">
              <button className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md px-2.5 py-1.5 shadow-sm">
                Org: <span className="font-semibold text-slate-900">All organizations</span> <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md px-2.5 py-1.5 shadow-sm">
                Sort: <span className="font-semibold text-slate-900">Last edited</span> <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <div role="group" aria-label="Layout" className="flex items-center bg-white border border-slate-200 rounded-md shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => chooseLayout("grid")}
                  aria-pressed={layout === "grid"}
                  title="Grid view"
                  aria-label="Grid view"
                  className={`p-1.5 border-r border-slate-200 transition-colors ${layout === "grid" ? "bg-slate-50 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => chooseLayout("list")}
                  aria-pressed={layout === "list"}
                  title="List view"
                  aria-label="List view"
                  className={`p-1.5 transition-colors ${layout === "list" ? "bg-slate-50 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <Menu className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Project List OR Empty State */}
          {projects.length > 0 && layout === "grid" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <ProjectGridCard
                  key={project.id}
                  project={project}
                  // A project with a saved app build opens in the Studio; otherwise its setup.
                  onOpen={() => (project.studioSavedAt ? handleContinueBuilding(project.id) : handleOpenProject(project.id))}
                  onDelete={canChange ? () => setPendingDeleteId(project.id) : undefined}
                />
              ))}
            </div>
          ) : projects.length > 0 ? (
            <div className="space-y-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={canChange ? () => handleEditProject(project.id) : undefined}
                  onOpen={() => handleOpenProject(project.id)}
                  onContinueBuilding={() => handleContinueBuilding(project.id)}
                  onDelete={canChange ? () => setPendingDeleteId(project.id) : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                  <FolderCode className="w-7 h-7 text-indigo-600" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center">
                  <Plus className="w-3 h-3 text-white" />
                </div>
              </div>

              <h2 className="text-lg font-bold text-slate-900">No projects created yet</h2>
              <p className="text-sm text-slate-500 mt-2 max-w-md leading-relaxed">
                You haven't deployed any financial products or programs in this organization yet. Kick off your infrastructure by launching a pre-validated starter or building a bespoke platform from scratch.
              </p>

              <div className="flex items-center gap-3 mt-8">
                {canCreate && (
                  <button
                    onClick={handleStartNew}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors"
                  >
                    <Sparkles className="w-4 h-4" /> Create Your First Project
                  </button>
                )}
                <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold shadow-sm transition-colors">
                  <BookOpen className="w-4 h-4 text-slate-400" /> Read Quickstart Guide
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {view === "options" && (
        <BuildOptionsView
          onClose={() => setView("list")}
          onSelectGuided={() => setView("archetype")}
        />
      )}

      {view === "archetype" && (
        <ArchetypeSelectionForm
          onBack={() => setView("options")}
          onContinue={(selectedId) => {
            setSelectedArchetypeId(selectedId);
            setView("details");
          }}
        />
      )}

      {view === "details" && (
        <ProjectDetailsForm
          onBack={handleDetailsBack}
          backLabel={editingProjectId ? "Back to Projects" : "Back to Archetype"}
          initialValues={
            draft.details ?? { archetypeId: selectedArchetypeId }
          }
          onContinue={handleDetailsContinue}
        />
      )}

      {view === "preferences" && (
        <PlatformConfigurationForm
          onBack={() => setView("details")}
          isEditing={!!editingProjectId}
          initialValues={draft.preferences}
          // Both callbacks route to the teams step — the project is only
          // persisted after the user confirms collaborators. Passing onNext
          // also relabels the CTA to "Continue".
          onComplete={handlePreferencesNext}
          onNext={handlePreferencesNext}
        />
      )}

      {view === "teams" && (
        <TeamsForm
          onBack={handleTeamsBack}
          // Passing undefined (new project / old project without teams)
          // lets TeamsForm fall back to its internal defaults, which is the
          // nicer starting point than an empty list.
          initialCollaborators={draft.teams?.collaborators}
          initialPending={draft.teams?.pendingInvites}
          onComplete={handleTeamsComplete}
        />
      )}

      {view === "loading" && (
        <StudioLoadingScreen onDone={handleLoadingDone} />
      )}
    </div>
  );
}