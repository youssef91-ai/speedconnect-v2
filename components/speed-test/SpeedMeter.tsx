"use client";
import { motion, AnimatePresence } from "framer-motion";
import SpeedGauge from "./SpeedGauge";
import { TestPhase } from "@/lib/hooks/useSpeedTest";
import { Download, Upload, Zap } from "lucide-react";

interface SpeedMeterProps {
  phase: TestPhase;
  instantSpeed: number;
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  progress: number;
}

const PHASES: Record<TestPhase, { label: string; sub: string; color: string }> = {
  idle:     { label: "Ready",              sub: "Press Start to begin",           color: "var(--text-muted)" },
  warmup:   { label: "Warming up…",        sub: "Opening connections",             color: "var(--indigo-light)" },
  ping:     { label: "Measuring latency",  sub: "Testing ping & jitter",           color: "var(--cyan)" },
  download: { label: "Download",           sub: "Measuring download throughput",   color: "var(--indigo-light)" },
  upload:   { label: "Upload",             sub: "Measuring upload throughput",     color: "var(--cyan)" },
  complete: { label: "Complete",           sub: "Your results are ready",          color: "#34d399" },
  error:    { label: "Error",              sub: "Something went wrong",            color: "#fb7185" },
};

const fmt = (v: number) => v === 0 ? "—" : v >= 100 ? Math.round(v).toString() : v.toFixed(1);

export default function SpeedMeter({
  phase, instantSpeed, download, upload, ping, jitter, progress,
}: SpeedMeterProps) {
  const isActive = phase === "download" || phase === "upload";
  const gaugeVal = isActive ? instantSpeed : phase === "complete" ? download : 0;
  const maxVal   = phase === "complete" ? Math.max(200, download * 1.25) : 200;
  const hasData  = download > 0 || upload > 0 || ping > 0;
  const { label, sub, color } = PHASES[phase];

  return (
    <div className="flex flex-col items-center w-full">

      {/* ── Gauge ── */}
      <div className="relative">
        {isActive && (
          <div className="absolute inset-[-20px] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)",
              animation: "pulse 2.5s ease-in-out infinite",
            }} />
        )}
        {phase === "warmup" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-24 h-24 rounded-full border border-brand-indigo/20 animate-spin-slow" />
            <div className="absolute w-16 h-16 rounded-full border border-brand-cyan/15 animate-spin-slow-rev" />
          </div>
        )}
        <SpeedGauge value={gaugeVal} maxValue={maxVal}
          unit={phase === "ping" ? "ms" : "Mbps"} phase={phase} size={300} />
      </div>

      {/* ── Phase label ── */}
      <AnimatePresence mode="wait">
        <motion.div key={phase}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="text-center mt-0 mb-4 min-h-[44px]">
          <p className="font-semibold text-[15px]" style={{ color }}>{label}</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>
          {(phase === "download" || phase === "upload" || phase === "warmup") && (
            <div className="mt-2.5 flex justify-center gap-1.5">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full wave-dot"
                  style={{ background: color }} />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Progress bar ── */}
      {!["idle","complete","error"].includes(phase) && (
        <div className="w-full max-w-sm mb-5 px-2">
          <div className="flex justify-between text-[10px] text-[var(--text-muted)] mb-1.5">
            <span className="font-medium">
              {phase === "warmup" ? "Warmup" : phase === "ping" ? "Latency" : phase === "download" ? "Download" : "Upload"}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1 rounded-full bg-white/[0.05] overflow-hidden">
            <motion.div className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #6366f1, #22d3ee)" }}
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }} />
          </div>
        </div>
      )}

      {/* ── Metric cards ── */}
      <AnimatePresence>
        {hasData && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-xl">
            <Card icon={Download} label="Download" value={fmt(download)} unit="Mbps"
              color="#6366f1" active={phase === "download"} live={isActive && phase === "download" ? instantSpeed : undefined} />
            <Card icon={Upload}   label="Upload"   value={fmt(upload)}   unit="Mbps"
              color="#22d3ee" active={phase === "upload"}   live={isActive && phase === "upload"   ? instantSpeed : undefined} />
            <Card icon={PingIcon} label="Ping"     value={ping > 0   ? ping.toString()   : "—"} unit="ms"
              color="#34d399" active={phase === "ping"} />
            <Card icon={Zap}      label="Jitter"   value={jitter > 0 ? jitter.toFixed(1) : "—"} unit="ms"
              color="#a78bfa" active={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Card({ icon: Icon, label, value, unit, color, active, live }: {
  icon: React.ElementType; label: string; value: string; unit: string;
  color: string; active: boolean; live?: number;
}) {
  const displayVal = live !== undefined && live > 0
    ? (live >= 100 ? Math.round(live).toString() : live.toFixed(1))
    : value;

  return (
    <div className="rounded-2xl p-4 text-center transition-all duration-300"
      style={{
        background:  active ? `${color}0f` : "rgba(255,255,255,0.025)",
        border:      `1px solid ${active ? `${color}35` : "rgba(255,255,255,0.07)"}`,
        boxShadow:   active ? `0 0 20px ${color}18` : "none",
      }}>
      <div className="flex justify-center mb-2">
        <Icon size={13} style={{ color: active ? color : "var(--text-muted)" }} strokeWidth={2} />
      </div>
      <div className="text-[10px] font-semibold tracking-widest uppercase mb-1.5"
        style={{ color: active ? color : "var(--text-muted)" }}>
        {label}
      </div>
      <div className="font-black text-[28px] leading-none tabular-nums transition-all duration-150"
        style={{ color: displayVal === "—" ? "var(--text-muted)" : "white" }}>
        {displayVal}
      </div>
      <div className="text-[10px] text-[var(--text-muted)] mt-1 font-mono tracking-wider">{unit}</div>
    </div>
  );
}

function PingIcon({ size = 16, style, strokeWidth = 2 }: { size?: number; style?: React.CSSProperties; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}
