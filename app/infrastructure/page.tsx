import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Speed Test Infrastructure",
  description: "Technical documentation on how SpeedConnect.ai measures internet speed and what server infrastructure is required for accurate results.",
  robots: { index: true, follow: true },
};

export default function InfrastructurePage() {
  return (
    <div className="min-h-screen px-4 py-20">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-5 text-[11px] font-semibold tracking-widest uppercase stat-badge">
            Engineering Docs
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Speed Test Infrastructure
          </h1>
          <p className="text-[var(--text-secondary)] text-lg leading-relaxed max-w-2xl">
            How SpeedConnect.ai measures internet speed accurately, what server infrastructure
            is required, and how to replicate or extend the system.
          </p>
        </div>

        <div className="space-y-6">

          {/* Why infrastructure matters */}
          <InfraCard title="Why infrastructure determines accuracy" accent="#6366f1">
            <p>
              A speed test is only as accurate as its infrastructure. The single biggest
              source of error in most consumer speed tests is not the algorithm — it is the
              physical distance and network path between the user and the test server.
            </p>
            <p className="mt-3">
              Every millisecond of added latency between client and server reduces observed
              TCP throughput due to the TCP congestion window. On a 50ms RTT path, a single
              TCP connection cannot exceed ~100 Mbps regardless of your actual link capacity.
              This is why SpeedConnect uses multiple parallel connections and selects the
              geographically closest server.
            </p>
          </InfraCard>

          {/* Architecture diagram */}
          <InfraCard title="System architecture" accent="#22d3ee">
            <pre className="font-mono text-xs leading-relaxed text-[var(--text-secondary)] overflow-x-auto whitespace-pre">{`
User Browser                    SpeedConnect Infrastructure
─────────────────────           ──────────────────────────────────────────
                                
  ┌─────────────┐               ┌──────────────────────────────────────┐
  │             │  1. IP Lookup │  API Layer (Next.js Edge Runtime)    │
  │  Client JS  │──────────────▶│  /api/ip-info    → ip-api.com / GeoIP│
  │  useSpeed   │               │  /api/ip-lookup  → ip-api.com        │
  │  Test hook  │               │  /api/dns-lookup → Node.js dns stdlib│
  │             │  2. Server    │  /api/speed-test/servers → static DB │
  │             │◀─────────────│  (sorted by haversine distance)      │
  │             │  selection    └──────────────────────────────────────┘
  │             │
  │             │               ┌──────────────────────────────────────┐
  │             │  3. Ping ×12  │  Measurement Servers (per region)    │
  │             │──────────────▶│                                      │
  │  HEAD req   │◀─────────────│  /api/ping-test                      │
  │  timing     │  HEAD 204     │  • Returns in <0.5ms server CPU time │
  │             │               │  • X-Server-Time header              │
  │             │  4. Download  │                                      │
  │             │──────────────▶│  /api/speed-test/download            │
  │  ReadableS  │◀─────────────│  • Streams LCG pseudo-random bytes   │
  │  tream read │  binary data  │  • 25 MB per request                 │
  │  × 4 workers│               │  • Content-Encoding: identity        │
  │             │               │    (no gzip — would inflate results) │
  │             │  5. Upload    │                                      │
  │             │──────────────▶│  /api/speed-test/upload              │
  │  POST body  │◀─────────────│  • Discards body, measures receive   │
  │  × 3 workers│  JSON metrics │    throughput server-side            │
  │             │               │  • Returns serverMbps for cross-check│
  └─────────────┘               └──────────────────────────────────────┘
                                          │
                                          │ 6. Persist result
                                          ▼
                                ┌──────────────────────────────────────┐
                                │  Database (Postgres / Neon)          │
                                │  Table: speed_results                │
                                │  • id, download, upload, ping,       │
                                │    jitter, ip_hash, isp, country,    │
                                │    city, server_id, created_at       │
                                │  • Index on created_at DESC          │
                                └──────────────────────────────────────┘
`}</pre>
          </InfraCard>

          {/* Measurement methodology */}
          <InfraCard title="Measurement methodology" accent="#a78bfa">
            <div className="space-y-5">
              <Phase num="1" name="Warmup" color="#6366f1">
                Before measuring, 1 × 1 MB download and 1 × 1 MB upload are performed
                and discarded. This opens TCP connections, negotiates TLS session, and
                allows the TCP congestion window to grow from its initial ~14 KB to a
                reasonable size. Without warmup, first-second samples underreport by 40-80%.
              </Phase>
              <Phase num="2" name="Ping / Latency" color="#22d3ee">
                12 HTTP HEAD requests are sent to <code>/api/ping-test</code>, 150ms apart.
                The first 2 are discarded (TCP slow-start inflates initial RTT).
                The top 15% of remaining samples are trimmed as outliers.
                The median of remaining values is the reported ping.
                <br /><br />
                Jitter uses the RFC 3550 inter-arrival formula with 1/16 smoothing:
                <code className="block mt-2 px-3 py-2 rounded-lg text-[11px]" style={{ background: "rgba(99,102,241,0.1)", color: "var(--indigo-light)" }}>
                  J = J + (|D(i-1,i)| - J) / 16
                </code>
              </Phase>
              <Phase num="3" name="Download" color="#a78bfa">
                4 parallel workers each stream 25 MB chunks from{" "}
                <code>/api/speed-test/download</code> continuously for 10 seconds.
                Speed is sampled every 250ms using a sliding window. All samples are
                collected and sorted; the <strong>90th percentile</strong> is reported —
                the same methodology used by Ookla Speedtest.net. This captures sustained
                peak throughput while ignoring transient warmup noise.
              </Phase>
              <Phase num="4" name="Upload" color="#34d399">
                3 parallel workers each POST 8 MB of non-compressible binary data
                (LCG pseudo-random, same algorithm as download payload) for 8 seconds.
                The server independently measures receive throughput and returns it in
                the JSON response. The client uses the minimum of client-measured and
                server-reported throughput (conservative, avoids inflating results due
                to bufferbloat on the return ACK path). 90th percentile reported.
              </Phase>
            </div>
          </InfraCard>

          {/* Required infrastructure */}
          <InfraCard title="Required server infrastructure" accent="#34d399">
            <p className="mb-4">
              For accurate results, test servers must be:
            </p>
            <ul className="space-y-3 text-sm">
              {[
                ["Close to users", "< 20ms RTT from target population. Deploy to the same region as your users. TCP throughput is directly limited by RTT × congestion window size."],
                ["On high-capacity links", "Each server needs ≥ 1 Gbps unmetered egress. 4 parallel workers × 100 Mbps per user = 400 Mbps per concurrent test. Plan for 10 concurrent users minimum per node."],
                ["No CDN compression on test routes", "Ensure your CDN/proxy does NOT gzip or brotli the /api/speed-test/download response. Compression would make the transfer smaller/faster, inflating the reported speed. Set Content-Encoding: identity."],
                ["No CDN caching on test routes", "Cache-Control: no-store must be respected. A cached download response would be served from RAM at gigabit speed, not from the real network path."],
                ["Low-latency compute", "Use serverless edge functions (Vercel Edge, Cloudflare Workers) not traditional VMs. Cold-start latency on standard serverless adds 200-800ms to first ping measurement."],
                ["Geographic diversity", "Minimum viable: US East, US West, EU West, Asia Pacific. Ideal: 10+ PoPs matching Cloudflare or Fastly network locations."],
              ].map(([title, desc]) => (
                <li key={title as string} className="flex gap-3">
                  <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-brand-emerald mt-2" />
                  <div>
                    <strong className="text-white">{title}</strong>
                    <span className="text-[var(--text-secondary)]"> — {desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </InfraCard>

          {/* Deployment options */}
          <InfraCard title="Deployment options" accent="#fbbf24">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  tier: "Development",
                  cost: "Free",
                  color: "#34d399",
                  items: [
                    "Single Vercel deployment",
                    "Same-origin test server",
                    "ip-api.com geolocation (45 req/min limit)",
                    "In-memory result store",
                    "Accurate for users near your Vercel region",
                  ],
                },
                {
                  tier: "Production",
                  cost: "~$50/mo",
                  color: "#6366f1",
                  items: [
                    "3-5 regional deployments (Vercel Pro)",
                    "Neon Postgres for results",
                    "ipinfo.io API key (50k/mo free)",
                    "MaxMind GeoLite2 self-hosted",
                    "Server-selection by user coordinates",
                    "CORS restricted to your domain",
                  ],
                },
                {
                  tier: "Enterprise",
                  cost: "$500+/mo",
                  color: "#fbbf24",
                  items: [
                    "10+ global PoPs",
                    "Dedicated 10 Gbps servers",
                    "Custom ASN peering",
                    "Real-time result analytics",
                    "ISP comparison dashboards",
                    "MaxMind GeoIP2 Commercial",
                    "99.99% SLA",
                  ],
                },
              ].map(({ tier, cost, color, items }) => (
                <div key={tier} className="glass rounded-2xl p-5"
                  style={{ borderColor: `${color}25` }}>
                  <div className="flex items-baseline justify-between mb-3">
                    <p className="font-bold text-white">{tier}</p>
                    <span className="text-xs font-semibold" style={{ color }}>{cost}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {items.map(item => (
                      <li key={item} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="shrink-0 mt-1" style={{ color }}>✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </InfraCard>

          {/* Why results differ from ISP */}
          <InfraCard title="Why results may differ from advertised speeds" accent="#fb7185">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[var(--text-secondary)]">
              {[
                ["TCP overhead", "HTTP/1.1 over TCP includes ~3-5% overhead for headers, ACKs, and framing. A 1 Gbps link yields ~950 Mbps measured. This matches Speedtest.net behaviour."],
                ["TLS overhead", "HTTPS adds 1-3% overhead for encryption. Disable TLS on local test servers for raw maximum throughput testing."],
                ["WiFi half-duplex", "WiFi cannot transmit and receive simultaneously. Running upload immediately after download reduces both results by 10-20% on WiFi vs wired."],
                ["Server distance", "Even with the closest server selected, 5ms of added RTT vs. a local ISP test server reduces TCP throughput by ~15% on a 100ms RTT path."],
                ["ISP test servers", "ISPs often host Ookla servers on their own network, bypassing peering links where congestion occurs. Their tests show backbone speed, not your real internet speed."],
                ["Bufferbloat", "High latency under load (SQM/FQ-CoDel not configured) causes TCP to misread network conditions and throttle unnecessarily. Use the ping test before and during download to detect this."],
              ].map(([title, desc]) => (
                <div key={title as string} className="glass rounded-xl p-4">
                  <p className="font-semibold text-white text-xs mb-1.5">{title}</p>
                  <p className="text-[11px] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </InfraCard>

          {/* Environment variables */}
          <InfraCard title="Environment variables reference" accent="#6366f1">
            <div className="font-mono text-xs space-y-2">
              {[
                ["ADMIN_SECRET",       "required",  "Auth token for /admin routes. Set a 32+ char random string."],
                ["IPINFO_TOKEN",       "recommended","ipinfo.io API key. Free tier: 50k req/mo. Replaces ip-api.com."],
                ["MAXMIND_LICENSE_KEY","recommended","For self-hosted GeoLite2 mmdb. Download monthly with cron."],
                ["DATABASE_URL",       "production", "Postgres connection string (e.g. Neon, Supabase, Railway)."],
                ["NEXT_PUBLIC_BASE_URL","optional",  "Override base URL for server selection. Default: https://speedconnect.ai"],
                ["RATE_LIMIT_REDIS_URL","production","Upstash Redis URL for /api/speed-test rate limiting."],
              ].map(([name, req, desc]) => (
                <div key={name as string} className="flex flex-wrap gap-3 p-3 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  <code className="text-brand-indigo-light shrink-0 w-52">{name}</code>
                  <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full self-center"
                    style={{
                      background: req === "required" ? "rgba(251,113,133,0.12)" : req === "recommended" ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.05)",
                      color: req === "required" ? "#fb7185" : req === "recommended" ? "var(--indigo-light)" : "var(--text-muted)",
                      border: `1px solid ${req === "required" ? "rgba(251,113,133,0.25)" : req === "recommended" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.08)"}`,
                    }}>
                    {req}
                  </span>
                  <span className="text-[var(--text-secondary)] flex-1 min-w-[180px]">{desc}</span>
                </div>
              ))}
            </div>
          </InfraCard>

        </div>

        {/* Back link */}
        <div className="mt-14 pt-8 border-t border-white/[0.06]">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
            ← Back to Speed Test
          </Link>
        </div>
      </div>
    </div>
  );
}

function InfraCard({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-7 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}50, transparent)` }} />
      <h2 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
        <span className="w-1 h-5 rounded-full" style={{ background: accent }} />
        {title}
      </h2>
      <div className="text-[var(--text-secondary)] text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}

function Phase({ num, name, color, children }: { num: string; name: string; color: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black"
        style={{ background: `${color}18`, color, border: `1px solid ${color}35` }}>
        {num}
      </div>
      <div>
        <p className="font-semibold text-white mb-1.5">{name}</p>
        <div className="text-[var(--text-secondary)] text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
