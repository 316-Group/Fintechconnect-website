/**
 * Where to go after signing in or verifying an email (?next=…), e.g. back to an invitation.
 * Only paths on this site are allowed, so a link can't send someone elsewhere after sign-in.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  return raw;
}

/** The current address's ?next=, checked with safeNext (client only). */
export function nextFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return safeNext(new URLSearchParams(window.location.search).get("next"));
}

/** "&next=…" to carry the current ?next= onto another page's address, or "". */
export function carryNext(): string {
  const next = nextFromLocation();
  return next ? `&next=${encodeURIComponent(next)}` : "";
}
