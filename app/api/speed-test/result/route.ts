import { NextResponse } from "next/server";

/**
 * Result persistence endpoint.
 *
 * POST  — saves a completed test result, returns a shareable ID
 * GET   — retrieves a result by ID
 *
 * ── Production implementation ──
 * Replace the in-memory store with a database write:
 *
 *   import { db } from "@/lib/db";             // e.g. Drizzle ORM + Neon Postgres
 *   await db.insert(results).values({ ... });
 *
 * Recommended schema (Postgres):
 *   CREATE TABLE speed_results (
 *     id          TEXT PRIMARY KEY,
 *     download    REAL  NOT NULL,
 *     upload      REAL  NOT NULL,
 *     ping        REAL  NOT NULL,
 *     jitter      REAL  NOT NULL,
 *     ip_hash     TEXT,               -- SHA-256 of IP, never raw IP
 *     isp         TEXT,
 *     country     TEXT,
 *     city        TEXT,
 *     server_id   TEXT,
 *     created_at  TIMESTAMPTZ DEFAULT now(),
 *     shared      BOOLEAN DEFAULT false
 *   );
 *   CREATE INDEX ON speed_results (created_at DESC);
 */

// In-memory store — survives only for the lifetime of this serverless instance
// Replace with a proper DB in production
const store = new Map<string, unknown>();

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Basic validation
    const required = ["id", "download", "upload", "ping", "jitter"];
    for (const key of required) {
      if (body[key] === undefined) {
        return NextResponse.json({ error: `Missing field: ${key}` }, { status: 400 });
      }
    }

    // Sanitise — never store the raw IP
    const result = {
      id:          body.id,
      download:    Number(body.download),
      upload:      Number(body.upload),
      ping:        Number(body.ping),
      jitter:      Number(body.jitter),
      isp:         String(body.isp || "Unknown"),
      country:     String(body.country || ""),
      city:        String(body.city || ""),
      serverId:    String(body.serverId || "sc-us-east-1"),
      serverName:  String(body.serverName || "Default"),
      timestamp:   Date.now(),
      shareUrl:    `https://speedconnect.ai/result/${body.id}`,
    };

    store.set(result.id, result);

    // Evict old entries — keep store ≤ 1000 entries
    if (store.size > 1000) {
      const firstKey = store.keys().next().value as string;
      store.delete(firstKey);
    }

    return NextResponse.json({ ok: true, id: result.id, shareUrl: result.shareUrl }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const result = store.get(id);
  if (!result) return NextResponse.json({ error: "Result not found" }, { status: 404 });

  return NextResponse.json({ result }, {
    headers: { "Cache-Control": "private, max-age=86400" },
  });
}
