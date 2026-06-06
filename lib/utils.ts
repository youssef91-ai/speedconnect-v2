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
  label: string;
  color: string;
  description: string;
  score: number;
} {
  // Score based on download, upload, and ping
  let score = 0;
  if (download >= 100) score += 40;
  else if (download >= 50) score += 30;
  else if (download >= 25) score += 20;
  else if (download >= 10) score += 10;
  else score += 5;

  if (upload >= 50) score += 30;
  else if (upload >= 20) score += 22;
  else if (upload >= 10) score += 15;
  else if (upload >= 5) score += 8;
  else score += 3;

  if (ping <= 20) score += 30;
  else if (ping <= 50) score += 22;
  else if (ping <= 100) score += 15;
  else if (ping <= 150) score += 8;
  else score += 3;

  if (score >= 80) return { label: "Excellent", color: "#10b981", description: "Perfect for 4K streaming, gaming, and video calls", score };
  if (score >= 60) return { label: "Good", color: "#3b82f6", description: "Great for HD streaming and most online activities", score };
  if (score >= 40) return { label: "Average", color: "#f59e0b", description: "Suitable for browsing and standard definition streaming", score };
  return { label: "Poor", color: "#ef4444", description: "May struggle with video calls and streaming", score };
}

export function speedToAngle(speed: number, maxSpeed: number = 200): number {
  const percentage = Math.min(speed / maxSpeed, 1);
  return -135 + (percentage * 270);
}

export function generateTestId(): string {
  return `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export type SpeedTestResult = {
  id: string;
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  ip: string;
  isp: string;
  country: string;
  city: string;
  timestamp: Date;
  quality: ReturnType<typeof getConnectionQuality>;
};
