"use client";
import { useState, useCallback, useRef } from "react";
import { getConnectionQuality, generateTestId } from "@/lib/utils";

export type TestPhase = "idle" | "ping" | "download" | "upload" | "complete" | "error";

export type SpeedTestState = {
  phase: TestPhase;
  ping: number;
  jitter: number;
  download: number;
  upload: number;
  progress: number;
  instantSpeed: number;
  ip: string;
  isp: string;
  country: string;
  city: string;
  error?: string;
};

const INITIAL_STATE: SpeedTestState = {
  phase: "idle",
  ping: 0,
  jitter: 0,
  download: 0,
  upload: 0,
  progress: 0,
  instantSpeed: 0,
  ip: "",
  isp: "",
  country: "",
  city: "",
};

export function useSpeedTest() {
  const [state, setState] = useState<SpeedTestState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);

  const updateState = useCallback((updates: Partial<SpeedTestState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  // Measure ping using fetch timing
  const measurePing = useCallback(async (): Promise<{ ping: number; jitter: number }> => {
    const measurements: number[] = [];
    
    for (let i = 0; i < 8; i++) {
      const start = performance.now();
      try {
        await fetch(`/api/ping-test?t=${Date.now()}`, {
          method: "HEAD",
          cache: "no-store",
        });
        measurements.push(performance.now() - start);
      } catch {
        // Skip failed pings
      }
      await new Promise(r => setTimeout(r, 100));
    }

    if (measurements.length === 0) return { ping: 999, jitter: 999 };

    // Remove outliers (top 10%)
    measurements.sort((a, b) => a - b);
    const trimmed = measurements.slice(0, Math.max(1, Math.floor(measurements.length * 0.9)));
    
    const avg = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
    
    // Jitter = average deviation from mean
    const jitter = trimmed.reduce((sum, val) => sum + Math.abs(val - avg), 0) / trimmed.length;

    return { 
      ping: Math.round(avg), 
      jitter: Math.round(jitter * 10) / 10 
    };
  }, []);

  // Measure download speed with multiple parallel connections
  const measureDownload = useCallback(async (
    onProgress: (speed: number, progress: number) => void,
    signal: AbortSignal
  ): Promise<number> => {
    const TEST_DURATION = 10000; // 10 seconds
    const CHUNK_SIZE = 10_000_000; // 10MB chunks
    const PARALLEL = 4;
    
    let totalBytes = 0;
    const startTime = performance.now();
    const samples: { time: number; bytes: number }[] = [];
    let running = true;

    const downloadChunk = async () => {
      while (running && !signal.aborted) {
        const chunkStart = performance.now();
        const url = `/api/speed-test/download?size=${CHUNK_SIZE}&t=${Date.now()}`;
        
        try {
          const res = await fetch(url, { signal, cache: "no-store" });
          if (!res.body) break;
          
          const reader = res.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done || signal.aborted) break;
            totalBytes += value.length;
            
            const elapsed = performance.now() - startTime;
            samples.push({ time: elapsed, bytes: totalBytes });
            
            // Calculate instant speed from last 500ms window
            const windowStart = elapsed - 500;
            const windowSamples = samples.filter(s => s.time >= windowStart);
            if (windowSamples.length >= 2) {
              const first = windowSamples[0];
              const last = windowSamples[windowSamples.length - 1];
              const windowBytes = last.bytes - first.bytes;
              const windowTime = (last.time - first.time) / 1000;
              if (windowTime > 0) {
                const instantMbps = (windowBytes * 8) / (windowTime * 1_000_000);
                const progress = Math.min((elapsed / TEST_DURATION) * 100, 99);
                onProgress(instantMbps, progress);
              }
            }
          }
        } catch (e) {
          if (signal.aborted) break;
        }
      }
    };

    // Run parallel downloads
    const workers = Array.from({ length: PARALLEL }, () => downloadChunk());
    
    // Stop after test duration
    await new Promise(r => setTimeout(r, TEST_DURATION));
    running = false;
    
    await Promise.allSettled(workers);

    const totalTime = (performance.now() - startTime) / 1000;
    return (totalBytes * 8) / (totalTime * 1_000_000);
  }, []);

  // Measure upload speed
  const measureUpload = useCallback(async (
    onProgress: (speed: number, progress: number) => void,
    signal: AbortSignal
  ): Promise<number> => {
    const TEST_DURATION = 8000; // 8 seconds
    const CHUNK_SIZE = 5_000_000; // 5MB
    const PARALLEL = 3;
    
    // Pre-generate data to upload (do this once)
    const uploadData = new Uint8Array(CHUNK_SIZE);
    for (let i = 0; i < CHUNK_SIZE; i++) uploadData[i] = (i * 17) & 0xFF;
    
    let totalBytes = 0;
    const startTime = performance.now();
    const samples: { time: number; bytes: number }[] = [];
    let running = true;

    const uploadChunk = async () => {
      while (running && !signal.aborted) {
        try {
          const chunkStart = performance.now();
          const res = await fetch("/api/speed-test/upload", {
            method: "POST",
            body: uploadData,
            signal,
            headers: { "Content-Type": "application/octet-stream" },
          });
          
          if (res.ok) {
            totalBytes += CHUNK_SIZE;
            const elapsed = performance.now() - startTime;
            samples.push({ time: elapsed, bytes: totalBytes });
            
            const windowStart = elapsed - 500;
            const windowSamples = samples.filter(s => s.time >= windowStart);
            if (windowSamples.length >= 2) {
              const first = windowSamples[0];
              const last = windowSamples[windowSamples.length - 1];
              const windowBytes = last.bytes - first.bytes;
              const windowTime = (last.time - first.time) / 1000;
              if (windowTime > 0) {
                const instantMbps = (windowBytes * 8) / (windowTime * 1_000_000);
                const progress = Math.min((elapsed / TEST_DURATION) * 100, 99);
                onProgress(instantMbps, progress);
              }
            }
          }
        } catch (e) {
          if (signal.aborted) break;
        }
      }
    };

    const workers = Array.from({ length: PARALLEL }, () => uploadChunk());
    await new Promise(r => setTimeout(r, TEST_DURATION));
    running = false;
    await Promise.allSettled(workers);

    const totalTime = (performance.now() - startTime) / 1000;
    return totalTime > 0 ? (totalBytes * 8) / (totalTime * 1_000_000) : 0;
  }, []);

  const runTest = useCallback(async () => {
    if (state.phase !== "idle" && state.phase !== "complete" && state.phase !== "error") return;
    
    const abort = new AbortController();
    abortRef.current = abort;

    setState({ ...INITIAL_STATE, phase: "ping" });

    try {
      // Fetch IP info
      const ipRes = await fetch("/api/ip-info", { signal: abort.signal });
      const ipData = await ipRes.json();
      
      updateState({
        ip: ipData.ip || "",
        isp: ipData.isp || "Unknown ISP",
        country: ipData.country || "Unknown",
        city: ipData.city || "Unknown",
      });

      // Phase 1: Ping
      updateState({ phase: "ping", progress: 0 });
      const { ping, jitter } = await measurePing();
      updateState({ ping, jitter, progress: 20 });

      if (abort.signal.aborted) return;

      // Phase 2: Download
      updateState({ phase: "download", progress: 20, instantSpeed: 0 });
      const download = await measureDownload(
        (speed, p) => updateState({ instantSpeed: speed, progress: 20 + p * 0.45 }),
        abort.signal
      );
      updateState({ download: Math.round(download * 10) / 10, progress: 65 });

      if (abort.signal.aborted) return;

      // Phase 3: Upload
      updateState({ phase: "upload", progress: 65, instantSpeed: 0 });
      const upload = await measureUpload(
        (speed, p) => updateState({ instantSpeed: speed, progress: 65 + p * 0.33 }),
        abort.signal
      );
      updateState({ upload: Math.round(upload * 10) / 10, progress: 100 });

      if (!abort.signal.aborted) {
        updateState({ phase: "complete", instantSpeed: 0 });
      }
    } catch (error: unknown) {
      const err = error as { name?: string; message?: string };
      if (err.name !== "AbortError") {
        updateState({ phase: "error", error: err.message || "Test failed" });
      }
    }
  }, [state.phase, measurePing, measureDownload, measureUpload, updateState]);

  const stopTest = useCallback(() => {
    abortRef.current?.abort();
    updateState({ phase: "idle" });
  }, [updateState]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL_STATE);
  }, []);

  const quality = state.phase === "complete" 
    ? getConnectionQuality(state.download, state.upload, state.ping) 
    : null;

  return { state, quality, runTest, stopTest, reset };
}
