"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getVisitorId,
  trackEventWhenReady,
} from "@/app/lib/analytics";

/**
 * Campaign landing: braindance.live/youtube → home with src=youtube,
 * and a Umami event so YouTube traffic is visible in analytics.
 */
export default function YouTubeLandingPage() {
  const router = useRouter();

  useEffect(() => {
    trackEventWhenReady("referral_landing", {
      source: "youtube",
      visitor_id: getVisitorId(),
    });
    router.replace("/?src=youtube");
  }, [router]);

  return (
    <main className="flex min-h-[40vh] items-center justify-center px-4 text-sm text-zinc-500">
      Redirecting…
    </main>
  );
}
