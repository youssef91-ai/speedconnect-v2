"use client";
import { motion } from "framer-motion";

interface Quality { label: string; color: string; description: string; score: number; }
interface Props { quality: Quality; download: number; upload: number; ping: number; }

const USE_CASES: Record<string, { icon: string; label: string; ok: boolean }[]> = {
  Excellent: [
    { icon: "🎮", label: "Competitive Gaming", ok: true },
    { icon: "📹", label: "4K Video Calls",     ok: true },
    { icon: "📺", label: "8K Streaming",       ok: true },
    { icon: "☁️", label: "Cloud Sync",         ok: true },
  ],
  Good: [
    { icon: "🎮", label: "Online Gaming", ok: true },
    { icon: "📹", label: "HD Video Calls", ok: true },
    { icon: "📺", label: "4K Streaming",  ok: true },
    { icon: "☁️", label: "Cloud Backup",  ok: true },
  ],
  Average: [
    { icon: "🎮", label: "Casual Gaming",  ok: false },
    { icon: "📹", label: "Video Calls",    ok: true },
    { icon: "📺", label: "HD Streaming",   ok: true },
    { icon: "📧", label: "Email & Browse", ok: true },
  ],
  Poor: [
    { icon: "🎮", label: "Gaming",      ok: false },
    { icon: "📹", label: "Video Calls", ok: false },
    { icon: "📺", label: "Streaming",   ok: false },
    { icon: "📧", label: "Basic Browse",ok: true },
  ],
};

export default function QualityRating({ quality }: Props) {
  const cases = USE_CASES[quality.label] ?? USE_CASES.Average;
  const dashLen = (quality.score / 100) * 220;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
      className="glass rounded-2xl p-5 relative overflow-hidden card-highlight">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-4">Quality Rating</p>

      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="font-black text-2xl" style={{ color: quality.color }}>{quality.label}</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-[160px] leading-snug">{quality.description}</p>
        </div>
        <div className="relative w-16 h-16">
          <svg width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7" />
            <circle cx="32" cy="32" r="28" fill="none"
              stroke={quality.color} strokeWidth="7" strokeLinecap="round"
              strokeDasharray={`${dashLen} 999`}
              transform="rotate(-90 32 32)"
              style={{ filter: `drop-shadow(0 0 5px ${quality.color})` }} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-black text-sm" style={{ color: quality.color }}>{quality.score}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {cases.map(({ icon, label, ok }) => (
          <div key={label} className="flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs"
            style={{
              background: ok ? "rgba(52,211,153,0.06)" : "rgba(251,113,133,0.06)",
              border: `1px solid ${ok ? "rgba(52,211,153,0.18)" : "rgba(251,113,133,0.12)"}`,
            }}>
            <span className="text-sm">{icon}</span>
            <span className="flex-1 text-[var(--text-secondary)]">{label}</span>
            <span style={{ color: ok ? "#34d399" : "#6b7280", fontSize: 11 }}>{ok ? "✓" : "✗"}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
