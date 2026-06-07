"use client";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, RotateCcw, StopCircle, Zap,
  Globe, Radio, Search, MapPin, Network, Shield,
  ArrowDown, ArrowUp, Activity, Waves,
  ChevronRight, Plus, Minus, Star, Server, Wifi, Clock,
} from "lucide-react";
import Link from "next/link";
import SpeedGauge from "@/components/speed-test/SpeedGauge";
import { useSpeedTest } from "@/lib/hooks/useSpeedTest";

type HistoryEntry = { label: string; download: number; upload: number; ping: number };

/* ═══════════════════════════════════════════════════════════════════════
   ROOT EXPORT
═══════════════════════════════════════════════════════════════════════ */
export default function SpeedTestClient() {
  const { state, quality, runTest, stopTest, reset } = useSpeedTest();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const isRunning = !["idle", "complete", "error"].includes(state.phase);

  const handleReset = useCallback(() => {
    if (state.phase === "complete" && state.download > 0) {
      setHistory(prev => [...prev.slice(-4), {
        label: `#${prev.length + 1}`,
        download: state.download,
        upload:   state.upload,
        ping:     state.ping,
      }]);
    }
    reset();
  }, [state, reset]);

  return (
    <div className="relative bg-mesh">
      {/* Dot grid overlay */}
      <div className="fixed inset-0 dot-grid opacity-40 pointer-events-none" style={{ zIndex: 0 }} />

      <div className="relative" style={{ zIndex: 1 }}>

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  HERO + SPEED TEST                                       ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <HeroSection
          state={state}
          quality={quality}
          history={history}
          isRunning={isRunning}
          onRun={runTest}
          onStop={stopTest}
          onReset={handleReset}
        />

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  GLOBAL STATS BAR                                        ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <StatsBar />

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  NETWORK TOOLS                                           ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <ToolsSection />

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  FEATURES                                                ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <FeaturesSection />

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  TESTIMONIALS                                            ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <TestimonialsSection />

        {/* ╔══════════════════════════════════════════════════════════╗
            ║  FAQ                                                     ║
            ╚══════════════════════════════════════════════════════════╝ */}
        <FAQSection />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   HERO SECTION
═══════════════════════════════════════════════════════════════════════ */
function HeroSection({ state, quality, history, isRunning, onRun, onStop, onReset }: {
  state: ReturnType<typeof useSpeedTest>["state"];
  quality: ReturnType<typeof useSpeedTest>["quality"];
  history: HistoryEntry[];
  isRunning: boolean;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
}) {
  const showResults = state.phase === "complete";
  const hasInfo     = !!state.ip;
  const gaugeVal    = isRunning ? state.instantSpeed : showResults ? state.download : 0;
  const maxVal      = showResults ? Math.max(200, state.download * 1.3) : 200;

  return (
    <section className="relative min-h-[100dvh] flex flex-col items-center justify-center px-4 pt-20 pb-16 overflow-hidden">

      {/* Top accent line */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[600px] h-px pointer-events-none"
        style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.5), rgba(34,211,238,0.3), transparent)" }} />

      <div className="w-full max-w-[900px] mx-auto">

        {/* ── Hero text ── */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 text-xs font-semibold"
            style={{ background: "rgba(99,102,241,0.09)", border: "1px solid rgba(99,102,241,0.22)", color: "var(--indigo-l)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ background: "var(--emerald)" }} />
            Real-time · No signup · 100% free
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black tracking-tight leading-[1.07] mb-4">
            <span className="text-white">How fast is your</span><br />
            <span className="text-gradient">internet connection?</span>
          </h1>
          <p className="text-[var(--text-2)] text-base sm:text-lg max-w-[520px] mx-auto leading-relaxed">
            Accurate download, upload, ping &amp; jitter — measured with real data transfers. Results in under 20 seconds.
          </p>
        </motion.div>

        {/* ── Main hero card ── */}
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.5 }}
          className="glass-heavy shine relative rounded-[28px] overflow-hidden"
          style={{ boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)" }}>

          {/* Subtle gradient inside card top */}
          <div className="absolute top-0 left-0 right-0 h-[300px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.10) 0%, transparent 65%)" }} />

          <div className="relative px-6 sm:px-10 pt-10 pb-8">

            {/* ── Gauge centred ── */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <SpeedGauge value={gaugeVal} maxValue={maxVal}
                  unit={state.phase === "ping" ? "ms" : "Mbps"}
                  phase={state.phase} size={420} isRunning={isRunning} />

                {/* Phase label below gauge, inside it visually */}
                <div className="absolute bottom-16 left-0 right-0 flex flex-col items-center pointer-events-none">
                  <AnimatePresence mode="wait">
                    <motion.div key={state.phase}
                      initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.18 }}
                      className="text-center">
                      <PhaseLabel phase={state.phase} />
                      {isRunning && (
                        <div className="flex justify-center gap-1.5 mt-2">
                          {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--indigo-l)] wave-dot" />)}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Progress bar */}
              <AnimatePresence>
                {isRunning && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="w-full max-w-sm mt-1 mb-2">
                    <div className="flex justify-between text-[11px] mb-1.5" style={{ color: "var(--text-3)" }}>
                      <span className="font-medium capitalize">
                        {state.phase === "warmup" ? "Warming up" : state.phase === "ping" ? "Latency" : state.phase}
                      </span>
                      <span>{Math.round(state.progress)}%</span>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                      <motion.div className="h-full rounded-full"
                        style={{ background: "linear-gradient(90deg, var(--indigo), var(--cyan))" }}
                        initial={{ width: "0%" }}
                        animate={{ width: `${state.progress}%` }}
                        transition={{ duration: 0.35, ease: "easeOut" }} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* CTA button */}
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {state.phase === "idle" && (
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={onRun}
                    className="btn-primary gap-3 px-12 py-4 rounded-2xl text-[17px]"
                    style={{ minWidth: 220 }}>
                    <Play size={18} fill="white" />
                    Start Speed Test
                  </motion.button>
                )}
                {isRunning && (
                  <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.96 }} onClick={onStop}
                    className="btn-ghost gap-2 px-8 py-4 rounded-2xl text-sm font-semibold"
                    style={{ borderColor: "rgba(251,113,133,0.3)", color: "var(--rose)" }}>
                    <StopCircle size={16} /> Stop
                  </motion.button>
                )}
                {(showResults || state.phase === "error") && (
                  <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={onReset}
                    className="btn-primary gap-3 px-12 py-4 rounded-2xl text-[17px]"
                    style={{ minWidth: 220 }}>
                    <RotateCcw size={16} /> Test Again
                  </motion.button>
                )}
              </div>

              {state.phase === "error" && (
                <p className="mt-3 text-sm text-center" style={{ color: "var(--rose)" }}>
                  {state.error || "Test failed — please try again."}
                </p>
              )}
            </div>

            {/* ── Metric strip (visible once data starts) ── */}
            <AnimatePresence>
              {(state.download > 0 || state.upload > 0 || state.ping > 0) && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-8 grid grid-cols-4 divide-x"
                  style={{ borderTop: "1px solid var(--border)" }}>
                  <MetricCell icon={ArrowDown} label="Download"
                    value={state.download > 0 ? fmtN(state.download) : isRunning ? fmtN(state.instantSpeed) : "—"}
                    unit="Mbps" color="var(--indigo-l)" active={state.phase === "download"} />
                  <MetricCell icon={ArrowUp}   label="Upload"
                    value={state.upload > 0 ? fmtN(state.upload) : "—"}
                    unit="Mbps" color="var(--cyan)" active={state.phase === "upload"} />
                  <MetricCell icon={Activity}  label="Ping"
                    value={state.ping > 0 ? state.ping.toString() : "—"}
                    unit="ms" color="var(--emerald)" active={state.phase === "ping"} />
                  <MetricCell icon={WaveIcon}  label="Jitter"
                    value={state.jitter > 0 ? state.jitter.toFixed(1) : "—"}
                    unit="ms" color="var(--violet)" active={false} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Idle: "what we measure" strip ── */}
            {state.phase === "idle" && !hasInfo && (
              <div className="mt-8 grid grid-cols-4 divide-x"
                style={{ borderTop: "1px solid var(--border)" }}>
                {[
                  { icon: ArrowDown, label: "Download", desc: "Data arrives",  color: "var(--indigo-l)" },
                  { icon: ArrowUp,   label: "Upload",   desc: "Data leaves",   color: "var(--cyan)" },
                  { icon: Activity,  label: "Ping",     desc: "Latency",       color: "var(--emerald)" },
                  { icon: WaveIcon,  label: "Jitter",   desc: "Consistency",   color: "var(--violet)" },
                ].map(({ icon: Icon, label, desc, color }) => (
                  <div key={label} className="px-4 py-5 text-center">
                    <Icon size={14} className="mx-auto mb-2" style={{ color }} strokeWidth={2} />
                    <div className="font-semibold text-sm mb-0.5" style={{ color: "var(--text-1)" }}>{label}</div>
                    <div className="text-[11px]" style={{ color: "var(--text-3)" }}>{desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* ── Results card (after test) ── */}
        <AnimatePresence>
          {showResults && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* Connection info */}
              {state.ip && (
                <div className="glass shine relative rounded-2xl p-5 overflow-hidden">
                  <p className="text-[10px] font-bold tracking-widest uppercase mb-4" style={{ color: "var(--text-3)" }}>Connection Info</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: Globe,  label: "IP Address", value: state.ip },
                      { icon: Server, label: "Provider",   value: state.isp || "Unknown" },
                      { icon: MapPin, label: "Location",   value: [state.city, state.country].filter(Boolean).join(", ") || "Unknown" },
                      { icon: Wifi,   label: "Protocol",   value: "IPv4" },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-lg mt-0.5 shrink-0"
                          style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                          <Icon size={11} style={{ color: "var(--indigo-l)" }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] mb-0.5" style={{ color: "var(--text-3)" }}>{label}</p>
                          <p className="text-sm font-semibold truncate" style={{ color: "var(--text-1)" }}>{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quality score */}
              {quality && (
                <div className="glass shine relative rounded-2xl p-5 overflow-hidden">
                  <p className="text-[10px] font-bold tracking-widest uppercase mb-4" style={{ color: "var(--text-3)" }}>Quality Rating</p>
                  <div className="flex items-center gap-4 mb-4">
                    <div>
                      <p className="font-black text-2xl" style={{ color: quality.color }}>{quality.label}</p>
                      <p className="text-xs mt-0.5 leading-snug max-w-[160px]" style={{ color: "var(--text-2)" }}>{quality.description}</p>
                    </div>
                    <ScoreRing score={quality.score} color={quality.color} />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(QUALITY_CASES[quality.label] || QUALITY_CASES.Average).map(({ icon, label, ok }) => (
                      <div key={label} className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px]"
                        style={{
                          background: ok ? "rgba(52,211,153,0.06)"  : "rgba(251,113,133,0.06)",
                          border:     `1px solid ${ok ? "rgba(52,211,153,0.18)" : "rgba(251,113,133,0.12)"}`,
                        }}>
                        <span>{icon}</span>
                        <span className="flex-1" style={{ color: "var(--text-2)" }}>{label}</span>
                        <span style={{ color: ok ? "var(--emerald)" : "var(--text-3)", fontSize: 10 }}>{ok ? "✓" : "✗"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── History ── */}
        {history.length > 1 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 glass rounded-2xl px-6 py-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color: "var(--text-3)" }}>Session History</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>{history.length} tests</p>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-0.5">
              {history.map((h, i) => (
                <div key={i} className="shrink-0 rounded-xl px-4 py-2.5 text-center min-w-[80px]"
                  style={{ background: i === history.length - 1 ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.03)",
                           border: `1px solid ${i === history.length - 1 ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.06)"}` }}>
                  <p className="text-[10px] mb-1" style={{ color: "var(--text-3)" }}>{h.label}</p>
                  <p className="font-black text-sm" style={{ color: "var(--text-1)" }}>{fmtN(h.download)}</p>
                  <p className="text-[10px]" style={{ color: "var(--text-3)" }}>Mbps</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   STATS BAR
═══════════════════════════════════════════════════════════════════════ */
function StatsBar() {
  return (
    <div style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "rgba(9,12,24,0.75)" }}>
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 text-center">
          {[
            { value: "1.2M+",    label: "Tests Today",     color: "var(--indigo-l)" },
            { value: "47 ms",    label: "Avg Ping",         color: "var(--cyan)" },
            { value: "182 Mbps", label: "Avg Download",     color: "var(--violet)" },
            { value: "99.9%",    label: "Uptime",           color: "var(--emerald)" },
          ].map(({ value, label, color }) => (
            <div key={label}>
              <p className="text-2xl font-black" style={{ color }}>{value}</p>
              <p className="text-xs font-medium mt-0.5" style={{ color: "var(--text-3)" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   TOOLS SECTION
═══════════════════════════════════════════════════════════════════════ */
function ToolsSection() {
  const tools = [
    { href: "/tools/my-ip",      icon: Globe,   title: "What's My IP",  desc: "Your public IP, ISP, city and country — instantly.",         color: "var(--indigo-l)" },
    { href: "/tools/ping-test",  icon: Radio,   title: "Ping Test",     desc: "Live latency graph with min, max, average, and packet loss.", color: "var(--cyan)" },
    { href: "/tools/dns-lookup", icon: Search,  title: "DNS Lookup",    desc: "Resolve A, MX, TXT, NS, CNAME & SOA records for any domain.", color: "var(--violet)" },
    { href: "/tools/ip-lookup",  icon: MapPin,  title: "IP Lookup",     desc: "Full intelligence on any IP: ISP, ASN, proxy & VPN detect.",  color: "var(--emerald)" },
    { href: "/tools",            icon: Network, title: "Traceroute",    desc: "Visualize the network path your packets take.",               color: "var(--amber)", soon: true },
    { href: "/tools",            icon: Shield,  title: "Port Checker",  desc: "Check if specific ports are open or closed on any host.",    color: "var(--rose)",  soon: true },
  ];
  return (
    <Section eyebrow="Network Tools" title="Everything you need to diagnose your connection"
      sub="Professional tools built for engineers, IT teams, and everyday users.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
        {tools.map(({ href, icon: Icon, title, desc, color, soon }) => (
          <Link key={href + title} href={href}>
            <div className="glass hover-lift rounded-2xl p-6 h-full relative overflow-hidden cursor-pointer group"
              style={{ border: "1px solid var(--border)" }}>
              <div className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: `linear-gradient(90deg, transparent, ${color}55, transparent)` }} />
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 rounded-xl" style={{ background: `${color}14`, border: `1px solid ${color}22` }}>
                  <Icon size={17} style={{ color }} />
                </div>
                {soon && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full stat-pill">Soon</span>
                )}
              </div>
              <h3 className="font-bold text-[15px] mb-1.5 group-hover:text-[var(--indigo-l)] transition-colors" style={{ color: "var(--text-1)" }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{desc}</p>
              <div className="flex items-center gap-1 mt-4 text-xs font-semibold" style={{ color: soon ? "var(--text-3)" : color }}>
                {soon ? "Coming soon" : "Open tool"} {!soon && <ChevronRight size={11} />}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FEATURES
═══════════════════════════════════════════════════════════════════════ */
function FeaturesSection() {
  const features = [
    { icon: Zap,     color: "var(--indigo-l)", title: "Real measurements",  desc: "4 parallel TCP streams for download, 3 for upload. 90th-percentile reporting — same methodology as Speedtest.net." },
    { icon: Shield,  color: "var(--cyan)",     title: "Privacy first",      desc: "Zero accounts required. No data sold. Results processed ephemerally. GDPR compliant by design." },
    { icon: Clock,   color: "var(--violet)",   title: "Fast & lightweight",  desc: "Instant page load, zero render blocking. Full results in under 20 seconds on any connection." },
    { icon: Globe,   color: "var(--emerald)",  title: "Global accuracy",    desc: "Results reflect actual TCP throughput including protocol overhead — not raw theoretical layer 1 speed." },
    { icon: Activity,color: "var(--amber)",    title: "Precise latency",    desc: "12 probes, warmup discard, outlier trimming, RFC 3550 jitter formula. ICMP-quality over HTTP." },
    { icon: Network, color: "var(--rose)",     title: "Open methodology",   desc: "Our full measurement algorithm is documented at /infrastructure. No black boxes." },
  ];
  return (
    <Section eyebrow="Why SpeedConnect.ai" title="Built different" sub="Most speed tests show you what you want to see. We show you what's actually happening."
      dark>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
        {features.map(({ icon: Icon, color, title, desc }) => (
          <div key={title} className="glass hover-lift rounded-2xl p-6 relative overflow-hidden group"
            style={{ border: "1px solid var(--border)" }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ background: `radial-gradient(ellipse at top left, ${color}09, transparent 60%)` }} />
            <div className="p-2.5 rounded-xl mb-4 w-fit" style={{ background: `${color}12`, border: `1px solid ${color}1e` }}>
              <Icon size={17} style={{ color }} />
            </div>
            <h3 className="font-bold text-[15px] mb-2" style={{ color: "var(--text-1)" }}>{title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   TESTIMONIALS
═══════════════════════════════════════════════════════════════════════ */
const TESTIMONIALS = [
  { name: "Alex R.",   role: "Network Engineer",   init: "AR", text: "Finally a speed test that reports real TCP throughput instead of inflated marketing numbers. Transparent and accurate." },
  { name: "Jamie L.",  role: "Remote Worker",       init: "JL", text: "I use it every morning before client calls. Far more reliable than the big-name tests." },
  { name: "Sam T.",    role: "IT Administrator",    init: "ST", text: "DNS and IP tools are incredibly useful for quick diagnostics. Clean, fast, no ads. Love it." },
  { name: "Maya K.",   role: "Content Creator",     init: "MK", text: "Helped me prove to my ISP they weren't delivering the speeds I was paying for." },
  { name: "Chris P.",  role: "Software Developer",  init: "CP", text: "Minimal, fast, accurate. No signup. The API routes are clean and easy to understand." },
  { name: "Jordan W.", role: "Fiber ISP Customer",  init: "JW", text: "The jitter measurement finally helped me debug my gaming latency spikes. Excellent tool." },
];

function TestimonialsSection() {
  return (
    <Section eyebrow="Testimonials" title="Trusted by engineers & everyday users"
      sub="Join over a million people who rely on SpeedConnect.ai every day.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
        {TESTIMONIALS.map(({ name, role, init, text }) => (
          <div key={name} className="glass hover-lift rounded-2xl p-6 relative overflow-hidden"
            style={{ border: "1px solid var(--border)" }}>
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.25), transparent)" }} />
            <div className="flex gap-0.5 mb-4">
              {[0,1,2,3,4].map(i => <Star key={i} size={12} fill="var(--amber)" style={{ color: "var(--amber)" }} />)}
            </div>
            <p className="text-sm leading-relaxed mb-5 italic" style={{ color: "var(--text-2)" }}>&ldquo;{text}&rdquo;</p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                style={{ background: "linear-gradient(135deg, var(--indigo), var(--cyan))" }}>
                {init}
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>{name}</p>
                <p className="text-xs" style={{ color: "var(--text-3)" }}>{role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   FAQ
═══════════════════════════════════════════════════════════════════════ */
const FAQS = [
  { q: "How accurate is SpeedConnect.ai?",
    a: "We use real TCP data transfers — 4 parallel streams for download, 3 for upload — measured over 10 and 8 seconds respectively. Results match Speedtest.net within 5-10% for most connections." },
  { q: "Why might my result differ from my ISP's advertised speed?",
    a: "ISPs advertise theoretical maximum speeds under ideal conditions. Actual speed depends on router quality, WiFi interference, server distance, network congestion, and device hardware." },
  { q: "What is jitter and why does it matter?",
    a: "Jitter is the variation in your ping over time. Low jitter (< 5ms) means a stable connection ideal for gaming and video calls. High jitter causes choppy video and lag spikes." },
  { q: "Do I need to create an account?",
    a: "No. SpeedConnect.ai requires zero signup. Your test results are displayed on-screen and we don't store personal data tied to your identity." },
  { q: "How often should I run a speed test?",
    a: "For general users: test when you notice slow performance. For ISP diagnostics: test at different times of day — especially 7–10 PM peak hours — over several days to identify patterns." },
  { q: "Why is my upload speed much lower than download?",
    a: "Normal for cable and DSL — asymmetric by design. Fiber typically offers symmetric speeds. Upload matters most for video calls and cloud backups." },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Section eyebrow="FAQ" title="Common questions"
      sub="Everything you need to know about internet speed testing.">
      <div className="max-w-3xl mx-auto mt-12 glass rounded-2xl overflow-hidden"
        style={{ border: "1px solid var(--border)" }}>
        {FAQS.map(({ q, a }, i) => (
          <div key={i} className="faq-row">
            <button className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02]"
              onClick={() => setOpen(open === i ? null : i)}>
              <span className="font-semibold text-sm" style={{ color: "var(--text-1)" }}>{q}</span>
              <span className="shrink-0 p-1 rounded-lg transition-all"
                style={{
                  background: open === i ? "rgba(99,102,241,0.14)" : "transparent",
                  color:      open === i ? "var(--indigo-l)" : "var(--text-3)",
                }}>
                {open === i ? <Minus size={13} /> : <Plus size={13} />}
              </span>
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                  <p className="px-6 pb-5 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   SHARED HELPERS
═══════════════════════════════════════════════════════════════════════ */
function Section({ eyebrow, title, sub, dark, children }: {
  eyebrow: string; title: string; sub: string; dark?: boolean; children: React.ReactNode;
}) {
  return (
    <section className={`py-24 px-4 ${dark ? "" : ""}`}
      style={{ borderTop: "1px solid var(--border)", background: dark ? "rgba(9,12,24,0.5)" : "transparent" }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 text-[11px] font-bold tracking-widest uppercase stat-pill">
            {eyebrow}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3" style={{ color: "var(--text-1)" }}>{title}</h2>
          <p className="text-base leading-relaxed" style={{ color: "var(--text-2)" }}>{sub}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

function MetricCell({ icon: Icon, label, value, unit, color, active }: {
  icon: React.ElementType; label: string; value: string; unit: string; color: string; active: boolean;
}) {
  return (
    <div className="px-4 py-5 text-center transition-all duration-300"
      style={{ background: active ? `${color}0a` : "transparent" }}>
      <div className="flex justify-center mb-2">
        <Icon size={13} style={{ color: active ? color : "var(--text-3)" }} strokeWidth={2} />
      </div>
      <p className="text-[10px] font-bold tracking-widest uppercase mb-2"
        style={{ color: active ? color : "var(--text-3)" }}>{label}</p>
      <p className="font-black text-[30px] leading-none tabular-nums"
        style={{ color: value === "—" ? "var(--text-3)" : "var(--text-1)" }}>
        {value}
      </p>
      <p className="text-[11px] mt-1 font-mono tracking-wider" style={{ color: "var(--text-3)" }}>{unit}</p>
    </div>
  );
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const fill = (score / 100) * c;
  return (
    <div className="relative shrink-0 w-16 h-16">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={`${fill} ${c}`} transform="rotate(-90 32 32)"
          style={{ filter: `drop-shadow(0 0 5px ${color})` }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-black text-sm" style={{ color }}>{score}</span>
      </div>
    </div>
  );
}

function PhaseLabel({ phase }: { phase: string }) {
  const map: Record<string, { text: string; color: string }> = {
    idle:     { text: "Ready",               color: "var(--text-3)" },
    warmup:   { text: "Warming up…",         color: "var(--indigo-l)" },
    ping:     { text: "Measuring latency…",  color: "var(--cyan)" },
    download: { text: "Download test…",      color: "var(--indigo-l)" },
    upload:   { text: "Upload test…",        color: "var(--cyan)" },
    complete: { text: "Test complete",        color: "var(--emerald)" },
    error:    { text: "Test failed",          color: "var(--rose)" },
  };
  const { text, color } = map[phase] || map.idle;
  return (
    <span className="font-semibold text-sm" style={{ color }}>{text}</span>
  );
}

function WaveIcon({ size = 16, style, strokeWidth = 2 }: { size?: number; style?: React.CSSProperties; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2"/>
      <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2"/>
      <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2"/>
    </svg>
  );
}

const fmtN = (v: number) => v >= 100 ? Math.round(v).toString() : v.toFixed(1);

const QUALITY_CASES: Record<string, { icon: string; label: string; ok: boolean }[]> = {
  Excellent: [
    { icon: "🎮", label: "Competitive Gaming", ok: true },
    { icon: "📹", label: "4K Video Calls",     ok: true },
    { icon: "📺", label: "8K Streaming",       ok: true },
    { icon: "☁️", label: "Cloud Sync",         ok: true },
  ],
  Good: [
    { icon: "🎮", label: "Online Gaming",  ok: true  },
    { icon: "📹", label: "HD Video Calls", ok: true  },
    { icon: "📺", label: "4K Streaming",   ok: true  },
    { icon: "☁️", label: "Cloud Backup",   ok: true  },
  ],
  Average: [
    { icon: "🎮", label: "Casual Gaming",  ok: false },
    { icon: "📹", label: "Video Calls",    ok: true  },
    { icon: "📺", label: "HD Streaming",   ok: true  },
    { icon: "📧", label: "Email & Browse", ok: true  },
  ],
  Poor: [
    { icon: "🎮", label: "Gaming",       ok: false },
    { icon: "📹", label: "Video Calls",  ok: false },
    { icon: "📺", label: "Streaming",    ok: false },
    { icon: "📧", label: "Basic Browse", ok: true  },
  ],
};
