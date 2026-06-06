import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Get the client IP from headers
    const forwarded = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const cfIp = request.headers.get("cf-connecting-ip");
    
    const ip = cfIp || (forwarded ? forwarded.split(",")[0].trim() : null) || realIp || "unknown";

    // Use ip-api.com for geolocation (free, no key required)
    let geoData = {
      ip,
      isp: "Unknown ISP",
      country: "Unknown",
      countryCode: "??",
      city: "Unknown",
      region: "Unknown",
      lat: 0,
      lon: 0,
      timezone: "Unknown",
      org: "Unknown",
    };

    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,lat,lon,timezone,isp,org,as,query`, {
        headers: { "User-Agent": "SpeedConnect.ai/1.0" },
        next: { revalidate: 3600 }
      });
      
      if (geoRes.ok) {
        const geo = await geoRes.json();
        if (geo.status === "success") {
          geoData = {
            ip: geo.query || ip,
            isp: geo.isp || "Unknown ISP",
            country: geo.country || "Unknown",
            countryCode: geo.countryCode || "??",
            city: geo.city || "Unknown",
            region: geo.regionName || "Unknown",
            lat: geo.lat || 0,
            lon: geo.lon || 0,
            timezone: geo.timezone || "Unknown",
            org: geo.org || geo.as || "Unknown",
          };
        }
      }
    } catch {
      // Fallback to basic info if geo lookup fails
    }

    return NextResponse.json(geoData, {
      headers: {
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to retrieve IP information" },
      { status: 500 }
    );
  }
}
