import Link from "next/link";
import { Zap } from "lucide-react";

const links = {
  Tools: [
    { href: "/",                   label: "Speed Test" },
    { href: "/tools/my-ip",        label: "What's My IP" },
    { href: "/tools/ping-test",    label: "Ping Test" },
    { href: "/tools/dns-lookup",   label: "DNS Lookup" },
    { href: "/tools/ip-lookup",    label: "IP Lookup" },
  ],
  Company: [
    { href: "/about",              label: "About" },
    { href: "/blog",               label: "Blog" },
    { href: "/infrastructure",     label: "How It Works" },
    { href: "/privacy",            label: "Privacy" },
    { href: "/terms",              label: "Terms" },
    { href: "/admin",              label: "Admin" },
  ],
};

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}>
                <Zap size={15} className="text-white" fill="white" />
              </div>
              <span className="font-bold text-[15px] tracking-tight">
                Speed<span className="text-brand-indigo-light">Connect</span>
                <span className="text-[var(--text-muted)]">.ai</span>
              </span>
            </div>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-xs mb-5">
              The most accurate free internet speed test. Real measurements using
              multi-connection parallel testing. No signup required.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full stat-badge text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
              All systems operational
            </div>
          </div>

          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <p className="text-xs font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-4">{section}</p>
              <ul className="space-y-2.5">
                {items.map(({ href, label }) => (
                  <li key={href + label}>
                    <Link href={href} className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors duration-150">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-7 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-muted)]">© {new Date().getFullYear()} SpeedConnect.ai — All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
            <Link href="/infrastructure" className="hover:text-white transition-colors">How It Works</Link>
            <span>·</span>
            <span>Built with Next.js</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
