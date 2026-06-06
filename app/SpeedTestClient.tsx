"use client";
import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, StopCircle, Zap, ChevronDown } from "lucide-react";
import SpeedMeter from "@/components/speed-test/SpeedMeter";
import ConnectionInfo from "@/components/speed-test/ConnectionInfo";
import QualityRating from "@/components/speed-test/QualityRating";
import SpeedHistoryChart from "@/components/speed-test/SpeedHistoryChart";
import { useSpeedTest } from "@/lib/hooks/useSpeedTest";
import Link from "next/link";

type HistoryEntry = { label: string; download: number; upload: number; ping: number };

export default function SpeedTestClient() {
  const { state, quality, runTest, stopTest, reset } = useSpeedTest();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const isRunning = state.phase !== "idle" && state.phase !== "complete" && state.phase !== "error";

  const handleRunTest = useCallback(async () => {
    await runTest();
  }, [runTest]);

  // Capture completed result into history
  const handleReset = useCallback(() => {
    if (state.phase === "complete" && state.download > 0) {
      setHistory(prev => [
        ...prev.slice(-4),
        {
          label: `Run ${prev.length + 1}`,
          download: state.download,
          upload: state.upload,
          ping: state.ping,
        },
      ]);
    }
    reset();
  }, [state, reset]);

  return (
    <div className="min-h-screen grid-bg relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full"
          style={{ background: "radial-gradient(ellipse at center, rgba(59, 130, 246, 0.06) 0%, transparent 70%)" }} />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full"
          style={{ background: "radial-gradient(circle at center, rgba(6, 182, 212, 0.04) 0%, transparent 70%)" }} />
      </div>

      {/* Hero section */}
      <section className="relative pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-blue/20 text-xs font-display text-brand-cyan tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
              Real-time measurement · No signup required
            </div>

            <h1 className="font-display font-800 text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-4 leading-none">
              <span className="block text-white">How Fast Is Your</span>
              <span className="block bg-gradient-to-r from-brand-blue via-brand-cyan to-blue-400 bg-clip-text text-transparent">
                Internet Speed?
              </span>
            </h1>

            <p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto">
              The most accurate speed test. Real download, upload, ping, and jitter measurements in under 20 seconds.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Speed Test Section */}
      <section className="px-4 pb-12">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main speed test panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 glass rounded-3xl p-8 relative overflow-hidden"
            >
              {/* Decorative gradient */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent" />

              <SpeedMeter
                phase={state.phase}
                instantSpeed={state.instantSpeed}
                download={state.download}
                upload={state.upload}
                ping={state.ping}
                jitter={state.jitter}
                progress={state.progress}
              />

              {/* Control buttons */}
              <div className="mt-8 flex justify-center gap-4">
                {state.phase === "idle" && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRunTest}
                    className="relative group flex items-center gap-3 px-10 py-4 rounded-2xl font-display font-700 text-lg overflow-hidden"
                    style={{
                      background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                      boxShadow: "0 0 40px rgba(59, 130, 246, 0.4), 0 4px 20px rgba(0,0,0,0.4)",
                    }}
                  >
                    <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity rounded-2xl" />
                    <Play size={20} fill="white" className="text-white" />
                    <span className="text-white">Start Speed Test</span>
                  </motion.button>
                )}
                
                {isRunning && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={stopTest}
                    className="flex items-center gap-2 px-8 py-4 rounded-2xl glass border border-red-500/30 text-red-400 hover:bg-red-500/10 font-display font-600 transition-all"
                  >
                    <StopCircle size={18} />
                    Stop Test
                  </motion.button>
                )}

                {(state.phase === "complete" || state.phase === "error") && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                    className="flex items-center gap-3 px-10 py-4 rounded-2xl font-display font-700 text-lg text-white transition-all"
                    style={{
                      background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                      boxShadow: "0 0 40px rgba(59, 130, 246, 0.4)",
                    }}
                  >
                    <RotateCcw size={18} />
                    Test Again
                  </motion.button>
                )}
              </div>

              {state.phase === "error" && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-red-400 text-sm mt-4"
                >
                  {state.error || "An error occurred. Please try again."}
                </motion.p>
              )}
            </motion.div>

            {/* Side panel */}
            <div className="space-y-4">
              {(state.ip || isRunning) && (
                <ConnectionInfo
                  ip={state.ip}
                  isp={state.isp}
                  country={state.country}
                  city={state.city}
                />
              )}

              {state.phase === "complete" && quality && (
                <QualityRating
                  quality={quality}
                  download={state.download}
                  upload={state.upload}
                  ping={state.ping}
                />
              )}

              {state.phase === "idle" && !state.ip && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass rounded-2xl p-6 text-center"
                >
                  <Zap size={32} className="text-brand-blue mx-auto mb-3 opacity-50" />
                  <h3 className="font-display font-600 mb-2">What we measure</h3>
                  <ul className="space-y-2 text-sm text-[var(--text-secondary)] text-left">
                    {[
                      ["⬇️ Download", "How fast data arrives"],
                      ["⬆️ Upload", "How fast data leaves"],
                      ["⚡ Ping", "Round-trip latency"],
                      ["〰️ Jitter", "Ping consistency"],
                    ].map(([metric, desc]) => (
                      <li key={metric} className="flex justify-between">
                        <span className="font-display">{metric}</span>
                        <span className="text-[var(--text-muted)]">{desc}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* History chart section */}
      {history.length > 0 && (
        <section className="px-4 pb-4">
          <div className="max-w-5xl mx-auto">
            <SpeedHistoryChart data={history} />
          </div>
        </section>
      )}

      {/* Tools preview section */}
      <section className="px-4 py-16 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display font-700 text-3xl mb-3">Network Tools</h2>
            <p className="text-[var(--text-secondary)]">Everything you need to diagnose your connection</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: "/tools/my-ip", icon: "🌐", title: "What's My IP", desc: "Find your public IP address and location" },
              { href: "/tools/ping-test", icon: "⚡", title: "Ping Test", desc: "Measure latency to any server" },
              { href: "/tools/dns-lookup", icon: "🔍", title: "DNS Lookup", desc: "Resolve DNS records instantly" },
              { href: "/tools/ip-lookup", icon: "🗺️", title: "IP Lookup", desc: "Get details on any IP address" },
            ].map(tool => (
              <Link key={tool.href} href={tool.href}>
                <motion.div
                  whileHover={{ y: -4, borderColor: "rgba(59, 130, 246, 0.3)" }}
                  className="glass rounded-2xl p-5 cursor-pointer h-full transition-all"
                >
                  <div className="text-3xl mb-3">{tool.icon}</div>
                  <h3 className="font-display font-600 mb-1 text-sm">{tool.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{tool.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why section */}
      <section className="px-4 py-16 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-700 text-3xl mb-3">Why SpeedConnect.ai?</h2>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto">
              Not all speed tests are equal. Here's what makes ours different.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: "🎯", title: "Real Measurements", desc: "We use actual data transfer to measure your speed — not simulated values. Multi-connection parallel testing for accuracy." },
              { icon: "🔒", title: "Privacy First", desc: "No accounts required. We don't sell your data. Test results are yours alone. Minimal data retention." },
              { icon: "⚡", title: "Lightning Fast", desc: "Our lightweight app loads instantly. Get results in under 20 seconds. No Flash, no plugins, just fast." },
            ].map(item => (
              <div key={item.title} className="glass rounded-2xl p-6">
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="font-display font-600 mb-2">{item.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll indicator */}
      <motion.div 
        className="flex justify-center pb-8"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <ChevronDown size={20} className="text-[var(--text-muted)]" />
      </motion.div>
    </div>
  );
}
