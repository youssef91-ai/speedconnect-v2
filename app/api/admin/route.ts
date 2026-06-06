import { NextResponse } from "next/server";

// Demo stats endpoint — replace with real DB queries in production
export async function GET() {
  const now = Date.now();

  const trafficData = Array.from({ length: 30 }, (_, i) => ({
    date: new Date(now - (29 - i) * 86_400_000).toISOString().slice(0, 10),
    tests: Math.floor(Math.random() * 2000) + 500,
    visitors: Math.floor(Math.random() * 3000) + 1000,
  }));

  const speedData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, "0")}:00`,
    avgDownload: Math.floor(Math.random() * 100) + 50,
    avgUpload: Math.floor(Math.random() * 40) + 20,
    avgPing: Math.floor(Math.random() * 30) + 10,
  }));

  const recentTests = Array.from({ length: 20 }, (_, i) => ({
    id: `test_${now - i * 60000}`,
    ip: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.x.x`,
    location: ["New York, US", "London, UK", "Tokyo, JP", "Sydney, AU", "Paris, FR"][i % 5],
    download: Math.floor(Math.random() * 500) + 20,
    upload: Math.floor(Math.random() * 200) + 10,
    ping: Math.floor(Math.random() * 100) + 5,
    timestamp: new Date(now - i * 60000).toISOString(),
  }));

  return NextResponse.json({
    summary: {
      testsToday: 12847,
      visitorsToday: 24391,
      avgDownload: 127,
      avgPing: 23,
    },
    trafficData,
    speedData,
    recentTests,
  });
}
