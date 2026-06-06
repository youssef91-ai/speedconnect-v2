import { NextResponse } from "next/server";
import dns from "dns/promises";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hostname = searchParams.get("hostname");
  const type = (searchParams.get("type") || "A").toUpperCase();

  if (!hostname) {
    return NextResponse.json({ error: "hostname parameter is required" }, { status: 400 });
  }

  // Basic hostname validation
  const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!hostnameRegex.test(hostname) || hostname.length > 253) {
    return NextResponse.json({ error: "Invalid hostname" }, { status: 400 });
  }

  const startTime = Date.now();

  try {
    let records: unknown[] = [];
    
    switch (type) {
      case "A":
        const aRecords = await dns.resolve4(hostname);
        records = aRecords.map(ip => ({ value: ip, type: "A" }));
        break;
      case "AAAA":
        const aaaaRecords = await dns.resolve6(hostname);
        records = aaaaRecords.map(ip => ({ value: ip, type: "AAAA" }));
        break;
      case "MX":
        const mxRecords = await dns.resolveMx(hostname);
        records = mxRecords.map(r => ({ value: r.exchange, priority: r.priority, type: "MX" }));
        break;
      case "TXT":
        const txtRecords = await dns.resolveTxt(hostname);
        records = txtRecords.map(r => ({ value: r.join(""), type: "TXT" }));
        break;
      case "NS":
        const nsRecords = await dns.resolveNs(hostname);
        records = nsRecords.map(r => ({ value: r, type: "NS" }));
        break;
      case "CNAME":
        const cnameRecords = await dns.resolveCname(hostname);
        records = cnameRecords.map(r => ({ value: r, type: "CNAME" }));
        break;
      case "SOA":
        const soaRecord = await dns.resolveSoa(hostname);
        records = [{ 
          value: soaRecord.nsname, 
          mname: soaRecord.nsname,
          rname: soaRecord.hostmaster,
          serial: soaRecord.serial,
          refresh: soaRecord.refresh,
          retry: soaRecord.retry,
          expire: soaRecord.expire,
          minimum: soaRecord.minttl,
          type: "SOA" 
        }];
        break;
      default:
        return NextResponse.json({ error: `Unsupported record type: ${type}` }, { status: 400 });
    }

    const queryTime = Date.now() - startTime;

    return NextResponse.json({
      hostname,
      type,
      records,
      queryTime,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const queryTime = Date.now() - startTime;
    const err = error as { code?: string; message?: string };
    return NextResponse.json({
      hostname,
      type,
      records: [],
      queryTime,
      error: err.code === "ENOTFOUND" ? "Domain not found" : err.message || "DNS lookup failed",
      timestamp: new Date().toISOString(),
    });
  }
}
