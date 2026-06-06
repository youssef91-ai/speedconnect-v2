import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const startTime = Date.now();
  
  try {
    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ error: "No body" }, { status: 400 });
    
    let bytesReceived = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesReceived += value.length;
    }
    
    const duration = (Date.now() - startTime) / 1000;
    
    return NextResponse.json({
      bytesReceived,
      duration,
      speedMbps: (bytesReceived * 8) / (duration * 1_000_000),
    }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
