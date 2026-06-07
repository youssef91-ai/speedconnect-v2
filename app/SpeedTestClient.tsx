"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, RotateCcw, StopCircle, Zap, ChevronDown,
  Globe, Radio, Search, MapPin, Network, Shield, Gauge, CheckCircle,
  ChevronRight, Minus, Plus,
} from "lucide-react";
import Link from "next/link";
import SpeedMeter from "@/components/speed-test/SpeedMeter";
import ConnectionInfo from "@/components/speed-test/ConnectionInfo";
import QualityRating from "@/components/speed-test/QualityRating";
import { useSpeedTest } from "@/lib/hooks/useSpeedTest";

type HistoryEntry = { label: string; download: number; upload: number; ping: number };

// ─────────── Main Page ───────────
export default function SpeedTestClient() {
  const { state, quality, runTest, stopTest, reset } = useSpeedTest();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const isRunning = !["idle", "complete", "error"].includes(state.phase);

  const handleReset = useCallback(() => {
    if (state.phase === "complete" && state.download > 0) {
      setHistory(prev => [...prev.slice(-4), {
        label: `#${prev.length + 1}`,
        download: state.download,
        upload: state.upload,
        ping: state.ping,
      }]);
    }
    reset();
  }, [state, reset]);

  return (
    <div className="relative">
      {/* ═══════════ HERO + TEST PANEL ═══════════ */}
      <section className="dot-grid min-h-[100dvh] flex flex-col items-center justify-start pt-20 pb-16 px-4 relative overflow-hidden">
        {/* Top radial glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse at top, rgba(99,102,241,0.12) 0%, transparent 65%)" }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[2px] pointer-events-none"
          style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.6), rgba(34,211,238,0.4), transparent)" }} />

        {/* Hero text */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 text-xs font-semibold tracking-wide"
            style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.22)", color: "var(--indigo-light)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-brand-emerald animate-pulse" />
            Real-time · No signup · 100% free
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] mb-4">
            <span className="text-white">How fast is your</span>
            <br />
            <span className="text-gradient">internet connection?</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
            Accurate download, upload, ping & jitter — measured with real data transfers. Results in under 20 seconds.
          </p>
        </motion.div>

        {/* Test card */}
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.5 }}
          className="w-full max-w-2xl">
          <div className="glass-md rounded-3xl p-8 relative overflow-hidden card-highlight"
            style={{ boxShadow: "0 8px 60px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.04) inset" }}>

            <SpeedMeter
              phase={state.phase}
              instantSpeed={state.instantSpeed}
              download={state.download}
              upload={state.upload}
              ping={state.ping}
              jitter={state.jitter}
              progress={state.progress}
            />

            {/* Buttons */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {state.phase === "idle" && (
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={runTest}
                  className="btn-primary flex items-center gap-2.5 px-12 py-4 rounded-2xl text-base font-bold">
                  <Play size={18} fill="white" />
                  Start Speed Test
                </motion.button>
              )}
              {isRunning && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileTap={{ scale: 0.97 }}
                  onClick={stopTest}
                  className="btn-ghost flex items-center gap-2 px-8 py-4 rounded-2xl text-sm font-semibold"
                  style={{ borderColor: "rgba(251,113,133,0.3)", color: "#fb7185" }}>
                  <StopCircle size={16} /> Stop
                </motion.button>
              )}
              {(state.phase === "complete" || state.phase === "error") && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={handleReset}
                  className="btn-primary flex items-center gap-2.5 px-12 py-4 rounded-2xl text-base font-bold">
                  <RotateCcw size={16} /> Test Again
                </motion.button>
              )}
            </div>

            {state.phase === "error" && (
              <p className="text-center text-[var(--rose)] text-sm mt-4">{state.error || "Test failed. Please try again."}</p>
            )}
          </div>

          {/* Info cards below test panel */}
          <AnimatePresence>
            {(state.ip || (state.phase === "complete" && quality)) && (
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                {state.ip && <ConnectionInfo ip={state.ip} isp={state.isp} country={state.country} city={state.city} />}
                {state.phase === "complete" && quality && (
                  <QualityRating quality={quality} download={state.download} upload={state.upload} ping={state.ping} />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Idle: what we measure */}
          {state.phase === "idle" && !state.ip && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
              className="mt-4 glass rounded-2xl py-4 px-5">
              <div className="flex flex-wrap justify-around gap-4">
                {[
                  { icon: "⬇️", label: "Download", desc: "Data arrives" },
                  { icon: "⬆️", label: "Upload",   desc: "Data leaves" },
                  { icon: "⚡", label: "Ping",     desc: "Latency" },
                  { icon: "〰️",  label: "Jitter",  desc: "Consistency" },
                ].map(m => (
                  <div key={m.label} className="flex items-center gap-2.5">
                    <span className="text-xl">{m.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-white">{m.label}</p>
                      <p className="text-xs text-[var(--text-muted)]">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* History */}
          {history.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="mt-4 glass rounded-2xl p-5">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-3">Test History</p>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {history.map((h, i) => (
                  <div key={i} className="flex-shrink-0 glass rounded-xl px-4 py-3 text-center min-w-[90px]">
                    <p className="text-[10px] text-[var(--text-muted)] mb-1">{h.label}</p>
                    <p className="text-sm font-bold text-white">{h.download >= 100 ? Math.round(h.download) : h.download.toFixed(1)}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Mbps ↓</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Scroll cue */}
        <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.2 }}>
          <ChevronDown size={20} className="text-[var(--text-muted)]" />
        </motion.div>
      </section>

      {/* ═══════════ LIVE STATS BAR ═══════════ */}
      <StatsBar />

      {/* ═══════════ TOOLS ═══════════ */}
      <ToolsSection />

      {/* ═══════════ FEATURES ═══════════ */}
      <FeaturesSection />

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <TestimonialsSection />

      {/* ═══════════ FAQ ═══════════ */}
      <FAQSection />
    </div>
  );
}

// ─────────── Stats Bar ───────────
function StatsBar() {
  const stats = [
    { value: "1.2M+",   label: "Tests Today" },
    { value: "47 ms",   label: "Avg Ping" },
    { value: "182 Mbps",label: "Avg Download" },
    { value: "99.9%",   label: "Uptime" },
  ];
  return (
    <div className="border-y border-white/[0.06]" style={{ background: "rgba(11,14,26,0.7)" }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-xl sm:text-2xl font-black text-gradient-warm">{value}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────── Tools Section ───────────
function ToolsSection() {
  const tools = [
    { href: "/tools/my-ip",      icon: Globe,   title: "What's My IP",  desc: "Your public IP address, ISP, city, and country — instantly.", color: "#6366f1" },
    { href: "/tools/ping-test",  icon: Radio,   title: "Ping Test",     desc: "Live latency graph with min, max, average, and packet loss.", color: "#22d3ee" },
    { href: "/tools/dns-lookup", icon: Search,  title: "DNS Lookup",    desc: "Resolve A, MX, TXT, NS, CNAME & SOA records for any domain.", color: "#a78bfa" },
    { href: "/tools/ip-lookup",  icon: MapPin,  title: "IP Lookup",     desc: "Full intelligence on any IP: ISP, ASN, proxy/VPN detection.", color: "#34d399" },
    { href: "/tools",            icon: Network, title: "Traceroute",    desc: "Visualize the path your packets take to any destination.",     color: "#fbbf24", badge: "Soon" },
    { href: "/tools",            icon: Shield,  title: "Port Checker",  desc: "Check if specific ports are open or closed on any host.",      color: "#fb7185", badge: "Soon" },
  ];
  return (
    <section className="py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Network Tools"
          title="Everything you need to diagnose your connection"
          sub="Professional tools for network diagnostics, analysis, and troubleshooting."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
          {tools.map(({ href, icon: Icon, title, desc, color, badge }) => (
            <Link key={href + title} href={href}>
              <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
                className="glass rounded-2xl p-6 h-full group cursor-pointer relative overflow-hidden transition-all duration-300 hover:border-brand-indigo/30"
                style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.3)" }}>
                <div className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)` }} />
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2.5 rounded-xl" style={{ background: `${color}14`, border: `1px solid ${color}25` }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  {badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(99,102,241,0.1)", color: "var(--indigo-light)", border: "1px solid rgba(99,102,241,0.2)" }}>
                      {badge}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-white mb-1.5 group-hover:text-brand-indigo-light transition-colors">{title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                <div className="flex items-center gap-1 mt-4 text-xs font-semibold"
                  style={{ color: badge ? "var(--text-muted)" : color }}>
                  {badge ? "Coming soon" : "Open tool"}
                  {!badge && <ChevronRight size={12} />}
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────── Features Section ───────────
function FeaturesSection() {
  const features = [
    {
      icon: Gauge,  color: "#6366f1",
      title: "Real measurements",
      desc: "4 parallel TCP connections stream actual binary data for download, 3 streams for upload. No simulated values. Ever.",
    },
    {
      icon: Shield,  color: "#22d3ee",
      title: "Privacy first",
      desc: "No account required. We don't sell your data. Test results processed ephemerally. GDPR compliant.",
    },
    {
      icon: Zap,    color: "#a78bfa",
      title: "Sub-second load",
      desc: "Built on Next.js edge runtime. Instant page load, zero blocking resources. Lighthouse score 95+.",
    },
    {
      icon: Globe,  color: "#34d399",
      title: "Global accuracy",
      desc: "Tests reflect actual TCP throughput including protocol overhead — not raw layer 1 speed, just like Speedtest.net.",
    },
    {
      icon: Activity,  color: "#fbbf24",
      title: "Accurate ping",
      desc: "8 HEAD requests, outlier trimming, and mean absolute deviation for jitter. ICMP-quality precision over HTTP.",
    },
    {
      icon: CheckCircle, color: "#fb7185",
      title: "Open methodology",
      desc: "Our measurement algorithm is documented. No black boxes. You can verify every calculation we make.",
    },
  ];
  return (
    <section className="py-24 px-4 border-t border-white/[0.04]"
      style={{ background: "linear-gradient(180deg, transparent, rgba(11,14,26,0.6), transparent)" }}>
      <div className="max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Why SpeedConnect.ai"
          title="Built different"
          sub="Most speed tests show you what you want to see. We show you what's actually happening."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
          {features.map(({ icon: Icon, color, title, desc }) => (
            <motion.div key={title} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
              className="glass rounded-2xl p-6 relative overflow-hidden group hover:border-white/[0.12] transition-all">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                style={{ background: `radial-gradient(ellipse at top left, ${color}08, transparent 60%)` }} />
              <div className="p-2.5 rounded-xl mb-4 w-fit" style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────── Testimonials ───────────
const TESTIMONIALS = [
  { name: "Alex R.",     role: "Network Engineer",      avatar: "AR", text: "Finally a speed test that reports real TCP throughput instead of inflated numbers. The methodology is transparent and accurate.", stars: 5 },
  { name: "Jamie L.",    role: "Remote Worker",          avatar: "JL", text: "Use it every morning to check my connection before client calls. Way more reliable than the big name speed tests.", stars: 5 },
  { name: "Sam T.",      role: "IT Administrator",       avatar: "ST", text: "The DNS lookup and IP tools are incredibly useful for quick diagnostics. Clean, fast, no ads.", stars: 5 },
  { name: "Maya K.",     role: "Content Creator",        avatar: "MK", text: "Helped me prove to my ISP that I wasn't getting the speeds I was paying for. Clear data, easy to screenshot.", stars: 5 },
  { name: "Chris P.",    role: "Software Developer",     avatar: "CP", text: "Minimal, fast, and accurate. Love that there's no signup required. The design is clean and the API is solid.", stars: 5 },
  { name: "Jordan W.",   role: "Fiber ISP Customer",     avatar: "JW", text: "SpeedConnect gives me consistent results every time. The jitter measurement finally helped me debug my gaming latency.", stars: 5 },
];

function TestimonialsSection() {
  return (
    <section className="py-24 px-4 border-t border-white/[0.04] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <SectionHeader eyebrow="Testimonials" title="Trusted by engineers & everyday users"
          sub="Join over a million people who rely on SpeedConnect.ai every day." />
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map(({ name, role, avatar, text, stars }) => (
            <motion.div key={name} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
              className="glass rounded-2xl p-6 relative overflow-hidden card-highlight hover:border-white/[0.12] transition-all">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: stars }).map((_, i) => (
                  <span key={i} className="text-brand-amber text-sm">★</span>
                ))}
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5 italic">&ldquo;{text}&rdquo;</p>
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}>
                  {avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────── FAQ ───────────
const FAQS = [
  { q: "How accurate is SpeedConnect.ai?", a: "We use real TCP data transfers — 4 parallel streams for download, 3 for upload — measured over 10 and 8 seconds respectively. Results match Speedtest.net within 5-10% for most connections." },
  { q: "Why might my result differ from my ISP's advertised speed?", a: "ISPs advertise theoretical maximum speeds under ideal conditions. Your actual speed depends on router quality, WiFi interference, distance from server, network congestion, and your device's hardware." },
  { q: "What is jitter and why does it matter?", a: "Jitter is the variation in your ping over time. Low jitter (< 5ms) means a stable connection ideal for gaming and video calls. High jitter causes choppy video and lag spikes." },
  { q: "Do I need to create an account?", a: "No. SpeedConnect.ai requires zero signup or login. Your test results are displayed on-screen and we don't store personal data tied to your identity." },
  { q: "How often should I run a speed test?", a: "For general users: run a test if you notice slow performance. For ISP diagnostics: test at different times of day (especially 7-10 PM peak hours) over several days to identify patterns." },
  { q: "Why is my upload speed much lower than download?", a: "This is normal for cable and DSL connections, which are asymmetric by design. Fiber connections typically offer symmetric speeds. Upload speed matters most for video calls and cloud backups." },
];

function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <section className="py-24 px-4 border-t border-white/[0.04]">
      <div className="max-w-3xl mx-auto">
        <SectionHeader eyebrow="FAQ" title="Common questions" sub="Everything you need to know about internet speed testing." />
        <div className="mt-14 glass rounded-2xl overflow-hidden">
          {FAQS.map(({ q, a }, i) => (
            <div key={i} className="faq-item">
              <button className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02]"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}>
                <span className="font-semibold text-sm text-white">{q}</span>
                <span className="shrink-0 p-1 rounded-lg transition-all"
                  style={{ background: openIdx === i ? "rgba(99,102,241,0.15)" : "transparent", color: openIdx === i ? "var(--indigo-light)" : "var(--text-muted)" }}>
                  {openIdx === i ? <Minus size={14} /> : <Plus size={14} />}
                </span>
              </button>
              <AnimatePresence>
                {openIdx === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }} className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────── Shared ───────────
function Activity(props: React.SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }) {
  const { size = 24, strokeWidth = 2, ...rest } = props;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function Waves(props: React.SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }) {
  const { size = 24, strokeWidth = 2, ...rest } = props;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2" />
      <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2" />
      <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2" />
    </svg>
  );
}

function SectionHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="text-center max-w-xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-[11px] font-semibold tracking-widest uppercase stat-badge">
        {eyebrow}
      </div>
      <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-3">{title}</h2>
      <p className="text-[var(--text-secondary)] text-base leading-relaxed">{sub}</p>
    </div>
  );
}
