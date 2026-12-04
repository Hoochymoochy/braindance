"use client";

import { useState } from "react";
import { SetsSearchField } from "@/app/components/dj-sets/SetsSearchField";

export default function OrbitPage() {
  const [query, setQuery] = useState("");

  return (
    <div className="relative flex min-h-svh flex-col overflow-x-clip text-zinc-900">
      <section
        id="orbit-hero"
        className="relative flex min-h-lvh items-center overflow-x-hidden"
      >
        <div className="relative z-10 w-full py-16 pl-[max(1rem,calc((100vw-80rem)/2+1rem))] pr-4 md:py-20">
          <h1 className="max-w-full text-[clamp(2.85rem,calc((100vw-2rem)/7.6),7rem)] font-bold leading-[0.9] tracking-[-0.045em] text-zinc-900">
            <span
              className="motion-enter block"
              style={{ animationDelay: "40ms" }}
            >
              Find your atmosphere
            </span>
            <span
              className="motion-enter mt-[0.12em] block text-gradient-bends"
              style={{ animationDelay: "110ms" }}
            >
              match your mood.
            </span>
          </h1>

          <div
            className="motion-enter mt-10 w-full max-w-2xl md:mt-14"
            style={{ animationDelay: "180ms" }}
          >
            <SetsSearchField
              value={query}
              onChange={setQuery}
              onClear={() => setQuery("")}
              label="Describe your mood"
              placeholder="How are you feeling?"
              className="max-w-2xl [&_input]:h-14 [&_input]:pl-5 [&_input]:pr-12 [&_input]:text-base md:[&_input]:h-16 md:[&_input]:pl-12 md:[&_input]:text-lg [&_svg]:h-5 [&_svg]:w-5 md:[&_svg]:left-4"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
