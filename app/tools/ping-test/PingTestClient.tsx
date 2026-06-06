"use client";
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Square } from "lucide-react";

type PingResult = { time: number; status: "success" | "timeout" };

const TEST_SERVERS = [
  { label: "This Server", url: "/api/ping-test" },
  { label: "Google DNS", url: "https://dns.google/resolve?name=google.com&type=A" },
  { label: "Cloudflare", url: "https://cloudflare.com/cdn-cgi/trace" },
];

export default function PingTestClient() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<PingResult[]>([]);
  const [stats, setStats] = useState({ min: 0, max: 0, avg: 0, loss: 0 });
  const abortRef = useRef<boolean>(false);

  const runPing = useCallback(async () => {
    abortRef.current = false;
    setRunning(true);
    setResults([]);

    const pings: PingResult[] = [];
    
    for (let i = 0; i < 20; i++) {
      if (abortRef.current) break;
      
      const start = performance.now();
      try {
        await fetch(`/api/ping-test?i=${i}&t=${Date.now()}`, { 
          method: "HEAD", cache: "no-store",
          signal: AbortSignal.timeout(5000)
        });
        const time = Math.round(performance.now() - start);
        pings.push({ time, status: "success" });
      } catch {
        pings.push({ time: 0, status: "timeout" });
      }
      
      setResults([...pings]);
      
      const successful = pings.filter(p => p.status === "success");
      if (successful.length > 0) {
        const times = successful.map(p => p.time);
        setStats({
          min: Math.min(...times),
          max: Math.max(...times),
          avg: Math.round(times.reduce((a,b) => a+b, 0) / times.length),
          loss: Math.round(((pings.length - successful.length) / pings.length) * 100),
        });
      }

      if (!abortRef.current) await new Promise(r => setTimeout(r, 500));
    }
    
    setRunning(false);
  }, []);

  const maxPing = Math.max(...results.filter(r => r.status === "success").map(r => r.time), 100);

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">Ping Test</h1>
          <p className="text-[var(--text-secondary)]">Measure your network latency in real time</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: "Min", value: stats.min || "—", unit: "ms" },
            { label: "Max", value: stats.max || "—", unit: "ms" },
            { label: "Avg", value: stats.avg || "—", unit: "ms", highlight: true },
            { label: "Loss", value: running || results.length > 0 ? `${stats.loss}%` : "—", unit: "" },
          ].map(({ label, value, unit, highlight }) => (
            <div key={label} className={`glass rounded-2xl p-4 text-center ${highlight ? "border-brand-blue/30" : ""}`}
              style={highlight ? { boxShadow: "0 0 20px rgba(59, 130, 246, 0.1)" } : {}}>
              <div className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-1">{label}</div>
              <div className="font-display font-700 text-2xl text-white">{value}</div>
              <div className="text-xs text-[var(--text-muted)]">{unit}</div>
            </div>
          ))}
        </div>

        {/* Ping graph */}
        <div className="glass rounded-2xl p-6 mb-6">
          <div className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-4">Latency Graph</div>
          <div className="h-32 flex items-end gap-1">
            {Array.from({ length: 20 }, (_, i) => {
              const result = results[i];
              if (!result) return <div key={i} className="flex-1 bg-white/3 rounded-sm" />;
              if (result.status === "timeout") return (
                <div key={i} className="flex-1 h-full flex items-end">
                  <div className="w-full h-2 bg-red-500/40 rounded-sm" />
                </div>
              );
              const pct = (result.time / maxPing) * 100;
              const color = result.time < 50 ? "#10b981" : result.time < 100 ? "#3b82f6" : result.time < 200 ? "#f59e0b" : "#ef4444";
              return (
                <div key={i} className="flex-1 flex items-end">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(pct, 4)}%` }}
                    className="w-full rounded-sm relative group"
                    style={{ background: color, minHeight: 3 }}
                  >
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-bg-secondary text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                      {result.time}ms
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-xs text-[var(--text-muted)]">
            <span>0ms</span>
            <span>{maxPing}ms max</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center">
          {!running ? (
            <button
              onClick={runPing}
              className="flex items-center gap-3 px-10 py-4 rounded-2xl font-display font-700 text-lg text-white"
              style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)", boxShadow: "0 0 40px rgba(59, 130, 246, 0.3)" }}
            >
              <Play size={18} fill="white" /> Start Ping Test
            </button>
          ) : (
            <button
              onClick={() => { abortRef.current = true; setRunning(false); }}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl glass border border-red-500/30 text-red-400 hover:bg-red-500/10 font-display font-600"
            >
              <Square size={16} fill="currentColor" /> Stop
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
