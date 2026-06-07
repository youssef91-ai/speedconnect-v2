import { NextResponse } from "next/server";

/**
 * Upload speed test endpoint.
 *
 * Reads the request body and discards it — we only care about throughput,
 * not the content. Returns confirmed byte count + server-measured duration.
 *
 * Infrastructure note:
 * The server-side timer here measures SERVER receive time, not round-trip.
 * The client also independently measures end-to-end RTT with performance.now().
 * We return both so the client can use the more conservative of the two.
 *
 * Vercel default body limit is 4.5 MB on Hobby, unlimited on Pro Edge Functions.
 * For large uploads configure `export const runtime = 'edge'` and increase
 * the body limit in next.config.ts (serverActions.bodySizeLimit).
 */
export const runtime = "nodejs"; // Use Node.js runtime for better streaming support

export async function POST(request: Request) {
  const serverStart = performance.now();

  try {
    const reader = request.body?.getReader();
    if (!reader) {
      return NextResponse.json({ error: "No request body" }, { status: 400 });
    }

    let bytesReceived = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesReceived += value.length;
    }

    const serverDurationMs = performance.now() - serverStart;
    const serverDurationSec = serverDurationMs / 1000;
    const serverMbps = serverDurationSec > 0
      ? (bytesReceived * 8) / (serverDurationSec * 1_000_000)
      : 0;

    return NextResponse.json({
      ok: true,
      bytesReceived,
      serverDurationMs: Math.round(serverDurationMs),
      serverMbps: Math.round(serverMbps * 100) / 100,
      serverTime: Date.now(),
    }, {
      headers: {
        "Cache-Control": "no-store",
        "X-Server-Time": Date.now().toString(),
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Allow preflight for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "https://speedconnect.ai",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
