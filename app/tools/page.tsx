import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Network Tools",
  description: "Free network tools: What's My IP, Ping Test, DNS Lookup, and IP Lookup.",
};

const tools = [
  {
    href: "/tools/my-ip",
    icon: "🌐",
    title: "What's My IP",
    desc: "Find your public IP address, ISP, country, city, and connection details instantly.",
    badge: "Popular",
  },
  {
    href: "/tools/ping-test",
    icon: "⚡",
    title: "Ping Test",
    desc: "Measure your network latency with a live ping graph, min/max/average, and packet loss.",
    badge: null,
  },
  {
    href: "/tools/dns-lookup",
    icon: "🔍",
    title: "DNS Lookup",
    desc: "Resolve A, AAAA, MX, TXT, NS, CNAME and SOA records for any domain in real time.",
    badge: null,
  },
  {
    href: "/tools/ip-lookup",
    icon: "🗺️",
    title: "IP Lookup",
    desc: "Get full intelligence on any IP — ISP, organization, location, proxy/VPN detection, and more.",
    badge: null,
  },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-blue/20 text-xs font-display text-brand-cyan tracking-wide mb-4">
            🛠️ Free Network Tools
          </div>
          <h1 className="font-display font-800 text-5xl mb-4">Network Tools</h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
            Everything you need to diagnose, analyze, and understand your internet connection.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href}>
              <div className="glass rounded-2xl p-7 h-full group cursor-pointer blog-card border border-white/5 hover:border-brand-blue/30 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{tool.icon}</div>
                  {tool.badge && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-display bg-brand-blue/20 border border-brand-blue/30 text-brand-cyan">
                      {tool.badge}
                    </span>
                  )}
                </div>
                <h2 className="font-display font-700 text-xl mb-2 group-hover:text-brand-cyan transition-colors">
                  {tool.title}
                </h2>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{tool.desc}</p>
                <div className="mt-5 flex items-center gap-1 text-xs font-display text-brand-blue group-hover:gap-2 transition-all">
                  Open tool <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Also run a speed test CTA */}
        <div className="mt-12 glass rounded-2xl p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent" />
          <h2 className="font-display font-700 text-2xl mb-2">Need a Full Speed Test?</h2>
          <p className="text-[var(--text-secondary)] mb-6">
            Measure your download, upload, ping, and jitter with our real-time speed test.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl font-display font-600 text-white text-sm"
            style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)", boxShadow: "0 0 30px rgba(59,130,246,0.3)" }}
          >
            ⚡ Run Speed Test
          </Link>
        </div>
      </div>
    </div>
  );
}
