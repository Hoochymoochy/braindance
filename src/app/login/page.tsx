"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser } from "@/app/lib/auth/login";
import { signUpUser } from "@/app/lib/auth/sign-up";
import { establishAuthCookie } from "@/app/lib/auth/establishAuthCookie";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";

function AuthStory({ className }: { className?: string }) {
  return (
    <aside className={cn("max-w-md", className)}>
      <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Braindance
      </p>
      <h2 className="mt-3 text-3xl font-bold leading-[1.05] tracking-[-0.04em] text-zinc-900 dark:text-zinc-100 sm:text-4xl">
        Stream DJ sets.
        <span className="mt-1 block text-gradient-bends">
          Discover new mixes.
        </span>
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
        Fresh mixes and classics in one place. Browse the catalog, pick a set,
        and stay in the pocket.
      </p>

      <div className="mt-8 space-y-5 border-t border-black/10 pt-8 dark:border-white/10">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Your profile
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Home base for the music you keep coming back to.
          </p>
        </div>
        <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Crates
            </span>
            <span className="mt-0.5 block">
              Save sets into collections you can revisit anytime.
            </span>
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Moments
            </span>
            <span className="mt-0.5 block">
              Mark the tracks and timestamps that hit.
            </span>
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Listening profile
            </span>
            <span className="mt-0.5 block">
              See how you listen as your taste takes shape.
            </span>
          </li>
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

  return (
    <div className="glass-bends w-full max-w-md rounded-2xl p-6 transition duration-300 sm:p-8">
      <div className="mb-5 flex rounded-xl border border-black/10 p-1 dark:border-brand-from/20 sm:mb-6">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={cn(
            "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-bends-fast ease-bends",
            mode === "login"
              ? "bg-brand-to/80 text-white"
              : "text-zinc-600 hover:text-brand-from dark:text-zinc-300"
          )}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          className={cn(
            "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-bends-fast ease-bends",
            mode === "signup"
              ? "bg-brand-to/80 text-white"
              : "text-zinc-600 hover:text-brand-from dark:text-zinc-300"
          )}
        >
          Sign up
        </button>
      </div>

      <h1 className="text-center text-2xl font-bold text-gradient-bends sm:text-3xl">
        {mode === "login" ? "Welcome back" : "Create account"}
      </h1>
      <p className="mb-5 mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400 sm:mb-6">
        {mode === "login"
          ? "Pick up your crates and keep digging."
          : "Keep the sets you care about."}
      </p>

      {error ? (
        <p className="mb-4 text-center text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div>
          <label
            htmlFor="auth-email"
            className="block text-base font-medium text-brand-from/95 sm:text-lg"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-bends mt-1"
            required
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-base font-medium text-brand-from/95 sm:text-lg"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-bends mt-1"
            required
          />
        </div>

        {mode === "signup" ? (
          <div>
            <label
              htmlFor="auth-confirm-password"
              className="block text-base font-medium text-brand-from/95 sm:text-lg"
            >
              Confirm password
            </label>
            <input
              id="auth-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-bends mt-1"
              required
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl border border-brand-to/50 bg-brand-to/80 px-4 py-2 font-semibold text-white transition duration-300 hover:bg-brand-via/75 disabled:cursor-not-allowed disabled:opacity-60"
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
    <div className="glass-bends w-full max-w-md rounded-2xl p-6 sm:p-8">
      <div className="mb-5 h-10 animate-pulse rounded-xl bg-black/5 dark:bg-white/10 sm:mb-6" />
      <div className="mx-auto mb-5 h-8 w-48 animate-pulse rounded bg-black/5 dark:bg-white/10 sm:mb-6 sm:h-9" />
      <div className="space-y-4 sm:space-y-6">
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-16 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
        <div className="h-10 animate-pulse rounded-xl bg-black/5 dark:bg-white/10" />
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
