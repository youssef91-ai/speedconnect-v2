"use client";
import { motion, AnimatePresence } from "framer-motion";
import SpeedGauge from "./SpeedGauge";
import { TestPhase } from "@/lib/hooks/useSpeedTest";

interface SpeedMeterProps {
  phase: TestPhase;
  instantSpeed: number;
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  progress: number;
}

const phaseLabels: Record<TestPhase, string> = {
  idle: "Ready to test",
  ping: "Measuring latency...",
  download: "Testing download...",
  upload: "Testing upload...",
  complete: "Test complete",
  error: "Test failed",
};

export default function SpeedMeter({ phase, instantSpeed, download, upload, ping, jitter, progress }: SpeedMeterProps) {
  const gaugeValue =
    phase === "download" || phase === "upload" ? instantSpeed :
    phase === "complete" ? download : 0;

  const hasResults = phase === "complete" || download > 0 || upload > 0 || ping > 0;

  return (
    <div className="flex flex-col items-center">

      {/* Gauge — centred hero element */}
      <div className="relative">
        {/* Pulse glow ring while running */}
        {(phase === "download" || phase === "upload") && (
          <div
            className="absolute inset-[-24px] rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle at center, rgba(59,130,246,0.12) 0%, transparent 70%)", animation: "pulse 2s ease-in-out infinite" }}
          />
        )}
        <SpeedGauge
          value={gaugeValue}
          maxValue={phase === "complete" ? Math.max(200, download * 1.3) : 200}
          unit={phase === "ping" ? "ms" : "Mbps"}
          phase={phase}
          size={300}
        />
      </div>

      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-3 text-center min-h-[28px]"
        >
          <p className="text-[var(--text-secondary)] font-display tracking-wide text-sm">
            {phaseLabels[phase]}
          </p>
          {(phase === "download" || phase === "upload") && (
            <div className="mt-2 flex justify-center gap-1.5">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-blue wave-dot" />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Progress bar */}
      {phase !== "idle" && phase !== "complete" && phase !== "error" && (
        <div className="w-full max-w-sm mt-4">
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="mt-1 text-center text-xs text-[var(--text-muted)]">{Math.round(progress)}%</div>
        </div>
      )}

      {/* Result cards — 4-up grid */}
      <AnimatePresence>
        {hasResults && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl"
          >
            <ResultCard label="Download" value={download > 0 ? fmtSpeed(download) : "—"} unit="Mbps" color="#3b82f6" active={phase === "download"} />
            <ResultCard label="Upload"   value={upload > 0   ? fmtSpeed(upload)   : "—"} unit="Mbps" color="#06b6d4" active={phase === "upload"} />
            <ResultCard label="Ping"     value={ping > 0     ? ping.toString()     : "—"} unit="ms"   color="#10b981" active={phase === "ping"} />
            <ResultCard label="Jitter"   value={jitter > 0   ? jitter.toFixed(1)  : "—"} unit="ms"   color="#8b5cf6" active={false} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function fmtSpeed(v: number) {
  return v >= 100 ? Math.round(v).toString() : v.toFixed(1);
}

function ResultCard({ label, value, unit, color, active }: {
  label: string; value: string; unit: string; color: string; active: boolean;
}) {
  return (
    <div
      className="rounded-2xl p-4 text-center transition-all duration-300"
      style={{
        background: active ? `${color}12` : "rgba(255,255,255,0.03)",
        border: `1px solid ${active ? `${color}50` : "rgba(255,255,255,0.07)"}`,
        boxShadow: active ? `0 0 24px ${color}22` : "none",
      }}
    >
      <div className="text-xs font-display tracking-widest uppercase mb-1.5"
        style={{ color: active ? color : "var(--text-muted)" }}>
        {label}
      </div>
      <div className="font-display font-700 text-3xl leading-none"
        style={{ color: value === "—" ? "var(--text-muted)" : "white" }}>
        {value}
      </div>
      <div className="text-xs text-[var(--text-muted)] mt-1">{unit}</div>
    </div>
  );
}
