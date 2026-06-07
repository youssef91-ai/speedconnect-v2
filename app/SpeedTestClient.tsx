"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

  const handleReset = useCallback(() => {
    if (state.phase === "complete" && state.download > 0) {
      setHistory(prev => [
        ...prev.slice(-4),
        { label: `Run ${prev.length + 1}`, download: state.download, upload: state.upload, ping: state.ping },
      ]);
    }
    reset();
  }, [state, reset]);

  return (
    <div className="min-h-screen grid-bg relative">
      {/* Ambient background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full"
          style={{ background: "radial-gradient(ellipse at center, rgba(59,130,246,0.10) 0%, transparent 65%)" }} />
        <div className="absolute top-[30%] left-[10%] w-[500px] h-[500px] rounded-full"
          style={{ background: "radial-gradient(circle at center, rgba(6,182,212,0.05) 0%, transparent 65%)" }} />
        <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] rounded-full"
          style={{ background: "radial-gradient(circle at center, rgba(139,92,246,0.04) 0%, transparent 65%)" }} />
      </div>

      {/* ─── HERO ─── */}
      <section className="relative pt-28 pb-6 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-blue/20 text-xs font-display text-brand-cyan tracking-wide mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan animate-pulse" />
            Real-time measurement · No signup required
          </div>

          <h1 className="font-display font-800 text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-4 leading-tight">
            <span className="block text-white">How Fast Is Your</span>
            <span className="block bg-gradient-to-r from-brand-blue via-brand-cyan to-blue-400 bg-clip-text text-transparent">
              Internet Speed?
            </span>
          </h1>

          <p className="text-[var(--text-secondary)] text-base sm:text-lg max-w-lg mx-auto">
            Real download, upload, ping &amp; jitter — measured in under 20 seconds.
          </p>
        </motion.div>
      </section>

      {/* ─── SPEED TEST PANEL ─── */}
      <section className="relative px-4 pb-10">
        <div className="max-w-6xl mx-auto">
          {/* Main card — full width, centred gauge */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-3xl p-6 sm:p-10 relative overflow-hidden mb-6"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent" />

            {/* Centred gauge + status */}
            <SpeedMeter
              phase={state.phase}
              instantSpeed={state.instantSpeed}
              download={state.download}
              upload={state.upload}
              ping={state.ping}
              jitter={state.jitter}
              progress={state.progress}
            />

            {/* CTA buttons */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {state.phase === "idle" && (
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleRunTest}
                  className="relative group flex items-center gap-3 px-12 py-4 rounded-2xl font-display font-700 text-lg overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                    boxShadow: "0 0 50px rgba(59,130,246,0.45), 0 4px 20px rgba(0,0,0,0.4)",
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
                  <StopCircle size={18} /> Stop Test
                </motion.button>
              )}

              {(state.phase === "complete" || state.phase === "error") && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReset}
                  className="flex items-center gap-3 px-12 py-4 rounded-2xl font-display font-700 text-lg text-white"
                  style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)", boxShadow: "0 0 40px rgba(59,130,246,0.4)" }}
                >
                  <RotateCcw size={18} /> Test Again
                </motion.button>
              )}
            </div>

            {state.phase === "error" && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-red-400 text-sm mt-4">
                {state.error || "An error occurred. Please try again."}
              </motion.p>
            )}
          </motion.div>

          {/* Side info row — appears below the main card once we have data */}
          <AnimatePresence>
            {(state.ip || (state.phase === "complete" && quality)) && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {state.ip && (
                  <ConnectionInfo ip={state.ip} isp={state.isp} country={state.country} city={state.city} />
                )}
                {state.phase === "complete" && quality && (
                  <QualityRating quality={quality} download={state.download} upload={state.upload} ping={state.ping} />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Idle side panel — "What we measure" — shown only before test starts, below card */}
          {state.phase === "idle" && !state.ip && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-4 glass rounded-2xl p-6"
            >
              <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
                {[
                  { icon: "⬇️", metric: "Download", desc: "How fast data arrives" },
                  { icon: "⬆️", metric: "Upload",   desc: "How fast data leaves" },
                  { icon: "⚡", metric: "Ping",     desc: "Round-trip latency" },
                  { icon: "〰️", metric: "Jitter",  desc: "Ping consistency" },
                ].map(({ icon, metric, desc }) => (
                  <div key={metric} className="flex items-center gap-3">
                    <span className="text-2xl">{icon}</span>
                    <div>
                      <div className="font-display font-600 text-sm text-white">{metric}</div>
                      <div className="text-xs text-[var(--text-muted)]">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ─── HISTORY CHART ─── */}
      {history.length > 0 && (
        <section className="px-4 pb-6">
          <div className="max-w-6xl mx-auto">
            <SpeedHistoryChart data={history} />
          </div>
        </section>
      )}

      {/* ─── TOOLS SECTION ─── */}
      <section className="px-4 py-20 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-700 text-3xl sm:text-4xl mb-3">Network Tools</h2>
            <p className="text-[var(--text-secondary)] text-base">Everything you need to diagnose your connection</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { href: "/tools/my-ip",      icon: "🌐", title: "What's My IP",  desc: "Find your public IP address and location" },
              { href: "/tools/ping-test",  icon: "⚡", title: "Ping Test",     desc: "Measure latency to any server" },
              { href: "/tools/dns-lookup", icon: "🔍", title: "DNS Lookup",    desc: "Resolve DNS records instantly" },
              { href: "/tools/ip-lookup",  icon: "🗺️", title: "IP Lookup",     desc: "Get details on any IP address" },
            ].map(tool => (
              <Link key={tool.href} href={tool.href}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl p-6 cursor-pointer h-full transition-all duration-300 hover:border-brand-blue/30"
                >
                  <div className="text-4xl mb-4">{tool.icon}</div>
                  <h3 className="font-display font-600 text-base mb-2">{tool.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{tool.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY SECTION ─── */}
      <section className="px-4 py-20 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-700 text-3xl sm:text-4xl mb-3">Why SpeedConnect.ai?</h2>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto">
              Not all speed tests are equal. Here&apos;s what makes ours different.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: "🎯", title: "Real Measurements", desc: "Actual data transfer across 4 parallel connections — not simulated values. What you see is what your network actually delivers." },
              { icon: "🔒", title: "Privacy First",      desc: "No accounts required. We don't sell your data. Test results are yours alone. Minimal data retention, no tracking pixels." },
              { icon: "⚡", title: "Lightning Fast",     desc: "Lightweight app, instant load. Full results in under 20 seconds. No Flash, no plugins, no nonsense." },
            ].map(item => (
              <motion.div
                key={item.title}
                whileHover={{ y: -3 }}
                className="glass rounded-2xl p-7 transition-all duration-300 hover:border-brand-blue/25"
              >
                <div className="text-4xl mb-5">{item.icon}</div>
                <h3 className="font-display font-600 text-lg mb-3">{item.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll cue */}
      <motion.div
        className="flex justify-center pb-10"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <ChevronDown size={20} className="text-[var(--text-muted)]" />
      </motion.div>
    </div>
  );
}
