"use client";
/**
 * useSpeedTest — Production-grade internet speed test hook
 *
 * Measurement methodology:
 *
 * ┌─────────────────────────────────────────────────────────────────────┐
 * │ 1. PING / LATENCY                                                   │
 * │    • 12 HEAD requests to /api/ping-test, 150ms apart                │
 * │    • Discard first 2 (TCP warmup) + top 15% (outliers)              │
 * │    • Median of remaining = reported ping                            │
 * │    • RFC 3550 inter-arrival jitter (1/16 smoothing)                 │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │ 2. DOWNLOAD                                                         │
 * │    • Warmup: 1 × 1 MB fetch to open TCP connections                 │
 * │    • Measurement: 4 parallel workers, each streaming 25 MB chunks   │
 * │    • Duration: 10 seconds hard wall                                 │
 * │    • Speed sampling: 200ms sliding window, bytes / elapsed          │
 * │    • Reported value: 90th percentile of all samples                 │
 * │      (matches Speedtest.net methodology)                            │
 * ├─────────────────────────────────────────────────────────────────────┤
 * │ 3. UPLOAD                                                           │
 * │    • Warmup: 1 × 1 MB POST                                          │
 * │    • Measurement: 3 parallel workers, each POSTing 8 MB chunks      │
 * │    • Duration: 8 seconds hard wall                                  │
 * │    • Same sliding-window + 90th-percentile approach                 │
 * │    • Cross-checked against server-reported throughput               │
 * └─────────────────────────────────────────────────────────────────────┘
 *
 * Why 90th percentile?
 * Raw average underreports because it includes slow startup samples.
 * 90th percentile captures sustained peak throughput while ignoring
 * transient spikes — the same approach used by Ookla Speedtest.
 */

import { useState, useCallback, useRef } from "react";
import { getConnectionQuality, generateTestId, percentile, rfc3550Jitter } from "@/lib/utils";

export type TestPhase = "idle" | "warmup" | "ping" | "download" | "upload" | "complete" | "error";

export type SpeedTestState = {
  phase:        TestPhase;
  ping:         number;
  jitter:       number;
  download:     number;
  upload:       number;
  progress:     number;   // 0-100 overall
  instantSpeed: number;   // live Mbps during active phase
  ip:           string;
  isp:          string;
  country:      string;
  city:         string;
  serverName:   string;
  testId:       string;
  error?:       string;
};

const INITIAL: SpeedTestState = {
  phase: "idle", ping: 0, jitter: 0, download: 0, upload: 0,
  progress: 0, instantSpeed: 0, ip: "", isp: "", country: "", city: "",
  serverName: "", testId: "",
};

// Measurement constants
const PING_COUNT      = 12;
const PING_INTERVAL   = 150;    // ms between pings
const PING_WARMUP     = 2;      // discard first N
const PING_TRIM_PCT   = 0.15;   // trim top 15%
const DL_DURATION     = 10_000; // ms
const UL_DURATION     = 8_000;  // ms
const DL_WORKERS      = 4;
const UL_WORKERS      = 3;
const DL_CHUNK        = 25_000_000;  // 25 MB per request
const UL_CHUNK        = 8_000_000;   // 8 MB per POST
const WARMUP_SIZE     = 1_000_000;   // 1 MB warmup
const WINDOW_MS       = 250;         // sliding window for instant speed
const REPORT_PCT      = 90;          // percentile for reported speed

type Sample = { t: number; bytes: number };

export function useSpeedTest() {
  const [state, setState] = useState<SpeedTestState>(INITIAL);
  const abortRef = useRef<AbortController | null>(null);

  const patch = useCallback((u: Partial<SpeedTestState>) =>
    setState(prev => ({ ...prev, ...u })), []);

  // ─── Ping ───
  const measurePing = useCallback(async (signal: AbortSignal): Promise<{ ping: number; jitter: number }> => {
    const rtts: number[] = [];

    for (let i = 0; i < PING_COUNT; i++) {
      if (signal.aborted) break;
      const t0 = performance.now();
      try {
        await fetch(`/api/ping-test?t=${Date.now()}`, { method: "HEAD", cache: "no-store", signal });
        rtts.push(performance.now() - t0);
      } catch { /* aborted or network error — skip */ }
      if (i < PING_COUNT - 1) await sleep(PING_INTERVAL);
    }

    if (!rtts.length) return { ping: 999, jitter: 99 };

    // Drop warmup probes (TCP connection setup inflates first RTTs)
    const trimmed = rtts.slice(PING_WARMUP);
    trimmed.sort((a, b) => a - b);

    // Trim top outliers
    const keep = trimmed.slice(0, Math.max(1, Math.floor(trimmed.length * (1 - PING_TRIM_PCT))));
    const med  = keep[Math.floor(keep.length / 2)];
    const jitter = rfc3550Jitter(keep);

    return { ping: Math.round(med), jitter };
  }, []);

  // ─── Download ───
  const measureDownload = useCallback(async (
    onTick: (instantMbps: number, progress: number) => void,
    signal: AbortSignal
  ): Promise<number> => {
    // Warmup — open TCP connections
    await fetch(`/api/speed-test/download?size=${WARMUP_SIZE}&t=${Date.now()}`, { signal, cache: "no-store" })
      .then(r => r.arrayBuffer()).catch(() => null);
    if (signal.aborted) return 0;

    const allSamples: Sample[] = [];
    const t0 = performance.now();
    let running = true;
    const speedSamples: number[] = [];

    const worker = async () => {
      while (running && !signal.aborted) {
        const url = `/api/speed-test/download?size=${DL_CHUNK}&t=${Date.now()}`;
        try {
          const res = await fetch(url, { signal, cache: "no-store" });
          if (!res.body) break;
          const reader = res.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done || signal.aborted || !running) break;
            const now = performance.now();
            allSamples.push({ t: now, bytes: value.length });

            // Sliding window instant speed
            const windowStart = now - WINDOW_MS;
            const window = allSamples.filter(s => s.t >= windowStart);
            if (window.length >= 2) {
              const totalWindowBytes = window.reduce((s, v) => s + v.bytes, 0);
              const windowSec = (window[window.length - 1].t - window[0].t) / 1000;
              if (windowSec > 0) {
                const mbps = (totalWindowBytes * 8) / (windowSec * 1_000_000);
                speedSamples.push(mbps);
                const elapsed = now - t0;
                onTick(mbps, Math.min((elapsed / DL_DURATION) * 100, 99));
              }
            }
          }
        } catch { if (signal.aborted) break; }
      }
    };

    const workers = Array.from({ length: DL_WORKERS }, worker);
    await sleep(DL_DURATION);
    running = false;
    await Promise.allSettled(workers);

    if (!speedSamples.length) return 0;
    speedSamples.sort((a, b) => a - b);
    return Math.round(percentile(speedSamples, REPORT_PCT) * 10) / 10;
  }, []);

  // ─── Upload ───
  const measureUpload = useCallback(async (
    onTick: (instantMbps: number, progress: number) => void,
    signal: AbortSignal
  ): Promise<number> => {
    // Pre-generate upload payload once (non-compressible LCG)
    const mkPayload = (size: number) => {
      const buf = new Uint8Array(size);
      let seed = 0xfeedcafe >>> 0;
      for (let i = 0; i < size; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        buf[i] = seed & 0xff;
      }
      return buf;
    };

    const warmupData = mkPayload(WARMUP_SIZE);
    const chunkData  = mkPayload(UL_CHUNK);

    // Warmup
    await fetch("/api/speed-test/upload", {
      method: "POST", body: warmupData, signal, cache: "no-store",
      headers: { "Content-Type": "application/octet-stream" },
    }).catch(() => null);
    if (signal.aborted) return 0;

    const t0 = performance.now();
    let running = true;
    const speedSamples: number[] = [];
    const allSamples: Sample[] = [];

    const worker = async () => {
      while (running && !signal.aborted) {
        const uploadStart = performance.now();
        try {
          const res = await fetch("/api/speed-test/upload", {
            method: "POST",
            body: chunkData,
            signal,
            cache: "no-store",
            headers: { "Content-Type": "application/octet-stream" },
          });
          if (!res.ok) continue;

          const now = performance.now();
          const json = await res.json().catch(() => null);
          const clientMbps = (UL_CHUNK * 8) / ((now - uploadStart) / 1000 * 1_000_000);
          // Use server-reported Mbps if available (more accurate — excludes ACK wait)
          const mbps = json?.serverMbps && json.serverMbps > 0
            ? Math.min(clientMbps, json.serverMbps * 1.1) // allow 10% margin
            : clientMbps;

          allSamples.push({ t: now, bytes: UL_CHUNK });
          const windowStart = now - WINDOW_MS;
          const window = allSamples.filter(s => s.t >= windowStart);
          if (window.length >= 1) {
            speedSamples.push(mbps);
            const elapsed = now - t0;
            onTick(mbps, Math.min((elapsed / UL_DURATION) * 100, 99));
          }
        } catch { if (signal.aborted) break; }
      }
    };

    const workers = Array.from({ length: UL_WORKERS }, worker);
    await sleep(UL_DURATION);
    running = false;
    await Promise.allSettled(workers);

    if (!speedSamples.length) return 0;
    speedSamples.sort((a, b) => a - b);
    return Math.round(percentile(speedSamples, REPORT_PCT) * 10) / 10;
  }, []);

  // ─── Orchestrator ───
  const runTest = useCallback(async () => {
    if (!["idle", "complete", "error"].includes(state.phase)) return;

    const abort = new AbortController();
    abortRef.current = abort;
    const testId = generateTestId();

    setState({ ...INITIAL, phase: "warmup", testId });

    try {
      // 1. Fetch IP info concurrently with warmup ping
      const [ipData] = await Promise.all([
        fetch("/api/ip-info", { signal: abort.signal }).then(r => r.json()).catch(() => ({})),
      ]);
      if (abort.signal.aborted) return;

      patch({
        ip:         ipData.ip       || "",
        isp:        ipData.isp      || "Unknown",
        country:    ipData.country  || "",
        city:       ipData.city     || "",
        serverName: "SpeedConnect — Auto",
      });

      // 2. Ping
      patch({ phase: "ping", progress: 2 });
      const { ping, jitter } = await measurePing(abort.signal);
      if (abort.signal.aborted) return;
      patch({ ping, jitter, progress: 18 });

      // 3. Download
      patch({ phase: "download", progress: 18, instantSpeed: 0 });
      const download = await measureDownload(
        (mbps, p) => patch({ instantSpeed: mbps, progress: 18 + p * 0.47 }),
        abort.signal
      );
      if (abort.signal.aborted) return;
      patch({ download, progress: 65, instantSpeed: 0 });

      // 4. Upload
      patch({ phase: "upload", progress: 65, instantSpeed: 0 });
      const upload = await measureUpload(
        (mbps, p) => patch({ instantSpeed: mbps, progress: 65 + p * 0.33 }),
        abort.signal
      );
      if (abort.signal.aborted) return;
      patch({ upload, progress: 100, instantSpeed: 0 });

      // 5. Persist result (fire-and-forget — don't block UI)
      fetch("/api/speed-test/result", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: testId, download, upload, ping, jitter,
          isp: ipData.isp || "Unknown",
          country: ipData.country || "",
          city: ipData.city || "",
          serverId: "sc-auto",
          serverName: "SpeedConnect — Auto",
        }),
      }).catch(() => null);

      patch({ phase: "complete" });
    } catch (err: unknown) {
      const e = err as { name?: string; message?: string };
      if (e.name !== "AbortError") {
        patch({ phase: "error", error: e.message || "Test failed. Please try again." });
      }
    }
  }, [state.phase, measurePing, measureDownload, measureUpload, patch]);

  const stopTest = useCallback(() => {
    abortRef.current?.abort();
    patch({ phase: "idle", instantSpeed: 0 });
  }, [patch]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL);
  }, []);

  const quality = state.phase === "complete"
    ? getConnectionQuality(state.download, state.upload, state.ping)
    : null;

  return { state, quality, runTest, stopTest, reset };
}

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
