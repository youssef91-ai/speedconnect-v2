"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Clock, AlertCircle } from "lucide-react";

const RECORD_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA"];

type DNSRecord = { value: string; type: string; priority?: number; [key: string]: unknown };
type DNSResult = { hostname: string; type: string; records: DNSRecord[]; queryTime: number; error?: string };

export default function DNSLookupClient() {
  const [hostname, setHostname] = useState("");
  const [type, setType] = useState("A");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DNSResult | null>(null);

  const lookup = async () => {
    if (!hostname.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/dns-lookup?hostname=${encodeURIComponent(hostname.trim())}&type=${type}`);
      const data = await res.json();
      setResult(data);
    } catch { setResult({ hostname, type, records: [], queryTime: 0, error: "Request failed" }); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">DNS Lookup</h1>
          <p className="text-[var(--text-secondary)]">Resolve DNS records for any domain in real time</p>
        </motion.div>

        {/* Search form */}
        <div className="glass rounded-2xl p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={hostname}
              onChange={e => setHostname(e.target.value)}
              onKeyDown={e => e.key === "Enter" && lookup()}
              placeholder="example.com"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-[var(--text-muted)] font-display focus:outline-none focus:border-brand-blue/50 transition-colors"
            />
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-display focus:outline-none focus:border-brand-blue/50"
            >
              {RECORD_TYPES.map(t => <option key={t} value={t} className="bg-bg-primary">{t}</option>)}
            </select>
            <button
              onClick={lookup}
              disabled={loading || !hostname.trim()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-display font-600 text-white disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)" }}
            >
              <Search size={16} />
              {loading ? "Looking up..." : "Lookup"}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="font-display font-600 text-lg">{result.hostname}</span>
                  <span className="ml-2 px-2 py-0.5 rounded bg-brand-blue/20 text-brand-cyan text-xs font-display">{result.type}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Clock size={12} /> {result.queryTime}ms
                </div>
              </div>

              {result.error ? (
                <div className="flex items-center gap-2 text-red-400 p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                  <AlertCircle size={16} />
                  <span className="text-sm">{result.error}</span>
                </div>
              ) : result.records.length === 0 ? (
                <p className="text-[var(--text-muted)] text-sm">No records found</p>
              ) : (
                <div className="space-y-2">
                  {result.records.map((record, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-white/3 rounded-xl border border-white/5">
                      <span className="px-2 py-0.5 rounded text-xs font-display bg-brand-blue/20 text-brand-cyan shrink-0">{record.type}</span>
                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-sm text-white break-all">{record.value}</span>
                        {record.priority !== undefined && (
                          <span className="ml-2 text-xs text-[var(--text-muted)]">Priority: {record.priority}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
