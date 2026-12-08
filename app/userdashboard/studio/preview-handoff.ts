'use client';

import { getPath } from '@/utils/helper';
import type { PageId, RadiusMode } from './phone-cards';
import type { DeviceType } from './topbar';

/*
 * The Preview opens in its own tab. The Studio hands it what's on screen right now (the design,
 * which may not be auto-saved yet, plus the look and device, which aren't part of the saved build)
 * through localStorage, under an id in the tab's URL. Reloading the tab reads it again; the last
 * few are kept and older ones are removed.
 */

const PREFIX = 'fintechconnect:studio:preview:';
const KEEP = 3;

export type PreviewLook = {
  accentColor: string;
  buttonRadius: RadiusMode;
  isDark: boolean;
  brandAccent: string | null;
  brandFont: string | null;
  textSize: 'standard' | 'large' | null;
};

export type PreviewHandoff = {
  version: 1;
  createdAt: number;
  projectId: string | null;
  /** The build, shaped like a saved Studio build's data (design and template). */
  data: unknown;
  look: PreviewLook;
  device: DeviceType;
  flowId: string | null;
  startPage: PageId;
};

/** Stores the handoff; returns its id, or null when the browser refuses (e.g. storage is full). */
export function writePreviewHandoff(handoff: Omit<PreviewHandoff, 'version' | 'createdAt'>): string | null {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  try {
    // Older handoffs first, so a big design has room.
    const keys: { key: string; at: number }[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(PREFIX)) continue;
      let at = 0;
      try { at = (JSON.parse(window.localStorage.getItem(key) ?? '{}') as PreviewHandoff).createdAt ?? 0; } catch { /* unreadable */ }
      keys.push({ key, at });
    }
    keys.sort((a, b) => b.at - a.at).slice(KEEP - 1).forEach(({ key }) => window.localStorage.removeItem(key));
    const value: PreviewHandoff = { version: 1, createdAt: Date.now(), ...handoff };
    window.localStorage.setItem(PREFIX + id, JSON.stringify(value));
    return id;
  } catch {
    return null;
  }
}

export function readPreviewHandoff(id: string | null): PreviewHandoff | null {
  if (!id) return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PREFIX + id) ?? 'null') as PreviewHandoff | null;
    return parsed?.version === 1 ? parsed : null;
  } catch {
    return null;
  }
}

/** The preview tab's address. Without a handoff it plays the project's saved build. */
export function previewUrl(options: { id: string | null; projectId: string | null; flowId: string | null; startPage: PageId }) {
  const params = new URLSearchParams();
  if (options.id) params.set('id', options.id);
  if (options.projectId) params.set('project', options.projectId);
  if (options.flowId) params.set('flow', options.flowId);
  params.set('page', options.startPage);
  return `${getPath('/userdashboard/studio/preview/')}?${params.toString()}`;
}

/** The Studio, for the preview tab's Close when the browser won't close the tab. */
export function studioUrl(projectId: string | null) {
  return getPath('/userdashboard/studio/') + (projectId ? `?project=${encodeURIComponent(projectId)}` : '');
}
