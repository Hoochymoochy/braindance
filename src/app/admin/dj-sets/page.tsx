"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { adminFetch } from "@/app/lib/shop/admin-client";

type AddResult = {
  video?: {
    video_id?: string;
    title?: string;
    channel?: string;
  };
  stored_total?: number;
  youtube_tracklists_upserted?: number;
  error?: string;
};

function AddDjSetForm() {
  const searchParams = useSearchParams();
  const [videoLink, setVideoLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AddResult | null>(null);

  useEffect(() => {
    const fromQuery =
      searchParams.get("video_link") ??
      searchParams.get("url") ??
      searchParams.get("v") ??
      "";
    if (fromQuery.trim()) setVideoLink(fromQuery.trim());
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const link = videoLink.trim();
    if (!link) {
      setError("Paste a YouTube link or video id.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminFetch("/api/admin/dj-sets/add", {
        method: "POST",
        body: JSON.stringify({ video_link: link }),
      });
      const text = await res.text();
      let data: AddResult & { error?: string } = {};
      try {
        data = text ? (JSON.parse(text) as AddResult & { error?: string }) : {};
      } catch {
        setError(
          `Add failed (${res.status}): server returned a non-JSON response. Try again, or check BACKEND_URL.`
        );
        return;
      }
      if (!res.ok) {
        setError(data.error || `Add failed (${res.status})`);
        return;
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const videoId = result?.video?.video_id;

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Add DJ set
      </h2>
      <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
        Paste a YouTube watch URL, youtu.be link, Shorts link, or raw video id.
        This runs the same ingest as the backend{" "}
        <code className="text-xs">POST /dj-sets/add</code>.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="dj-set-link"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500"
          >
            YouTube link
          </label>
          <input
            id="dj-set-link"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://www.youtube.com/watch?v=…"
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
            className="input-bends h-11 rounded-xl px-3.5"
            required
          />
        </div>

        {error ? (
          <p
            className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
        >
          {submitting ? "Adding set…" : "Add to catalog"}
        </button>
      </form>

      {result && videoId ? (
        <div className="mt-8 rounded-2xl border border-black/8 p-4 dark:border-white/10">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Added
          </p>
          <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
            {result.video?.title || videoId}
          </p>
          {result.video?.channel ? (
            <p className="mt-0.5 text-xs text-zinc-500">{result.video.channel}</p>
          ) : null}
          <p className="mt-3 text-xs text-zinc-500">
            Tracklists upserted: {result.youtube_tracklists_upserted ?? 0}
          </p>
          <Link
            href={`/stream/${videoId}`}
            className="mt-4 inline-flex text-sm font-medium text-brand-via hover:underline"
          >
            Open stream →
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminDjSetsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-zinc-500">Loading…</p>}
    >
      <AddDjSetForm />
    </Suspense>
  );
}
