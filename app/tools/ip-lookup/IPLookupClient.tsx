"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Globe, Server, MapPin, Shield, Wifi } from "lucide-react";

type IPData = { ip: string; isp: string; org: string; country: string; countryCode: string; region: string; city: string; zip: string; lat: number; lon: number; timezone: string; mobile: boolean; proxy: boolean; hosting: boolean };

export default function IPLookupClient() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IPData | null>(null);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!ip.trim()) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`/api/ip-lookup?ip=${encodeURIComponent(ip.trim())}`);
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch { setError("Lookup failed. Please try again."); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">IP Lookup</h1>
          <p className="text-[var(--text-secondary)]">Get detailed intelligence on any IP address</p>
        </motion.div>

        <div className="glass rounded-2xl p-6 mb-6">
          <div className="flex gap-3">
            <input value={ip} onChange={e => setIp(e.target.value)} onKeyDown={e => e.key === "Enter" && lookup()}
              placeholder="8.8.8.8 or 2001:db8::1"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-[var(--text-muted)] font-display focus:outline-none focus:border-brand-blue/50" />
            <button onClick={lookup} disabled={loading || !ip.trim()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-display font-600 text-white disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #3b82f6, #06b6d4)" }}>
              <Search size={16} />{loading ? "Looking up..." : "Lookup"}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {error && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 mb-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</motion.div>}
          
          {result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="glass rounded-2xl p-6 mb-4 text-center">
                <div className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-2">IP Address</div>
                <div className="font-display font-800 text-4xl text-white mb-3">{result.ip}</div>
                <div className="flex justify-center gap-2 flex-wrap">
                  {result.mobile && <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-display">📱 Mobile</span>}
                  {result.proxy && <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-display">🔒 VPN/Proxy</span>}
                  {result.hosting && <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-display">☁️ Hosting</span>}
                  {!result.mobile && !result.proxy && !result.hosting && <span className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-display">✓ Residential</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: Server, label: "ISP", value: result.isp },
                  { icon: Globe, label: "Country", value: `${result.country} (${result.countryCode})` },
                  { icon: MapPin, label: "City / Region", value: `${result.city}, ${result.region}` },
                  { icon: MapPin, label: "ZIP Code", value: result.zip || "N/A" },
                  { icon: Wifi, label: "Organization", value: result.org },
                  { icon: Globe, label: "Timezone", value: result.timezone },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="glass rounded-2xl p-5 flex items-start gap-4">
                    <div className="p-2 rounded-xl bg-brand-blue/10 border border-brand-blue/20 mt-0.5">
                      <Icon size={16} className="text-brand-blue" />
                    </div>
                    <div>
                      <div className="text-xs text-[var(--text-muted)] mb-1">{label}</div>
                      <div className="font-display font-500 text-white">{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
