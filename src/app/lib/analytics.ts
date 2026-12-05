export type AnalyticsProps = Record<
  string,
  string | number | boolean | undefined | null
>;

type UmamiClient = {
  track: (event: string, data?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    umami?: UmamiClient;
  }
}

const VISITOR_ID_KEY = "bd_visitor_id";
const LAST_VISIT_KEY = "bd_last_visit_at";
const VISIT_SESSION_KEY = "bd_visit_session";
/** Window used to classify a later session as a return visit. */
export const RETURNING_VISITOR_WINDOW_MS = 6 * 60 * 60 * 1000;

/** Strip null/undefined so Umami only receives real metadata. */
function compactProps(
  data?: AnalyticsProps
): Record<string, string | number | boolean> | undefined {
  if (!data) return undefined;
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function newVisitorId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Stable anonymous id in localStorage so returns can be correlated in Umami. */
export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.length > 0) return existing;
    const id = newVisitorId();
    localStorage.setItem(VISITOR_ID_KEY, id);
    return id;
  } catch {
    return newVisitorId();
  }
}

/**
 * Fire a custom Umami event. Safe no-op when:
 * - running on the server
 * - Umami script is blocked / not loaded
 * - track throws
 */
export function trackEvent(name: string, data?: AnalyticsProps): void {
  if (typeof window === "undefined") return;
  try {
    const track = window.umami?.track;
    if (typeof track !== "function") return;
    const props = compactProps(data);
    if (props) track(name, props);
    else track(name);
  } catch {
    /* analytics must never break the app */
  }
}

/** Retry briefly while the Umami script boots (e.g. referral redirects). */
export function trackEventWhenReady(
  name: string,
  data?: AnalyticsProps,
  attempts = 24
): void {
  if (typeof window === "undefined") return;
  if (typeof window.umami?.track === "function") {
    trackEvent(name, data);
    return;
  }
  if (attempts <= 0) return;
  window.setTimeout(() => trackEventWhenReady(name, data, attempts - 1), 250);
}

/**
 * Once per browser tab session: if this device visited before and the gap is
 * within 6 hours, fire `returning_visitor` with `visitor_id` for Umami.
 */
export function trackReturningVisitorIfNeeded(): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(VISIT_SESSION_KEY)) return;
    sessionStorage.setItem(VISIT_SESSION_KEY, "1");

    const visitorId = getVisitorId();
    const rawLast = localStorage.getItem(LAST_VISIT_KEY);
    const now = Date.now();

    if (rawLast) {
      const last = Number(rawLast);
      if (Number.isFinite(last) && last > 0) {
        const gapMs = now - last;
        if (gapMs > 0 && gapMs <= RETURNING_VISITOR_WINDOW_MS) {
          trackEventWhenReady("returning_visitor", {
            visitor_id: visitorId,
            hours_since: Math.round((gapMs / (60 * 60 * 1000)) * 100) / 100,
          });
        }
      }
    }

    localStorage.setItem(LAST_VISIT_KEY, String(now));
  } catch {
    /* analytics must never break the app */
  }
}

/** Shared set identity fields used across most events. */
export type SetAnalyticsMeta = {
  set_id: string;
  set_title: string;
  artist: string;
};

export function setMeta(input: {
  set_id?: string | null;
  set_title?: string | null;
  artist?: string | null;
}): Partial<SetAnalyticsMeta> {
  return {
    set_id: input.set_id || undefined,
    set_title: input.set_title || undefined,
    artist: input.artist || undefined,
  };
}
