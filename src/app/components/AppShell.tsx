"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import AuthSessionSync from "@/app/components/AuthSessionSync";
import BraindanceBrandLink from "@/app/components/BraindanceBrandLink";
import OrbitNavLink from "@/app/components/OrbitNavLink";
import {
  HomeSearchProvider,
  scrollToCurrentDjSets,
  useHomeSearch,
} from "@/app/components/dj-sets/HomeSearchContext";
import { SetsSearchField } from "@/app/components/dj-sets/SetsSearchField";
import { RandomSetButton } from "@/app/components/dj-sets/RandomSetButton";
import { useLockBodyScroll } from "@/app/lib/hooks/useLockBodyScroll";
import {
  homeHeaderChromeClass,
  useHomeHeaderSolid,
} from "@/app/lib/hooks/useHomeHeaderSolid";
import { cn } from "@/lib/utils";

function isProfilePath(pathname: string): boolean {
  return pathname === "/profile" || pathname.startsWith("/profile/");
}

function isOrbitPath(pathname: string): boolean {
  return pathname === "/orbit" || pathname.startsWith("/orbit/");
}

/** Public stream watch page (`/stream/:id`), not photo-upload etc. */
function isStreamWatchPath(pathname: string): boolean {
  return /^\/stream\/[^/]+\/?$/.test(pathname);
}

function MobileHeader({
  isHome,
  isStreamWatch,
}: {
  isHome: boolean;
  isStreamWatch: boolean;
}) {
  const { query, setQuery } = useHomeSearch();
  const solid = useHomeHeaderSolid();

  return (
    <header
      className={cn(homeHeaderChromeClass(solid), "md:hidden")}
      role="banner"
      data-header-solid={solid ? "true" : "false"}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <BraindanceBrandLink variant="icon" className="size-11" />
        {isHome ? (
          <SetsSearchField
            value={query}
            onChange={setQuery}
            onClear={() => setQuery("")}
            onSubmit={scrollToCurrentDjSets}
            className="max-w-none flex-1"
          />
        ) : isStreamWatch ? (
          <div className="flex min-w-0 flex-1 justify-center">
            <RandomSetButton size="header" />
          </div>
        ) : (
          <div className="min-w-0 flex-1" aria-hidden />
        )}
        <OrbitNavLink placement="mobile" className="size-11" />
      </div>
    </header>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isProfile = isProfilePath(pathname);
  const isOrbit = isOrbitPath(pathname);
  const isHome = pathname === "/";
  const isLogin = pathname === "/login";
  const isStreamWatch = isStreamWatchPath(pathname);
  const isFullBleedHero = isHome || isOrbit;

  // Match header chrome breakpoint (`md` = 768px), not `lg`.
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Stream + login: lock page scroll on mobile; tracklist scrolls inside itself.
  useLockBodyScroll((isStreamWatch || isLogin) && isMobileViewport);

  return (
    <HomeSearchProvider>
      <AuthSessionSync />
      <Header />
      <MobileHeader isHome={isHome} isStreamWatch={isStreamWatch} />
      <main
        className={cn(
          isLogin ? "flex h-svh flex-col overflow-hidden" : "min-h-svh",
          isFullBleedHero
            ? "pt-0"
            : isStreamWatch
              ? "pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px))]"
              : "pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px)+1.25rem)] md:pt-[calc(var(--nav-header-h)+env(safe-area-inset-top,0px))]",
          isProfile || isStreamWatch || isOrbit
            ? "pb-[env(safe-area-inset-bottom,0px)]"
            : "pb-[env(safe-area-inset-bottom,0px)] md:pb-[calc(var(--nav-footer-h)+env(safe-area-inset-bottom,0px))]",
          isStreamWatch &&
            "max-md:overflow-x-hidden max-md:overscroll-none"
        )}
      >
        {children}
      </main>
      {isProfile || isStreamWatch || isOrbit ? null : <Footer />}
    </HomeSearchProvider>
  );
}
