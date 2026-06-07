import { NextResponse } from "next/server";

/**
 * Download speed test endpoint.
 *
 * Streams pseudo-random binary data of a requested size.
 * Data is pre-seeded to avoid compressible patterns (gzip would inflate results).
 *
 * Infrastructure note:
 * For accurate results this endpoint must run close to the user.
 * Deploy to Vercel Edge Functions per region, or use Cloudflare Workers
 * with R2 pre-generated test blobs of 1 MB, 10 MB, 25 MB, 100 MB.
 *
 * Sizes supported: 1_000_000 (1 MB) up to 100_000_000 (100 MB)
 * The client requests 25 MB per parallel worker × 4 workers = 100 MB window.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedSize = parseInt(searchParams.get("size") || "25000000");
  const size = Math.max(1_000_000, Math.min(requestedSize, 100_000_000));

  // Stream in 64 KB chunks — avoids allocating the full buffer in memory
  const CHUNK = 65_536; // 64 KB
  let sent = 0;

  const stream = new ReadableStream({
    pull(controller) {
      if (sent >= size) {
        controller.close();
        return;
      }
      const chunkSize = Math.min(CHUNK, size - sent);
      const buf = new Uint8Array(chunkSize);
      // Fill with non-compressible pseudo-random data using an LCG
      // (fast, avoids crypto overhead, produces incompressible byte distribution)
      let seed = (sent ^ 0xdeadbeef) >>> 0;
      for (let i = 0; i < chunkSize; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        buf[i] = seed & 0xff;
      }
      controller.enqueue(buf);
      sent += chunkSize;
    },
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": size.toString(),
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
      // Tell clients the payload is intentionally non-compressible
      "Content-Encoding": "identity",
      "X-Test-Size": size.toString(),
      "X-Server-Time": Date.now().toString(),
    },
  });
}
