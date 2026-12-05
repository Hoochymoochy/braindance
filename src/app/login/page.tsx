"use client";

import { Suspense, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Headphones, Library, Timer } from "lucide-react";
import { loginUser } from "@/app/lib/auth/login";
import { signUpUser } from "@/app/lib/auth/sign-up";
import { establishAuthCookie } from "@/app/lib/auth/establishAuthCookie";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";

const PROFILE_FEATURES: {
  title: string;
  body: string;
  icon: ReactNode;
}[] = [
  {
    title: "Crates",
    body: "Save sets into collections and revisit them anytime.",
    icon: <Library className="size-4" aria-hidden />,
  },
  {
    title: "Moments",
    body: "Save the tracks, timestamps, and moments that hit.",
    icon: <Timer className="size-4" aria-hidden />,
  },
  {
    title: "Listening profile",
    body: "See your listening habits and watch your taste take shape.",
    icon: <Headphones className="size-4" aria-hidden />,
  },
];

function AuthStory({ className }: { className?: string }) {
  return (
    <aside className={cn("relative max-w-lg", className)}>
      <div
        className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-from-rgb)_/_0.18),transparent_70%)] blur-2xl dark:bg-[radial-gradient(circle,rgb(var(--brand-from-rgb)_/_0.22),transparent_70%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-10 bottom-8 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgb(var(--brand-via-rgb)_/_0.12),transparent_70%)] blur-2xl"
        aria-hidden
      />

      <div className="relative">
        <div className="flex items-center gap-3">
          <span
            className="h-px w-8 bg-gradient-to-r from-brand-from to-brand-via"
            aria-hidden
          />
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            Your profile
          </p>
        </div>
        <h2 className="mt-3 text-[2.1rem] font-bold leading-[1.05] tracking-[-0.04em] text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Your home for the music you keep coming back to.
        </h2>

        <ul className="mt-8 space-y-0 divide-y divide-black/8 dark:divide-white/10">
          {PROFILE_FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="flex gap-3.5 py-4 first:pt-1 last:pb-0"
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-900/5 text-brand-from dark:bg-white/8 dark:text-brand-from">
                {feature.icon}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-100">
                  {feature.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {feature.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    if (mode === "signup") {
      if (!confirmPassword) {
        setError("All fields are required");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const user = await loginUser(email, password);
        if (!user?.id) {
          setError("Login succeeded but user ID was not found.");
          return;
        }
      } else {
        const res = await signUpUser(email, password);
        if ("error" in res) {
          setError(res.error);
          return;
        }
      }

      await establishAuthCookie();
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldLabel =
    "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400";
  const fieldInput =
    "input-bends mt-0 h-11 rounded-xl px-3.5 transition-[border-color,box-shadow] duration-bends-fast ease-bends";

  return (
    <div className="glass-bends w-full max-w-md rounded-2xl border border-black/6 p-6 sm:p-8 dark:border-white/10">
      <div className="mb-5 min-h-[4.75rem]">
        <h1 className="text-2xl font-bold tracking-[-0.035em] text-zinc-900 dark:text-zinc-50 sm:text-[1.75rem]">
          {mode === "login" ? "Welcome back" : "Create account"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {mode === "login"
            ? "Pick up your crates and keep digging."
            : "Keep the sets you care about."}
        </p>
      </div>

      <div
        className="mb-7 grid grid-cols-2 gap-1 rounded-full bg-zinc-900/[0.04] p-1 dark:bg-white/[0.06]"
        role="tablist"
        aria-label="Account mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => switchMode("login")}
          className={cn(
            "rounded-full px-3 py-2 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
            mode === "login"
              ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          )}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={cn(
            "rounded-full px-3 py-2 text-sm font-medium transition-[background-color,color,box-shadow] duration-bends-fast ease-bends",
            mode === "signup"
              ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          )}
        >
          Sign up
        </button>
      </div>

      <div className="mb-4 min-h-[2.5rem]">
        {error ? (
          <p
            className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="auth-email" className={fieldLabel}>
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldInput}
            required
          />
        </div>

        <div>
          <label htmlFor="auth-password" className={fieldLabel}>
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldInput}
            required
          />
        </div>

        {/* Always mounted so the card height stays stable across modes. */}
        <div
          className={cn(
            "transition-opacity duration-bends ease-bends",
            mode === "signup"
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          )}
          aria-hidden={mode !== "signup"}
        >
          <label htmlFor="auth-confirm-password" className={fieldLabel}>
            Confirm password
          </label>
          <input
            id="auth-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={fieldInput}
            required={mode === "signup"}
            tabIndex={mode === "signup" ? 0 : -1}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
        >
          {submitting
            ? mode === "login"
              ? "Logging in…"
              : "Creating account…"
            : mode === "login"
              ? "Log in"
              : "Sign up"}
        </button>
      </form>
    </div>
  );
}

function LoginFormFallback() {
  return (
    <div className="glass-bends w-full max-w-md rounded-2xl border border-black/6 p-6 sm:p-8 dark:border-white/10">
      <div className="mb-5 space-y-2">
        <div className="h-7 w-44 animate-pulse rounded bg-black/5 dark:bg-white/10" />
        <div className="h-4 w-56 animate-pulse rounded bg-black/5 dark:bg-white/10" />
      </div>
      <div className="mb-7 h-10 animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-11 animate-pulse rounded-full bg-black/5 dark:bg-white/10" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-0 flex-1 items-center text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-4 py-8 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Desktop only — login locks body scroll on mobile. */}
        <AuthStory className="hidden w-full lg:block" />
        <div className="flex w-full justify-center lg:justify-end">
          <Suspense fallback={<LoginFormFallback />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
