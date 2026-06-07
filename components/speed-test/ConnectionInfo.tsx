"use client";
import { motion } from "framer-motion";
import { Globe, Server, MapPin, Wifi } from "lucide-react";

interface ConnectionInfoProps { ip: string; isp: string; country: string; city: string; }

export default function ConnectionInfo({ ip, isp, country, city }: ConnectionInfoProps) {
  if (!ip) return null;
  const items = [
    { icon: Globe,  label: "IP Address", value: ip },
    { icon: Server, label: "Provider",   value: isp || "Unknown" },
    { icon: MapPin, label: "Location",   value: [city, country].filter(Boolean).join(", ") || "Unknown" },
    { icon: Wifi,   label: "Protocol",   value: "IPv4" },
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-5 relative overflow-hidden card-highlight">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)] mb-4">Connection Info</p>
      <div className="grid grid-cols-2 gap-3">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5">
            <div className="mt-0.5 p-1.5 rounded-lg" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <Icon size={11} className="text-brand-indigo" />
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)] mb-0.5">{label}</p>
              <p className="text-sm font-medium text-white truncate max-w-[120px]">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
