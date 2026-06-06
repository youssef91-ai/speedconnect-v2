import { NextResponse } from "next/server";

export async function GET() {
  const start = Date.now();
  return NextResponse.json({ 
    pong: true, 
    serverTime: start,
    timestamp: Date.now() 
  }, {
    headers: {
      "Cache-Control": "no-store, no-cache",
      "Pragma": "no-cache",
    }
  });
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Cache-Control": "no-store, no-cache",
      "X-Ping-Time": Date.now().toString(),
    },
  });
}
