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
  const gaugeValue = phase === "download" || phase === "upload" ? instantSpeed :
    phase === "complete" ? download : 0;

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Main gauge */}
      <div className="relative">
        {(phase === "download" || phase === "upload") && (
          <div className="absolute inset-0 rounded-full" style={{
            background: "radial-gradient(circle at center, rgba(59, 130, 246, 0.08) 0%, transparent 70%)",
            animation: "pulse 2s ease-in-out infinite"
          }} />
        )}
        <SpeedGauge 
          value={gaugeValue} 
          maxValue={phase === "complete" ? Math.max(200, download * 1.3) : 200}
          unit={phase === "ping" ? "ms" : "Mbps"}
          phase={phase}
          size={280}
        />
      </div>

      {/* Phase label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-center"
        >
          <p className="text-[var(--text-secondary)] font-display tracking-wide text-sm">
            {phaseLabels[phase]}
          </p>
          {(phase === "download" || phase === "upload") && (
            <div className="mt-2 flex justify-center gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-blue wave-dot" />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Progress bar */}
      {phase !== "idle" && phase !== "complete" && phase !== "error" && (
        <div className="w-full max-w-xs">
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

      {/* Results grid */}
      <AnimatePresence>
        {(phase === "complete" || download > 0 || upload > 0 || ping > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full"
          >
            <ResultCard 
              label="Download" 
              value={download > 0 ? `${download >= 100 ? Math.round(download) : download.toFixed(1)}` : "—"}
              unit="Mbps" 
              color="#3b82f6"
              active={phase === "download"} 
            />
            <ResultCard 
              label="Upload" 
              value={upload > 0 ? `${upload >= 100 ? Math.round(upload) : upload.toFixed(1)}` : "—"}
              unit="Mbps" 
              color="#06b6d4"
              active={phase === "upload"} 
            />
            <ResultCard 
              label="Ping" 
              value={ping > 0 ? ping.toString() : "—"}
              unit="ms" 
              color="#10b981"
              active={phase === "ping"} 
            />
            <ResultCard 
              label="Jitter" 
              value={jitter > 0 ? jitter.toFixed(1) : "—"}
              unit="ms" 
              color="#8b5cf6"
              active={false} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultCard({ label, value, unit, color, active }: {
  label: string; value: string; unit: string; color: string; active: boolean;
}) {
  return (
    <div 
      className="glass rounded-xl p-4 text-center transition-all duration-300"
      style={{ 
        borderColor: active ? `${color}60` : "rgba(99, 179, 237, 0.12)",
        boxShadow: active ? `0 0 20px ${color}20` : "none"
      }}
    >
      <div className="text-xs font-display tracking-widest uppercase mb-1" style={{ color: active ? color : "var(--text-muted)" }}>
        {label}
      </div>
      <div className="font-display font-700 text-2xl" style={{ color: value === "—" ? "var(--text-muted)" : "white" }}>
        {value}
      </div>
      <div className="text-xs text-[var(--text-muted)] mt-0.5">{unit}</div>
    </div>
  );
}
