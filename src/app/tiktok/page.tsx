"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getVisitorId,
  trackEventWhenReady,
} from "@/app/lib/analytics";

/**
 * Campaign landing: braindance.live/tiktok → home with src=tiktok,
 * and a Umami event so TikTok traffic is visible in analytics.
 */
export default function TikTokLandingPage() {
  const router = useRouter();

  useEffect(() => {
    trackEventWhenReady("referral_landing", {
      source: "tiktok",
      visitor_id: getVisitorId(),
    });
    router.replace("/?src=tiktok");
  }, [router]);

  return (
    <main className="flex min-h-[40vh] items-center justify-center px-4 text-sm text-zinc-500">
      Redirecting…
    </main>
  );
}
