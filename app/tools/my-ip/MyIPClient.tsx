"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Globe, Server, MapPin, Clock, Shield } from "lucide-react";

type IPInfo = {
  ip: string; isp: string; country: string; countryCode: string;
  city: string; region: string; lat: number; lon: number;
  timezone: string; org: string;
};

export default function MyIPClient() {
  const [data, setData] = useState<IPInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/ip-info")
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const copyIP = () => {
    if (!data?.ip) return;
    navigator.clipboard.writeText(data.ip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen grid-bg px-4 py-16">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-display font-800 text-4xl mb-3">What&apos;s My IP Address?</h1>
          <p className="text-[var(--text-secondary)]">Your public IP address and connection details</p>
        </motion.div>

        {/* Big IP display */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-3xl p-10 text-center mb-6 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-blue/40 to-transparent" />
          <div className="text-xs font-display tracking-widest uppercase text-[var(--text-muted)] mb-3">Your IP Address</div>
          
          {loading ? (
            <div className="h-14 shimmer rounded-xl mx-auto w-64 mb-4" />
          ) : (
            <div className="font-display font-800 text-5xl text-white mb-4 tracking-tight">{data?.ip || "Unknown"}</div>
          )}

          <button
            onClick={copyIP}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl glass border border-brand-blue/30 text-sm font-display text-brand-blue hover:bg-brand-blue/10 transition-all"
          >
            {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy IP</>}
          </button>

          <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-display">
            <Shield size={12} />
            IPv4 Address
          </div>
        </motion.div>

        {/* Details grid */}
        {data && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {[
              { icon: Server, label: "ISP / Provider", value: data.isp },
              { icon: Globe, label: "Country", value: `${data.country} (${data.countryCode})` },
              { icon: MapPin, label: "City / Region", value: `${data.city}, ${data.region}` },
              { icon: Clock, label: "Timezone", value: data.timezone },
              { icon: Globe, label: "Organization", value: data.org },
              { icon: MapPin, label: "Coordinates", value: `${data.lat.toFixed(4)}°, ${data.lon.toFixed(4)}°` },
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
          </motion.div>
        )}
      </div>
    </div>
  );
}
