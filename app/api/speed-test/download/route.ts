import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const size = Math.min(parseInt(searchParams.get("size") || "10000000"), 50000000);

  const data = new Uint8Array(size);
  for (let i = 0; i < Math.min(size, 65536); i++) data[i] = Math.floor(Math.random() * 256);
  for (let i = 65536; i < size; i++) data[i] = (i * 37 + 13) & 0xFF;

  return new NextResponse(data.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": size.toString(),
      "Cache-Control": "no-store, no-cache",
    },
  });
}
