"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Orbit } from "lucide-react";
import { trackEvent } from "@/app/lib/analytics";
import { cn } from "@/lib/utils";

type OrbitNavLinkProps = {
  className?: string;
  /** Umami metadata: where the control lives. */
  placement?: "header" | "mobile";
};

function isOrbitPath(pathname: string): boolean {
  return pathname === "/orbit" || pathname.startsWith("/orbit/");
}

export default function OrbitNavLink({
  className,
  placement,
}: OrbitNavLinkProps) {
  const pathname = usePathname();
  const isActive = isOrbitPath(pathname);

  return (
    <Link
      href="/orbit"
      aria-label="Orbit"
      aria-current={isActive ? "page" : undefined}
      title="Orbit"
      onClick={() => {
        trackEvent("orbit_clicked", { placement });
      }}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center transition-colors duration-bends-fast ease-bends",
        isActive
          ? "text-zinc-900 dark:text-brand-from"
          : "text-zinc-400 hover:text-zinc-700 dark:hover:text-brand-from",
        className
      )}
    >
      <Orbit
        className="h-6 w-6"
        fill={isActive ? "currentColor" : "none"}
        aria-hidden
      />
    </Link>
  );
}
