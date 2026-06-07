import { NextResponse } from "next/server";

// Minimal HEAD/GET endpoint — returns in <1ms server processing time.
// Client measures round-trip with performance.now().
export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Server-Time": Date.now().toString(),
      "X-Robots-Tag": "noindex",
    },
  });
}

export async function GET() {
  // Minimal JSON so the response body doesn't inflate RTT measurement
  return new NextResponse(JSON.stringify({ t: Date.now() }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Server-Time": Date.now().toString(),
    },
  });
}
