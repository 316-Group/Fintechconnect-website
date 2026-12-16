"use client";

import React, { useState } from "react";
import { History, KeyRound, Lock, Mail, Search, ShieldCheck, UserCog, UserMinus, UserPlus, type LucideIcon } from "lucide-react";
import { timeAgo } from "./team-data";
import { useAuditLog, useMyAccess, type AuditKind } from "./access-store";

const KIND: Record<AuditKind, { icon: LucideIcon; group: Filter }> = {
  invite: { icon: UserPlus, group: "members" },
  resend: { icon: Mail, group: "members" },
  details: { icon: UserCog, group: "members" },
  remove: { icon: UserMinus, group: "members" },
  restore: { icon: UserPlus, group: "members" },
  status: { icon: ShieldCheck, group: "access" },
  role: { icon: KeyRound, group: "access" },
  permission: { icon: KeyRound, group: "permissions" },
};

type Filter = "all" | "members" | "access" | "permissions";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "members", label: "Members" },
  { id: "access", label: "Roles & status" },
  { id: "permissions", label: "Permissions" },
];

/** "Activity": every change to the team and its access, newest first. Entries can't be edited or deleted. */
export function ActivityTab() {
  const localEntries = useAuditLog();
  const access = useMyAccess();
  // Signed in: the workspace's audit trail from the database. The static preview keeps its own.
  const entries = access.mode === "server" ? (access.team.status === "ready" ? access.team.audit : []) : localEntries;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = entries.filter((entry) =>
    (filter === "all" || KIND[entry.kind]?.group === filter)
    && (!q || `${entry.actorName} ${entry.summary}`.toLowerCase().includes(q)));

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_4px_24px_-12px_rgba(15,23,42,0.12)] sm:p-5" aria-labelledby="activity-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="activity-heading" className="text-[17px] font-semibold text-slate-900">Access activity</h2>
        <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <Lock className="h-3 w-3" /> Records can&apos;t be edited or deleted.
        </p>
      </div>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activity..."
            aria-label="Search activity"
            className="h-10 w-full rounded-lg border border-slate-200 bg-[#F5F6FC] pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-500 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div role="group" aria-label="Filter activity" className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`h-8 rounded-full px-3 text-[12px] font-medium transition-colors ${
                filter === item.id ? "bg-[#0040DF] text-white" : "bg-[#F1F3FD] text-slate-600 hover:bg-[#E5E9FB]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg bg-[#F8F9FE] px-6 py-10 text-center">
          <History className="h-7 w-7 text-slate-700" strokeWidth={1.6} />
          <p className="mt-3 text-[13px] font-semibold text-slate-800">{entries.length === 0 ? "No access changes yet" : "Nothing matches"}</p>
          <p className="mt-1 max-w-sm text-[12px] text-slate-500">
            {entries.length === 0
              ? "Invitations, role changes, suspensions and permission changes will be recorded here."
              : "Try a different search or filter."}
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-slate-100">
          {visible.map((entry) => {
            const Icon = KIND[entry.kind]?.icon ?? History;
            return (
              <li key={entry.id} className="flex items-start gap-3 py-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#E3E8FA] text-[#0040DF]">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="min-w-0 flex-1 text-[12.5px] leading-snug text-slate-700">
                  <span className="font-semibold text-slate-900">{entry.actorName}</span> {entry.summary}
                </p>
                <time
                  dateTime={new Date(entry.at).toISOString()}
                  title={new Date(entry.at).toLocaleString()}
                  className="shrink-0 text-[11px] text-slate-500"
                >
                  {timeAgoShort(entry.at)}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function timeAgoShort(ms: number) {
  const minutes = Math.floor((Date.now() - ms) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return timeAgo(ms);
}
