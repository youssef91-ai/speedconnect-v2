import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About SpeedConnect.ai",
  description: "Learn about SpeedConnect.ai — how we measure internet speed and why accuracy matters.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-display font-800 text-5xl mb-4">
            About{" "}
            <span className="bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
              SpeedConnect.ai
            </span>
          </h1>
          <p className="text-[var(--text-secondary)] text-lg">
            The most accurate free internet speed test on the web.
          </p>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-2xl p-8">
            <h2 className="font-display font-700 text-xl mb-4">Our Mission</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              SpeedConnect.ai was built out of frustration with inaccurate speed tests. Most tools
              use simulated data or single-server tests that don't reflect real-world performance.
              We built something better: a real multi-connection speed test that measures what you
              actually get.
            </p>
          </div>

          <div className="glass rounded-2xl p-8">
            <h2 className="font-display font-700 text-xl mb-4">How We Measure Speed</h2>
            <div className="space-y-4 text-[var(--text-secondary)]">
              <p className="leading-relaxed">
                Unlike many speed tests, SpeedConnect.ai performs genuine data transfers to calculate
                your speed — we don&apos;t fabricate or adjust numbers.
              </p>
              <div className="space-y-3">
                {[
                  ["⬇️ Download", "We stream actual random data from our servers using 4 parallel connections, measure bytes received per second, and compute the sustained throughput over 10 seconds."],
                  ["⬆️ Upload", "We transmit real data payloads to our servers across 3 parallel streams, measure confirmed receipt, and compute your upload throughput over 8 seconds."],
                  ["⚡ Ping", "We fire 8 HTTP HEAD requests and measure round-trip time with high-resolution performance timers. We discard outliers and report the median latency."],
                  ["〰️ Jitter", "We compute the average absolute deviation of your ping samples — the lower the number, the more consistent your connection."],
                ].map(([title, desc]) => (
                  <div key={title as string} className="p-4 rounded-xl bg-white/3 border border-white/5">
                    <div className="font-display font-600 text-white mb-1">{title}</div>
                    <div className="text-sm leading-relaxed">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-8">
            <h2 className="font-display font-700 text-xl mb-4">Privacy Commitment</h2>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              We don&apos;t sell your data. We don&apos;t require sign-ups. Speed test results are processed
              ephemerally. IP geolocation uses a third-party API (ip-api.com) purely to show you
              your ISP and location — it is not stored or shared with advertisers. See our{" "}
              <Link href="/privacy" className="text-brand-cyan hover:underline">Privacy Policy</Link>{" "}
              for full details.
            </p>
          </div>

          <div className="glass rounded-2xl p-8">
            <h2 className="font-display font-700 text-xl mb-4">Technology</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                "Next.js 15", "TypeScript", "Tailwind CSS",
                "Framer Motion", "Recharts", "Node.js DNS API",
              ].map((tech) => (
                <div key={tech} className="px-3 py-2.5 rounded-xl bg-brand-blue/5 border border-brand-blue/15 text-sm font-display text-[var(--text-secondary)] text-center">
                  {tech}
                </div>
              ))}
            </div>
          </div>

          <div className="text-center pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-display font-700 text-white"
              style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)", boxShadow: "0 0 30px rgba(59,130,246,0.3)" }}
            >
              ⚡ Run Your Speed Test
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
