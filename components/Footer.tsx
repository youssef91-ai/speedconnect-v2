import Link from "next/link";
import { Zap, X, GitBranch, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-blue to-brand-cyan flex items-center justify-center">
                <Zap size={16} className="text-white" fill="white" />
              </div>
              <span className="font-display font-700 text-lg">
                Speed<span className="text-brand-cyan">Connect</span>
                <span className="text-[var(--text-muted)]">.ai</span>
              </span>
            </div>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-sm">
              The most accurate internet speed test on the web. Real measurements, real results. 
              Test your download, upload, ping, and jitter in seconds.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[X, GitBranch, Globe].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg glass hover:border-brand-blue/30 text-[var(--text-muted)] hover:text-white transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-display font-600 text-sm tracking-widest uppercase text-[var(--text-muted)] mb-4">Tools</h4>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Speed Test" },
                { href: "/tools/my-ip", label: "What's My IP" },
                { href: "/tools/ping-test", label: "Ping Test" },
                { href: "/tools/dns-lookup", label: "DNS Lookup" },
                { href: "/tools/ip-lookup", label: "IP Lookup" },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-600 text-sm tracking-widest uppercase text-[var(--text-muted)] mb-4">Company</h4>
            <ul className="space-y-2">
              {[
                { href: "/about", label: "About" },
                { href: "/blog", label: "Blog" },
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/terms", label: "Terms of Service" },
                { href: "/admin", label: "Admin" },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)]">
            © {new Date().getFullYear()} SpeedConnect.ai — All rights reserved.
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Built with Next.js 15 · Deployed globally
          </p>
        </div>
      </div>
    </footer>
  );
}
