"use client";
import { motion } from "framer-motion";
import { Globe, Wifi, MapPin, Server } from "lucide-react";

interface ConnectionInfoProps {
  ip: string;
  isp: string;
  country: string;
  city: string;
}

export default function ConnectionInfo({ ip, isp, country, city }: ConnectionInfoProps) {
  if (!ip) return null;

  const items = [
    { icon: Globe, label: "IP Address", value: ip },
    { icon: Server, label: "ISP", value: isp || "Unknown" },
    { icon: MapPin, label: "Location", value: city && country ? `${city}, ${country}` : country || "Unknown" },
    { icon: Wifi, label: "Connection", value: "IPv4" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      <h3 className="font-display font-600 text-sm tracking-widest uppercase text-[var(--text-muted)] mb-4">
        Connection Details
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <div className="mt-0.5 p-1.5 rounded-lg bg-brand-blue/10 border border-brand-blue/20">
              <Icon size={12} className="text-brand-blue" />
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] mb-0.5">{label}</div>
              <div className="text-sm font-display text-[var(--text-primary)]">{value}</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
