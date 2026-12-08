"use client";

import { useSyncExternalStore } from "react";

/**
 * The signed-in user, for client components (the dashboard's topbar, the navbar, "You" rows).
 * It's fetched from /api/user/me once per page load and shared by everything that asks.
 *
 *  - "loading"     the request hasn't answered yet (also what the server renders)
 *  - "signed-in"   a valid session cookie
 *  - "signed-out"  no session, or it expired
 *  - "unavailable" no auth server: the GitHub Pages static export, or the request failed
 */
export type CurrentUser = { id: string; fullName: string; email: string };

export type CurrentUserState =
  | { status: "loading" }
  | { status: "signed-in"; user: CurrentUser }
  | { status: "signed-out" }
  | { status: "unavailable" };

const LOADING: CurrentUserState = { status: "loading" };

let state: CurrentUserState = LOADING;
let request: Promise<void> | null = null;
let generation = 0;
const listeners = new Set<() => void>();

function publish(next: CurrentUserState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function load() {
  if (request) return request;
  const mine = ++generation;
  // The static export (it sets a base path) has no API routes, so there's nobody to ask.
  if (process.env.NEXT_PUBLIC_BASE_PATH) {
    request = Promise.resolve();
    publish({ status: "unavailable" });
    return request;
  }
  request = fetch("/api/user/me", { cache: "no-store", credentials: "same-origin" })
    .then(async (response): Promise<CurrentUserState> => {
      if (response.status === 401) return { status: "signed-out" };
      if (!response.ok) return { status: "unavailable" };
      const data = await response.json().catch(() => null);
      const user = data?.authenticated ? data.user : null;
      return user && typeof user.fullName === "string"
        ? { status: "signed-in", user: { id: String(user.id), fullName: user.fullName, email: String(user.email ?? "") } }
        : { status: "signed-out" };
    })
    .catch((): CurrentUserState => ({ status: "unavailable" }))
    .then((next) => {
      // A sign-in or sign-out while this was in flight makes its answer stale.
      if (mine === generation) publish(next);
    });
  return request;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void load();
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => LOADING;

export function useCurrentUser(): CurrentUserState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Call after signing in or verifying an email: the next reader asks the server again. */
export function refreshCurrentUser() {
  request = null;
  generation++;
  publish(LOADING);
  if (listeners.size > 0) void load();
}

/** Ends the session on the server and tells every reader. */
export async function signOut() {
  generation++;
  request = Promise.resolve();
  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  } finally {
    publish({ status: "signed-out" });
  }
}

/** "Ada Lovelace" → "AL", "Plato" → "P". */
export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}

export function firstNameOf(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}
