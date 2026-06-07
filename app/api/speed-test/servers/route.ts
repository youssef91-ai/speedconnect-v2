import { NextResponse } from "next/server";

/**
 * Returns the list of available test servers.
 *
 * In production, replace this static list with:
 * - A database query (Postgres/Supabase) for dynamically registered servers
 * - Health-check filtering (only return servers that responded within 500ms)
 * - Geographic sorting using Haversine distance from the user's IP location
 *
 * Each server object mirrors the Ookla server list schema for compatibility.
 */

export type TestServer = {
  id: string;
  name: string;
  location: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  host: string;         // base URL for download/upload/ping endpoints
  provider: string;
  tier: "primary" | "secondary";
};

const SERVERS: TestServer[] = [
  {
    id: "sc-us-east-1",
    name: "New York",
    location: "New York, USA",
    country: "United States",
    countryCode: "US",
    lat: 40.7128,
    lon: -74.006,
    host: "https://speedconnect.ai",   // self — same origin
    provider: "SpeedConnect",
    tier: "primary",
  },
  {
    id: "sc-eu-west-1",
    name: "London",
    location: "London, UK",
    country: "United Kingdom",
    countryCode: "GB",
    lat: 51.5074,
    lon: -0.1278,
    host: "https://eu.speedconnect.ai",  // requires separate deployment
    provider: "SpeedConnect",
    tier: "primary",
  },
  {
    id: "sc-ap-southeast-1",
    name: "Singapore",
    location: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    lat: 1.3521,
    lon: 103.8198,
    host: "https://sg.speedconnect.ai",
    provider: "SpeedConnect",
    tier: "primary",
  },
  {
    id: "sc-us-west-1",
    name: "Los Angeles",
    location: "Los Angeles, USA",
    country: "United States",
    countryCode: "US",
    lat: 34.0522,
    lon: -118.2437,
    host: "https://usw.speedconnect.ai",
    provider: "SpeedConnect",
    tier: "secondary",
  },
  {
    id: "sc-eu-central-1",
    name: "Frankfurt",
    location: "Frankfurt, Germany",
    country: "Germany",
    countryCode: "DE",
    lat: 50.1109,
    lon: 8.6821,
    host: "https://de.speedconnect.ai",
    provider: "SpeedConnect",
    tier: "secondary",
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") || "0");
  const lon = parseFloat(searchParams.get("lon") || "0");

  let servers = [...SERVERS];

  // Sort by geographic distance if coordinates provided
  if (lat !== 0 || lon !== 0) {
    servers = servers.sort((a, b) => haversine(lat, lon, a.lat, a.lon) - haversine(lat, lon, b.lat, b.lon));
  }

  return NextResponse.json({ servers }, {
    headers: {
      "Cache-Control": "public, max-age=300",  // 5-minute cache — server list rarely changes
    },
  });
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number) { return (deg * Math.PI) / 180; }
