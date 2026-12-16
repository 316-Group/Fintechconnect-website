"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MailOpen, TriangleAlert } from "lucide-react";
import FintecLogo from "@/app/FintecLogo";
import { refreshCurrentUser, signOut } from "@/lib/current-user";
import { isRoleId } from "@/lib/permissions";
import { ROLE_CARDS } from "@/app/userdashboard/team/role-guides";

type Preview = {
  state: "open" | "accepted" | "revoked" | "expired";
  email: string;
  role: string;
  roleName: string;
  workspaceName: string;
  inviterName: string;
  expiresAt: string;
  accountExists: boolean;
  signedInEmail: string | null;
};

type View = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; invite: Preview };

const noSubscribe = () => () => {};

/** The token from the address (read on the client: the static pages are built without it). */
function useToken() {
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => null);
  return search === null ? null : new URLSearchParams(search).get("token") ?? "";
}

export default function InviteClient() {
  const router = useRouter();
  const token = useToken();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token === null) return;
    let cancelled = false;
    const load = async (): Promise<View> => {
      if (!token) return { kind: "error", message: "This invitation link is incomplete. Open the link from your invitation email again." };
      if (process.env.NEXT_PUBLIC_BASE_PATH) return { kind: "error", message: "Invitations can only be accepted on the live FintecConnect site." };
      try {
        const response = await fetch(`/api/team/invitations/accept?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const data = await response.json().catch(() => null);
        if (!response.ok) return { kind: "error", message: data?.error ?? "This invitation link isn't valid. Ask for a new one." };
        return { kind: "ready", invite: data as Preview };
      } catch {
        return { kind: "error", message: "Couldn't reach FintecConnect. Check your connection and try again." };
      }
    };
    void load().then((next) => {
      if (!cancelled) setView(next);
    });
    return () => {
      cancelled = true;
    };
  }, [token, reload]);

  const here = token ? `/invite/?token=${encodeURIComponent(token)}` : "/invite/";

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/team/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok && response.status !== 409) throw new Error(data?.error ?? "Couldn't accept the invitation. Please try again.");
      refreshCurrentUser();
      router.push("/userdashboard/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't accept the invitation. Please try again.");
      setBusy(false);
    }
  };

  const switchAccount = async () => {
    setBusy(true);
    await signOut();
    setBusy(false);
    setReload((n) => n + 1);
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#f4f7ff] px-4 py-10 font-sans">
      <Link href="/" aria-label="FintecConnect home">
        <FintecLogo textColor="#0B1220" className="h-12 w-auto" />
      </Link>
      <div className="mt-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_10px_40px_-20px_rgba(15,23,42,0.25)]">
        {view.kind === "loading" && (
          <div role="status" className="flex flex-col items-center py-8 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#0040DF]" />
            <p className="mt-3 text-[14px] text-slate-600">Checking your invitation…</p>
          </div>
        )}

        {view.kind === "error" && (
          <Message icon={<TriangleAlert className="h-5 w-5" />} title="This invitation can't be used" body={view.message} />
        )}

        {view.kind === "ready" && view.invite.state !== "open" && (
          <Message
            icon={<TriangleAlert className="h-5 w-5" />}
            title={
              view.invite.state === "accepted"
                ? "This invitation was already accepted"
                : view.invite.state === "expired"
                  ? "This invitation has expired"
                  : "This invitation was withdrawn"
            }
            body={
              view.invite.state === "accepted"
                ? "Sign in to open the workspace."
                : `Ask ${view.invite.inviterName} to send you a new invitation to ${view.invite.workspaceName}.`
            }
            action={view.invite.state === "accepted" ? <PrimaryLink href="/userdashboard/">Go to the dashboard</PrimaryLink> : undefined}
          />
        )}

        {view.kind === "ready" && view.invite.state === "open" && (() => {
          const invite = view.invite;
          const signedInAsInvitee = invite.signedInEmail?.toLowerCase() === invite.email.toLowerCase();
          const next = encodeURIComponent(here);
          const email = encodeURIComponent(invite.email);
          return (
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF0FF] text-[#0040DF]">
                <MailOpen className="h-5 w-5" />
              </span>
              <h1 className="mt-4 text-[22px] font-bold leading-tight text-slate-900">Join {invite.workspaceName}</h1>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">{invite.inviterName}</span> invited{" "}
                <span className="font-semibold text-slate-800">{invite.email}</span> to join as{" "}
                <span className="font-semibold text-slate-800">{invite.roleName}</span>.
              </p>
              {isRoleId(invite.role) && (
                <p className="mt-4 rounded-xl bg-[#F6F8FE] px-4 py-3 text-[13px] leading-relaxed text-slate-600">{ROLE_CARDS[invite.role].does}</p>
              )}

              {error && (
                <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{error}</p>
              )}

              <div className="mt-6 space-y-3">
                {signedInAsInvitee ? (
                  <button
                    type="button"
                    onClick={accept}
                    disabled={busy}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0040DF] text-[14px] font-semibold text-white hover:bg-[#0035b8] disabled:opacity-60"
                  >
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} Accept invitation
                  </button>
                ) : invite.signedInEmail ? (
                  <>
                    <p className="text-[13px] leading-relaxed text-slate-600">
                      You&apos;re signed in as <span className="font-semibold text-slate-800">{invite.signedInEmail}</span>. This invitation
                      is for {invite.email}, so sign in with that email to accept it.
                    </p>
                    <button
                      type="button"
                      onClick={switchAccount}
                      disabled={busy}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0040DF] text-[14px] font-semibold text-white hover:bg-[#0035b8] disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign out and switch account
                    </button>
                  </>
                ) : invite.accountExists ? (
                  <>
                    <PrimaryLink href={`/signin/?next=${next}&email=${email}`}>Sign in to accept</PrimaryLink>
                    <p className="text-center text-[12.5px] text-slate-500">Use {invite.email} to sign in.</p>
                  </>
                ) : (
                  <>
                    <PrimaryLink href={`/signup/?next=${next}&email=${email}`}>Create your account to accept</PrimaryLink>
                    <p className="text-center text-[12.5px] text-slate-500">
                      Sign up with {invite.email}. Already have an account?{" "}
                      <Link href={`/signin/?next=${next}&email=${email}`} className="font-semibold text-[#0040DF] hover:underline">Sign in</Link>
                    </p>
                  </>
                )}
              </div>
              <p className="mt-6 text-[12px] text-slate-500">
                This invitation works until{" "}
                {new Date(invite.expiresAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.
              </p>
            </div>
          );
        })()}
      </div>
    </main>
  );
}

function Message({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-amber-600">{icon}</span>
      <h1 className="mt-4 text-[20px] font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex h-11 w-full items-center justify-center rounded-lg bg-[#0040DF] text-[14px] font-semibold text-white hover:bg-[#0035b8]"
    >
      {children}
    </Link>
  );
}
