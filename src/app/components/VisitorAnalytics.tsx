"use client";

import { useEffect } from "react";
import { trackReturningVisitorIfNeeded } from "@/app/lib/analytics";

/** Boots returning-visitor tracking once per client mount of the app shell. */
export default function VisitorAnalytics() {
  useEffect(() => {
    trackReturningVisitorIfNeeded();
  }, []);

  return null;
}
