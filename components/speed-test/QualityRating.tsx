"use client";
import { motion } from "framer-motion";

interface QualityRatingProps {
  quality: {
    label: string;
    color: string;
    description: string;
    score: number;
  };
  download: number;
  upload: number;
  ping: number;
}

const useCaseIcons: Record<string, { icon: string; label: string; supported: boolean }[]> = {
  Excellent: [
    { icon: "🎮", label: "Competitive Gaming", supported: true },
    { icon: "📹", label: "4K Video Calls", supported: true },
    { icon: "📺", label: "4K Streaming", supported: true },
    { icon: "☁️", label: "Cloud Backup", supported: true },
  ],
  Good: [
    { icon: "🎮", label: "Casual Gaming", supported: true },
    { icon: "📹", label: "HD Video Calls", supported: true },
    { icon: "📺", label: "HD Streaming", supported: true },
    { icon: "☁️", label: "Cloud Backup", supported: true },
  ],
  Average: [
    { icon: "🎮", label: "Gaming", supported: false },
    { icon: "📹", label: "Video Calls", supported: true },
    { icon: "📺", label: "SD Streaming", supported: true },
    { icon: "📧", label: "Email & Browse", supported: true },
  ],
  Poor: [
    { icon: "🎮", label: "Gaming", supported: false },
    { icon: "📹", label: "Video Calls", supported: false },
    { icon: "📺", label: "Streaming", supported: false },
    { icon: "📧", label: "Basic Browse", supported: true },
  ],
};

export default function QualityRating({ quality, download, upload, ping }: QualityRatingProps) {
  const useCases = useCaseIcons[quality.label] || useCaseIcons.Average;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className="glass rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-1">
            Connection Quality
          </div>
          <div className="font-display font-700 text-2xl" style={{ color: quality.color }}>
            {quality.label}
          </div>
          <div className="text-sm text-[var(--text-secondary)] mt-1">{quality.description}</div>
        </div>
        <div className="relative">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            <circle 
              cx="40" cy="40" r="34" fill="none" 
              stroke={quality.color} strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(quality.score / 100) * 213.6} 213.6`}
              transform="rotate(-90 40 40)"
              style={{ filter: `drop-shadow(0 0 6px ${quality.color})` }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display font-700 text-lg" style={{ color: quality.color }}>
              {quality.score}
            </span>
          </div>
        </div>
      </div>

      {/* Use cases */}
      <div className="grid grid-cols-2 gap-2">
        {useCases.map(({ icon, label, supported }) => (
          <div 
            key={label}
            className="flex items-center gap-2 p-2.5 rounded-xl text-sm"
            style={{ 
              background: supported ? "rgba(16, 185, 129, 0.06)" : "rgba(239, 68, 68, 0.06)",
              border: `1px solid ${supported ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.15)"}`,
            }}
          >
            <span>{icon}</span>
            <span className="text-xs" style={{ color: supported ? "#10b981" : "#6b7280" }}>{label}</span>
            <span className="ml-auto text-xs">{supported ? "✓" : "✗"}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
