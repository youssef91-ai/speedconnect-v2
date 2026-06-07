"use client";
import { useEffect, useRef, useState } from "react";

interface SpeedGaugeProps {
  value: number;
  maxValue?: number;
  unit?: string;
  phase?: string;
  size?: number;
  isRunning?: boolean;
}

export default function SpeedGauge({
  value,
  maxValue = 200,
  unit = "Mbps",
  phase = "idle",
  size = 500,
  isRunning = false,
}: SpeedGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const curVal    = useRef(0);
  const [display, setDisplay] = useState("0.0");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width  = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width  = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx  = size / 2;
    const cy  = size / 2;
    // Arc geometry — 240° sweep, starts bottom-left, ends bottom-right
    const START = Math.PI * 0.75;   // 135°
    const END   = Math.PI * 2.25;   // 405° = 45°
    const SPAN  = END - START;      // 270°

    // Ring radii
    const R_OUTER = size * 0.44;    // decorative outer ring
    const R_TRACK = size * 0.40;    // main arc track
    const R_INNER = size * 0.36;    // inner decoration ring

    const target = value;

    const arcColor = (v: number) => {
      const pct = Math.min(v / maxValue, 1);
      // Gradient from indigo → cyan → emerald based on speed
      if (pct < 0.3)  return { r: 99,  g: 102, b: 241 };  // indigo
      if (pct < 0.6)  return { r: 99,  g: 180, b: 246 };  // sky
      if (pct < 0.85) return { r: 34,  g: 211, b: 238 };  // cyan
      return             { r: 52,  g: 211, b: 153 };  // emerald
    };

    const draw = (v: number) => {
      ctx.clearRect(0, 0, size, size);
      const pct = Math.min(v / maxValue, 1);
      const cur = START + pct * SPAN;
      const col = arcColor(v);
      const colStr = `rgb(${col.r},${col.g},${col.b})`;

      // ── 1. Outer decorative ring ──────────────────────────────────────
      ctx.beginPath();
      ctx.arc(cx, cy, R_OUTER, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // ── 2. Track shadow glow ─────────────────────────────────────────
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R_TRACK, START, END);
      ctx.strokeStyle = "rgba(99,102,241,0.08)";
      ctx.lineWidth = 28;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      // ── 3. Track background ──────────────────────────────────────────
      ctx.beginPath();
      ctx.arc(cx, cy, R_TRACK, START, END);
      ctx.strokeStyle = "rgba(255,255,255,0.055)";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.stroke();

      // ── 4. Tick marks ────────────────────────────────────────────────
      const majorTicks = [0, 50, 100, 150, 200];
      const minorTicks = [25, 75, 125, 175];
      [...majorTicks, ...minorTicks].forEach(tick => {
        if (tick > maxValue) return;
        const isMaj  = majorTicks.includes(tick);
        const tickPct = tick / maxValue;
        const a  = START + tickPct * SPAN;
        const rO = R_TRACK + (isMaj ? 16 : 10);
        const rI = R_TRACK - (isMaj ? 16 : 10);

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rI, cy + Math.sin(a) * rI);
        ctx.lineTo(cx + Math.cos(a) * rO, cy + Math.sin(a) * rO);
        ctx.strokeStyle = isMaj ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)";
        ctx.lineWidth = isMaj ? 2 : 1;
        ctx.lineCap = "butt";
        ctx.stroke();

        // Labels for major ticks (not 0)
        if (isMaj && tick > 0) {
          const lr = R_TRACK + 30;
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.font = `500 ${Math.round(size * 0.034)}px Inter, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tick.toString(), cx + Math.cos(a) * lr, cy + Math.sin(a) * lr);
        }
      });

      // ── 5. Value arc ─────────────────────────────────────────────────
      if (pct > 0.003) {
        // Outer glow pass
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R_TRACK, START, cur);
        ctx.strokeStyle = colStr;
        ctx.lineWidth = 34;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.15;
        ctx.stroke();
        ctx.restore();

        // Main arc
        const grad = ctx.createLinearGradient(
          cx + Math.cos(START) * R_TRACK, cy + Math.sin(START) * R_TRACK,
          cx + Math.cos(cur)   * R_TRACK, cy + Math.sin(cur)   * R_TRACK
        );
        grad.addColorStop(0,   `rgba(99,102,241,0.85)`);
        grad.addColorStop(0.5, colStr);
        grad.addColorStop(1,   colStr);

        ctx.beginPath();
        ctx.arc(cx, cy, R_TRACK, START, cur);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.stroke();

        // Tip sparkle
        const tipX = cx + Math.cos(cur) * R_TRACK;
        const tipY = cy + Math.sin(cur) * R_TRACK;

        ctx.save();
        ctx.shadowColor = colStr;
        ctx.shadowBlur  = 24;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 6, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();
        ctx.restore();

        // Radial glow at tip
        const tipGlow = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 40);
        tipGlow.addColorStop(0,   `rgba(${col.r},${col.g},${col.b},0.55)`);
        tipGlow.addColorStop(0.5, `rgba(${col.r},${col.g},${col.b},0.18)`);
        tipGlow.addColorStop(1,   "transparent");
        ctx.beginPath();
        ctx.arc(tipX, tipY, 40, 0, Math.PI * 2);
        ctx.fillStyle = tipGlow;
        ctx.fill();
      }

      // ── 6. Inner ring ─────────────────────────────────────────────────
      ctx.beginPath();
      ctx.arc(cx, cy, R_INNER, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // ── 7. Needle ─────────────────────────────────────────────────────
      const needleLen  = R_TRACK * 0.68;
      const needleTail = R_TRACK * 0.15;
      const nx  = cx + Math.cos(cur) * needleLen;
      const ny  = cy + Math.sin(cur) * needleLen;
      const bx  = cx - Math.cos(cur) * needleTail;
      const by  = cy - Math.sin(cur) * needleTail;

      ctx.save();
      ctx.shadowColor = "rgba(255,255,255,0.5)";
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(nx, ny);
      const nGrad = ctx.createLinearGradient(bx, by, nx, ny);
      nGrad.addColorStop(0, "rgba(255,255,255,0.15)");
      nGrad.addColorStop(1, "rgba(255,255,255,0.95)");
      ctx.strokeStyle = nGrad;
      ctx.lineWidth   = 2;
      ctx.lineCap     = "round";
      ctx.stroke();
      ctx.restore();

      // ── 8. Hub ────────────────────────────────────────────────────────
      // Outer hub ring
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.strokeStyle = pct > 0 ? `rgba(${col.r},${col.g},${col.b},0.5)` : "rgba(255,255,255,0.1)";
      ctx.lineWidth   = 2;
      ctx.stroke();

      const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 16);
      hubGrad.addColorStop(0, "rgba(255,255,255,0.9)");
      hubGrad.addColorStop(0.5, pct > 0 ? colStr : "rgba(99,102,241,0.6)");
      hubGrad.addColorStop(1, "rgba(15,19,40,0.95)");
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();
    };

    cancelAnimationFrame(animRef.current);

    const animate = () => {
      const diff = target - curVal.current;
      if (Math.abs(diff) > 0.06) {
        curVal.current += diff * 0.075;
      } else {
        curVal.current = target;
      }
      const v = curVal.current;
      const formatted = v >= 100 ? Math.round(v).toString() : v.toFixed(1);
      setDisplay(formatted);
      draw(v);
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [value, maxValue, size, phase]);

  // Center readout position: vertically center within the arc area
  // The arc sweeps 240°, centered at cy. Readout sits at ~40% from top.
  const readoutTop = size * 0.32;

  return (
    <div className="relative select-none" style={{ width: size, height: size }}>
      <canvas ref={canvasRef} style={{ display: "block" }} />

      {/* Speed readout — absolutely centered in the gauge */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center pointer-events-none"
        style={{ top: readoutTop }}
      >
        <div
          className="font-black tabular-nums leading-none"
          style={{
            fontSize:   size * 0.155,
            color:      display === "0.0" || display === "0" ? "rgba(255,255,255,0.2)" : "white",
            letterSpacing: "-0.02em",
            textShadow: display !== "0.0" ? "0 0 40px rgba(99,102,241,0.4)" : "none",
          }}
        >
          {display}
        </div>
        <div
          className="font-semibold tracking-[0.22em] uppercase mt-1"
          style={{ fontSize: size * 0.048, color: "rgba(255,255,255,0.35)" }}
        >
          {unit}
        </div>
      </div>
    </div>
  );
}
