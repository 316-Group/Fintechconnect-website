"use client";

import React from "react";
import Link from "next/link";
import {
  Bell,
  FileText,
  FolderOpen,
  Layers,
  LayoutGrid,
  Loader2,
  MessageSquareQuote,
  Save,
  Search,
  Send,
  Settings,
} from "lucide-react";
import type { CmsDocumentKey } from "@/lib/cms/types";

function BrandMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="2.2" fill="#0F172A" />
      <path
        d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CmsShell({
  activeNav,
  onSelectNav,
  editorEmail,
  searchQuery,
  onSearchChange,
  onSaveDraft,
  onPublish,
  savingAction,
  children,
}: {
  activeNav: CmsDocumentKey;
  onSelectNav?: (key: CmsDocumentKey) => void;
  editorEmail: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onSaveDraft?: () => void;
  onPublish?: () => void;
  savingAction?: "save-draft" | "publish" | null;
  children: React.ReactNode;
}) {
  const navItems: {
    key: CmsDocumentKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "resource-hub", label: "Resource Hub", icon: FolderOpen },
    { key: "whitepaper", label: "White-paper", icon: FileText },
    { key: "product-updates", label: "Product Updates", icon: Layers },
  ];

  const initials = editorEmail
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "ED";

  const displayName = editorEmail.split("@")[0] || "Editor";

  function renderNavItem(item: (typeof navItems)[number]) {
    const Icon = item.icon;
    const isActive = activeNav === item.key;
    const className = `relative flex w-full items-center gap-3 px-5 py-2.5 text-left text-[13px] font-medium transition ${
      isActive
        ? "bg-[#E6EDFC] text-[#0A58F8] after:absolute after:inset-y-1 after:right-0 after:w-[3px] after:rounded-l after:bg-[#0A58F8]"
        : "text-slate-600 hover:bg-[#ECEFF9] hover:text-slate-900"
    }`;

    if (onSelectNav) {
      return (
        <button
          key={item.key}
          type="button"
          onClick={() => onSelectNav(item.key)}
          className={className}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span>{item.label}</span>
        </button>
      );
    }

    return (
      <Link key={item.key} href={`/cms?tab=${item.key}`} className={className}>
        <Icon className="h-4 w-4 shrink-0" />
        <span>{item.label}</span>
      </Link>
    );
  }

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      {/* Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col border-r border-slate-200/80 bg-[#F4F6FD] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200/70 px-5">
          <BrandMark />
          <span className="text-[11px] font-bold tracking-wide text-[#0A58F8]">
            FINTEC CONNECT CMS
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto py-5">
          <Link
            href="/cms"
            className="flex items-center gap-3 px-5 py-2.5 text-[13px] font-medium text-slate-600 transition hover:bg-[#ECEFF9] hover:text-slate-900"
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
            <span>Dashboard</span>
          </Link>

          <div className="mt-6">
            <p className="mb-2 px-5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Pages
            </p>
            <div className="space-y-0.5">{navItems.map(renderNavItem)}</div>
          </div>

          <div className="mt-7">
            <p className="mb-2 px-5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Testimonial
            </p>
            <div className="flex items-center gap-3 px-5 py-2 text-[13px] font-medium text-slate-400">
              <MessageSquareQuote className="h-4 w-4 shrink-0" />
              <span>All testimonials</span>
            </div>
          </div>

          <div className="mt-7">
            <p className="mb-2 px-5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Media &amp; Assets
            </p>
            <div className="flex items-center gap-3 px-5 py-2 text-[13px] font-medium text-slate-400">
              <FolderOpen className="h-4 w-4 shrink-0" />
              <span>Media hub</span>
            </div>
          </div>
        </nav>

        <div className="bg-[#E8EEFA] px-5 py-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Settings className="h-3.5 w-3.5" />
            <span>Settings</span>
          </div>
          <p className="mt-1.5 text-sm font-bold text-[#0A58F8]">
            Content Editor
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-5 sm:px-8">
          <label className="relative block w-full max-w-[340px]">
            <span className="sr-only">Command Center Search</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery ?? ""}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder="Command Center Search..."
              className="h-9 w-full rounded-full bg-[#F1F4FB] pl-10 pr-4 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <div className="flex shrink-0 items-center gap-3">
            {onSaveDraft && (
              <button
                type="button"
                disabled={Boolean(savingAction)}
                onClick={onSaveDraft}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
              >
                {savingAction === "save-draft" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Save draft</span>
              </button>
            )}

            {onPublish && (
              <button
                type="button"
                disabled={Boolean(savingAction)}
                onClick={onPublish}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0A58F8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0847cc] disabled:opacity-50"
              >
                {savingAction === "publish" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Publish</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Notifications"
              className="hidden h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 sm:grid"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2.5 pl-1 md:flex">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="text-[10px] text-slate-500">Content Editor</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0A58F8] text-xs font-bold text-white">
                {initials}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Nav Bar */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 bg-[#F4F6FD] px-4 py-2 lg:hidden">
          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            const cls = `shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? "bg-[#0A58F8] text-white"
                : "text-slate-600 hover:bg-white"
            }`;
            return onSelectNav ? (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectNav(item.key)}
                className={cls}
              >
                {item.label}
              </button>
            ) : (
              <Link key={item.key} href={`/cms?tab=${item.key}`} className={cls}>
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 bg-[#FAFBFD] px-5 py-7 sm:px-8">
          <div className="mx-auto max-w-[1160px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
