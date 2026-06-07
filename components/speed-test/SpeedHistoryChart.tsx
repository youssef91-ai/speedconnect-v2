"use client";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine,
} from "recharts";

interface HistoryEntry { label: string; download: number; upload: number; ping: number; }

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-4 py-3 text-xs border border-brand-indigo/20"
      style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}>
      <p className="text-[var(--text-muted)] mb-2 font-medium">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-[var(--text-secondary)]">{p.name}:</span>
          <span className="font-bold text-white ml-auto pl-3">
            {p.value >= 100 ? Math.round(p.value) : p.value.toFixed(1)}
            <span className="font-normal text-[var(--text-muted)] ml-0.5">Mbps</span>
          </span>
        </div>
      ))}
    </div>
  );
};

export default function SpeedHistoryChart({ data }: { data: HistoryEntry[] }) {
  if (!data.length) return null;

  const maxDownload = Math.max(...data.map(d => d.download));
  const avgDownload = data.reduce((s, d) => s + d.download, 0) / data.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-2xl p-6 relative overflow-hidden"
    >
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-muted)]">Test History</p>
          <p className="text-sm font-semibold text-white mt-0.5">{data.length} test{data.length > 1 ? "s" : ""} this session</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-[var(--text-muted)]">Best download</p>
          <p className="font-black text-lg" style={{ color: "#6366f1" }}>
            {maxDownload >= 100 ? Math.round(maxDownload) : maxDownload.toFixed(1)} <span className="text-xs font-normal text-[var(--text-muted)]">Mbps</span>
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barGap={4} barCategoryGap="28%">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} unit=" M" width={44} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.025)", radius: 6 }} />
          <ReferenceLine y={avgDownload} stroke="rgba(99,102,241,0.3)" strokeDasharray="4 4"
            label={{ value: "avg", position: "insideTopRight", fill: "rgba(99,102,241,0.5)", fontSize: 10 }} />
          <Bar dataKey="download" name="Download" radius={[5,5,0,0]}>
            {data.map((_, i) => (
              <Cell key={i}
                fill={i === data.length - 1 ? "#6366f1" : "rgba(99,102,241,0.4)"}
                stroke={i === data.length - 1 ? "rgba(99,102,241,0.5)" : "none"}
                strokeWidth={1} />
            ))}
          </Bar>
          <Bar dataKey="upload" name="Upload" radius={[5,5,0,0]}>
            {data.map((_, i) => (
              <Cell key={i}
                fill={i === data.length - 1 ? "#22d3ee" : "rgba(34,211,238,0.35)"}
                stroke={i === data.length - 1 ? "rgba(34,211,238,0.5)" : "none"}
                strokeWidth={1} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="flex items-center gap-5 mt-3 justify-end">
        {[["#6366f1", "Download"], ["#22d3ee", "Upload"]].map(([color, label]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
            <span className="text-[11px] text-[var(--text-muted)]">{label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
