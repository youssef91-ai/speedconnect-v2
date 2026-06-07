"use client";
import { useEffect, useRef, useState } from "react";

interface SpeedGaugeProps {
  value: number;
  maxValue?: number;
  unit?: string;
  phase?: string;
  size?: number;
}

export default function SpeedGauge({
  value,
  maxValue = 200,
  unit = "Mbps",
  phase = "idle",
  size = 320,
}: SpeedGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef(0);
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

    const cx = size / 2;
    const cy = size / 2 + size * 0.03;
    const R  = size * 0.38;
    const START = Math.PI * 0.78;
    const END   = Math.PI * 2.22;
    const SPAN  = END - START;

    const target = value;

    const getColor = (v: number) => {
      const pct = Math.min(v / maxValue, 1);
      if (pct < 0.25) return { r: 251, g: 113, b: 133 };  // rose
      if (pct < 0.5)  return { r: 251, g: 191, b:  36 };  // amber
      if (pct < 0.75) return { r:  99, g: 102, b: 241 };  // indigo
      return { r: 34, g: 211, b: 238 };                    // cyan
    };

    const draw = (v: number) => {
      ctx.clearRect(0, 0, size, size);
      const pct = Math.min(v / maxValue, 1);
      const cur = START + pct * SPAN;
      const col = getColor(v);

      // ── Outer decorative ring (dashed) ──
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R + 22, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth   = 1;
      ctx.setLineDash([3, 8]);
      ctx.stroke();
      ctx.restore();

      // ── Track background arc ──
      ctx.beginPath();
      ctx.arc(cx, cy, R, START, END);
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth   = 18;
      ctx.lineCap     = "round";
      ctx.stroke();

      // ── Subtle inner track fill ──
      ctx.beginPath();
      ctx.arc(cx, cy, R, START, END);
      ctx.strokeStyle = "rgba(255,255,255,0.02)";
      ctx.lineWidth   = 30;
      ctx.lineCap     = "round";
      ctx.stroke();

      // ── Value arc with gradient ──
      if (pct > 0.002) {
        const grad = ctx.createLinearGradient(
          cx + Math.cos(START) * R, cy + Math.sin(START) * R,
          cx + Math.cos(cur)   * R, cy + Math.sin(cur)   * R
        );
        grad.addColorStop(0,   `rgba(${col.r},${col.g},${col.b},0.5)`);
        grad.addColorStop(0.6, `rgba(${col.r},${col.g},${col.b},0.85)`);
        grad.addColorStop(1,   `rgba(${col.r},${col.g},${col.b},1)`);

        ctx.beginPath();
        ctx.arc(cx, cy, R, START, cur);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 18;
        ctx.lineCap     = "round";
        ctx.stroke();

        // ── Tip glow ──
        const tipX = cx + Math.cos(cur) * R;
        const tipY = cy + Math.sin(cur) * R;
        const tipGlow = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 28);
        tipGlow.addColorStop(0,   `rgba(${col.r},${col.g},${col.b},0.7)`);
        tipGlow.addColorStop(0.5, `rgba(${col.r},${col.g},${col.b},0.2)`);
        tipGlow.addColorStop(1,   "transparent");
        ctx.beginPath();
        ctx.arc(tipX, tipY, 28, 0, Math.PI * 2);
        ctx.fillStyle = tipGlow;
        ctx.fill();
      }

      // ── Speed ticks ──
      const majors = [0, 50, 100, 150, 200];
      const minors = [25, 75, 125, 175];
      [...majors, ...minors].forEach(tick => {
        if (tick > maxValue) return;
        const t  = tick / maxValue;
        const a  = START + t * SPAN;
        const isMaj = majors.includes(tick);
        const len = isMaj ? 12 : 7;
        const ri  = R - 26 - len;
        const ro  = R - 26;

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri);
        ctx.lineTo(cx + Math.cos(a) * ro, cy + Math.sin(a) * ro);
        ctx.strokeStyle = isMaj ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)";
        ctx.lineWidth   = isMaj ? 1.5 : 1;
        ctx.lineCap     = "round";
        ctx.stroke();

        if (isMaj && tick > 0) {
          const lr = R - 45;
          ctx.fillStyle  = "rgba(255,255,255,0.22)";
          ctx.font       = `${Math.round(size * 0.038)}px Inter, sans-serif`;
          ctx.textAlign  = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tick.toString(), cx + Math.cos(a) * lr, cy + Math.sin(a) * lr);
        }
      });

      // ── Needle ──
      const needleLen  = R * 0.62;
      const needleTail = R * 0.12;
      const nx  = cx + Math.cos(cur) * needleLen;
      const ny  = cy + Math.sin(cur) * needleLen;
      const tnx = cx - Math.cos(cur) * needleTail;
      const tny = cy - Math.sin(cur) * needleTail;

      // needle shadow
      ctx.save();
      ctx.shadowColor = `rgba(${col.r},${col.g},${col.b},0.5)`;
      ctx.shadowBlur  = 8;
      ctx.beginPath();
      ctx.moveTo(tnx, tny);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth   = 1.5;
      ctx.lineCap     = "round";
      ctx.stroke();
      ctx.restore();

      // ── Hub ──
      const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
      hubGrad.addColorStop(0, `rgba(${col.r},${col.g},${col.b},0.9)`);
      hubGrad.addColorStop(1, "rgba(15,19,35,1)");
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();
    };

    const animate = () => {
      const diff = target - curVal.current;
      if (Math.abs(diff) > 0.05) {
        curVal.current += diff * 0.07;
      } else {
        curVal.current = target;
      }
      const v = curVal.current;
      const rounded = v >= 100 ? Math.round(v).toString() : v.toFixed(1);
      setDisplay(rounded);
      draw(v);
      animRef.current = requestAnimationFrame(animate);
    };

    cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [value, maxValue, size]);

  return (
    <div className="relative flex flex-col items-center select-none">
      <canvas ref={canvasRef} />
      {/* Centred readout overlaid on the gauge */}
      <div
        className="absolute flex flex-col items-center justify-center pointer-events-none"
        style={{ top: "36%", left: "50%", transform: "translate(-50%,-50%)" }}
      >
        <span
          className="font-black tabular-nums leading-none tracking-tight"
          style={{ fontSize: size * 0.155, color: display === "0.0" ? "rgba(255,255,255,0.18)" : "white" }}
        >
          {display}
        </span>
        <span className="text-[var(--text-muted)] font-semibold tracking-[0.2em] uppercase mt-0.5"
          style={{ fontSize: size * 0.052 }}>
          {unit}
        </span>
      </div>
    </div>
  );
}
