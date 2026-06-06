"use client";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface HistoryEntry {
  label: string;
  download: number;
  upload: number;
  ping: number;
}

interface SpeedHistoryChartProps {
  data: HistoryEntry[];
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl p-3 text-xs font-display border border-brand-blue/20">
      <p className="text-[var(--text-muted)] mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-[var(--text-secondary)]">{p.name}:</span>
          <span className="text-white font-600">{p.value} {p.name === "Ping" ? "ms" : "Mbps"}</span>
        </div>
      ))}
    </div>
  );
};

export default function SpeedHistoryChart({ data }: SpeedHistoryChartProps) {
  if (!data.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass rounded-2xl p-6"
    >
      <h3 className="font-display font-600 text-sm tracking-widest uppercase text-[var(--text-muted)] mb-5">
        Test History
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barGap={2} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#4a5a7a", fontSize: 10, fontFamily: "DM Sans" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#4a5a7a", fontSize: 10, fontFamily: "DM Sans" }}
            axisLine={false}
            tickLine={false}
            unit=" M"
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Legend
            formatter={(value) => (
              <span style={{ color: "var(--text-secondary)", fontSize: 11, fontFamily: "DM Sans" }}>{value}</span>
            )}
          />
          <Bar dataKey="download" name="Download" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.9} />
          <Bar dataKey="upload" name="Upload" fill="#06b6d4" radius={[4, 4, 0, 0]} opacity={0.9} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
