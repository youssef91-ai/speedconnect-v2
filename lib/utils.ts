import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSpeed(mbps: number): string {
  if (mbps >= 1000) return `${(mbps / 1000).toFixed(2)} Gbps`;
  if (mbps >= 100) return `${Math.round(mbps)} Mbps`;
  return `${mbps.toFixed(1)} Mbps`;
}

export function getConnectionQuality(download: number, upload: number, ping: number): {
  label: string; color: string; description: string; score: number;
} {
  let score = 0;
  // Download: 0-40 pts
  if      (download >= 500) score += 40;
  else if (download >= 100) score += 35;
  else if (download >= 50)  score += 28;
  else if (download >= 25)  score += 20;
  else if (download >= 10)  score += 12;
  else                      score += 4;
  // Upload: 0-30 pts
  if      (upload >= 100) score += 30;
  else if (upload >= 50)  score += 25;
  else if (upload >= 20)  score += 18;
  else if (upload >= 10)  score += 12;
  else if (upload >= 5)   score += 6;
  else                    score += 2;
  // Ping: 0-30 pts
  if      (ping <= 10)  score += 30;
  else if (ping <= 20)  score += 26;
  else if (ping <= 50)  score += 20;
  else if (ping <= 100) score += 13;
  else if (ping <= 150) score += 7;
  else                  score += 2;

  if (score >= 85) return { label: "Excellent", color: "#34d399", description: "Perfect for 4K streaming, competitive gaming, and video calls", score };
  if (score >= 65) return { label: "Good",      color: "#6366f1", description: "Great for HD streaming and most online activities", score };
  if (score >= 42) return { label: "Average",   color: "#fbbf24", description: "Suitable for browsing and standard definition streaming", score };
  return              { label: "Poor",      color: "#fb7185", description: "May struggle with video calls and streaming", score };
}

export function generateTestId(): string {
  return `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Percentile from a sorted numeric array */
export function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
}

/** RFC 3550 inter-arrival jitter (running average) */
export function rfc3550Jitter(samples: number[]): number {
  if (samples.length < 2) return 0;
  let jitter = 0;
  for (let i = 1; i < samples.length; i++) {
    const d = Math.abs(samples[i] - samples[i - 1]);
    jitter += (d - jitter) / 16;           // 1/16 smoothing factor
  }
  return Math.round(jitter * 10) / 10;
}

export type SpeedTestResult = {
  id: string;
  download: number;   // Mbps
  upload: number;     // Mbps
  ping: number;       // ms
  jitter: number;     // ms
  ip: string;
  isp: string;
  country: string;
  city: string;
  serverId: string;
  serverName: string;
  timestamp: number;
  quality: ReturnType<typeof getConnectionQuality>;
};
