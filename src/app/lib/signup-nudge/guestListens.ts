/** Soft signup nudge after a guest has actually listened to a few sets. */

export const GUEST_LISTEN_THRESHOLD = 3;
export const GUEST_LISTEN_EVENT = "bd:guest-listen";

const SETS_KEY = "bd_guest_listened_sets";
const DISMISSED_KEY = "bd_signup_nudge_dismissed";

function readSetIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && id.length > 0);
  } catch {
    return [];
  }
}

function writeSetIds(ids: string[]): void {
  try {
    localStorage.setItem(SETS_KEY, JSON.stringify(ids.slice(0, 40)));
  } catch {
    /* private mode / quota — ignore */
  }
}

export function getGuestListenedSetCount(): number {
  return readSetIds().length;
}

export function isSignupNudgeDismissed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissSignupNudge(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    /* ignore */
  }
}

/**
 * Record a meaningful listen for a guest (unique set ids).
 * Returns true when this call crosses the signup-nudge threshold.
 */
export function recordGuestSetListen(videoId: string): boolean {
  if (typeof window === "undefined") return false;
  const id = videoId.trim();
  if (!id) return false;

  const before = readSetIds();
  if (before.includes(id)) return false;

  const after = [...before, id];
  writeSetIds(after);

  const crossed =
    before.length < GUEST_LISTEN_THRESHOLD &&
    after.length >= GUEST_LISTEN_THRESHOLD;

  try {
    window.dispatchEvent(
      new CustomEvent(GUEST_LISTEN_EVENT, {
        detail: { count: after.length, crossed },
      })
    );
  } catch {
    /* ignore */
  }

  return crossed;
}

export function shouldOfferSignupNudge(): boolean {
  return (
    !isSignupNudgeDismissed() &&
    getGuestListenedSetCount() >= GUEST_LISTEN_THRESHOLD
  );
}
