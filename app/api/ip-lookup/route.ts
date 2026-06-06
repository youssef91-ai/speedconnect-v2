import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ip = searchParams.get("ip");

  if (!ip) return NextResponse.json({ error: "ip parameter required" }, { status: 400 });

  // Validate IP format
  const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6 = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
  if (!ipv4.test(ip) && !ipv6.test(ip)) {
    return NextResponse.json({ error: "Invalid IP address format" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,mobile,proxy,hosting,query`,
      { next: { revalidate: 3600 } }
    );
    const data = await res.json();
    
    if (data.status !== "success") {
      return NextResponse.json({ error: data.message || "Lookup failed" }, { status: 404 });
    }

    return NextResponse.json({
      ip: data.query,
      isp: data.isp,
      org: data.org,
      as: data.as,
      country: data.country,
      countryCode: data.countryCode,
      region: data.regionName,
      regionCode: data.region,
      city: data.city,
      zip: data.zip,
      lat: data.lat,
      lon: data.lon,
      timezone: data.timezone,
      mobile: data.mobile,
      proxy: data.proxy,
      hosting: data.hosting,
    });
  } catch {
    return NextResponse.json({ error: "Lookup service unavailable" }, { status: 503 });
  }
}
