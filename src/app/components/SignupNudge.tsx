"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useAuthUserId } from "@/app/lib/hooks/useAuthUserId";
import { trackEvent } from "@/app/lib/analytics";
import {
  dismissSignupNudge,
  GUEST_LISTEN_EVENT,
  shouldOfferSignupNudge,
} from "@/app/lib/signup-nudge/guestListens";
import { cn } from "@/lib/utils";

/** Delay so the card eases in after a listen milestone, not mid-click. */
const SHOW_DELAY_MS = 1600;

/**
 * Soft guest CTA after ~3 listened sets — save mixes / create account.
 * Non-blocking corner card; dismiss remembers across visits.
 * Preview anytime with `?nudge=1` (skips listen threshold / auth checks).
 */
export default function SignupNudge() {
  const pathname = usePathname();
  const userId = useAuthUserId();
  const [open, setOpen] = useState(false);
  const [forcePreview, setForcePreview] = useState(false);

  const onAuthRoute =
    pathname === "/login" || pathname.startsWith("/login/");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setForcePreview(params.get("nudge") === "1");
  }, [pathname]);

  useEffect(() => {
    if (forcePreview) {
      setOpen(true);
      return;
    }

    if (userId || onAuthRoute) {
      setOpen(false);
      return;
    }

    let delayId = 0;

    const maybeShow = () => {
      if (!shouldOfferSignupNudge()) return;
      window.clearTimeout(delayId);
      delayId = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    };

    maybeShow();

    const onListen = () => maybeShow();
    window.addEventListener(GUEST_LISTEN_EVENT, onListen);

    return () => {
      window.clearTimeout(delayId);
      window.removeEventListener(GUEST_LISTEN_EVENT, onListen);
    };
  }, [userId, onAuthRoute, pathname, forcePreview]);

  useEffect(() => {
    if (!open || forcePreview) return;
    trackEvent("signup_nudge_shown", {
      path: pathname,
    });
  }, [open, pathname, forcePreview]);

  if (!open || onAuthRoute) return null;
  if (!forcePreview && userId) return null;

  const dismiss = (reason: "dismiss" | "cta") => {
    // Preview mode: hide only for this view — don't lock out real nudge later.
    if (!forcePreview) dismissSignupNudge();
    setOpen(false);
    if (!forcePreview) {
      trackEvent("signup_nudge_closed", { reason, path: pathname });
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:justify-end md:p-6"
      role="status"
      aria-live="polite"
    >
      <div
        className={cn(
          "pointer-events-auto motion-enter glass-bends relative w-full max-w-sm overflow-hidden rounded-2xl border border-black/8 p-4 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.35)] dark:border-white/10",
          "md:max-w-xs"
        )}
        style={{ animationDelay: "40ms" }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-from via-brand-via to-brand-to"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-10 -top-12 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-from-rgb)_/_0.22),transparent_70%)] blur-xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-14 -right-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-via-rgb)_/_0.16),transparent_70%)] blur-xl"
          aria-hidden
        />

        <button
          type="button"
          onClick={() => dismiss("dismiss")}
          aria-label="Dismiss"
          className="absolute right-2.5 top-2.5 z-10 inline-flex size-8 items-center justify-center rounded-full text-zinc-400 transition-colors duration-bends-fast ease-bends hover:text-zinc-700 dark:hover:text-zinc-200"
        >
          <X className="size-4" aria-hidden />
        </button>

        <div className="relative">
          <p className="pr-8 text-sm font-semibold tracking-[-0.02em] text-gradient-bends">
            You&apos;ve found something worth keeping.
          </p>
          <p className="mt-1.5 text-sm leading-snug text-zinc-600 dark:text-zinc-400">
            Create an account so you don&apos;t lose it.
          </p>

          <div className="mt-3.5">
            <Link
              href="/login?mode=signup"
              onClick={() => dismiss("cta")}
              className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.98] dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
