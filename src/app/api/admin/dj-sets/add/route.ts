import { NextRequest, NextResponse } from "next/server";
import {
  AdminAuthError,
  requireAdminFromRequest,
} from "@/app/lib/shop/admin-auth";
import {
  classifyBackendError,
  fetchJsonWithTimeout,
  getBackupBackendUrl,
  getPrimaryBackendUrl,
} from "@/app/lib/backend/http";
import { routeError, routeLog } from "@/app/lib/routeLog";

export const runtime = "nodejs";
/** Ingest can exceed the default serverless cap while pulling comments. */
export const maxDuration = 60;

const LOG = "api/admin/dj-sets/add";
/** Manual ingest can pull comments + metadata; allow a long wait. */
const INGEST_TIMEOUT_MS = 90_000;

/**
 * Admin-only proxy → backend POST /dj-sets/add.
 * Body: { "video_link": "https://www.youtube.com/watch?v=..." }
 */
export async function POST(request: NextRequest) {
  routeLog(LOG, "POST /api/admin/dj-sets/add", { incomingUrl: request.url });

  try {
    await requireAdminFromRequest(request);

    const body = (await request.json()) as { video_link?: string; url?: string };
    const raw = (body.video_link ?? body.url ?? "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "Provide a YouTube video_link" },
        { status: 400 }
      );
    }

    const primary = getPrimaryBackendUrl();
    const backup = getBackupBackendUrl(LOG);
    // Prefer query param — backend accepts it, and avoids body/content-type quirks.
    const path = `/dj-sets/add?video_link=${encodeURIComponent(raw)}`;

    const tryPost = async (base: string) =>
      fetchJsonWithTimeout(`${base}${path}`, INGEST_TIMEOUT_MS, LOG, {
        method: "POST",
        revalidateSeconds: false,
      });

    let data: unknown;
    try {
      data = await tryPost(primary);
    } catch (e) {
      if (!backup) throw e;
      routeLog(LOG, "primary failed, trying backup", {
        error: classifyBackendError(e),
      });
      data = await tryPost(backup);
    }

    const videoId = (data as { video?: { video_id?: string } })?.video
      ?.video_id;
    routeLog(LOG, "POST OK", { videoId });
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    const detail = classifyBackendError(error);
    routeError(LOG, `POST failed: ${detail}`, error);
    return NextResponse.json({ error: detail }, { status: 502 });
  }
}
