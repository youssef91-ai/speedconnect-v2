"use client";
import { useEffect, useRef, useState } from "react";

interface SpeedGaugeProps {
  value: number;
  maxValue?: number;
  label?: string;
  unit?: string;
  phase?: string;
  size?: number;
}

export default function SpeedGauge({ 
  value, 
  maxValue = 200, 
  label = "", 
  unit = "Mbps",
  phase = "idle",
  size = 280
}: SpeedGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animValueRef = useRef(0);
  const rafRef = useRef<number>(0);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;
    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const totalAngle = endAngle - startAngle;

    const targetValue = value;
    let animValue = animValueRef.current;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      
      const pct = Math.min(animValue / maxValue, 1);
      const currentAngle = startAngle + pct * totalAngle;

      // Outer ring - subtle glow
      ctx.beginPath();
      ctx.arc(cx, cy, r + 12, startAngle, endAngle);
      ctx.strokeStyle = "rgba(59, 130, 246, 0.05)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Background track
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.stroke();

      // Tick marks
      const ticks = [0, 25, 50, 75, 100, 125, 150, 175, 200];
      ticks.forEach(tick => {
        if (tick > maxValue) return;
        const tickPct = tick / maxValue;
        const tickAngle = startAngle + tickPct * totalAngle;
        const isMain = tick % 50 === 0;
        const inner = r - (isMain ? 20 : 14);
        const outer = r - 4;
        
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tickAngle) * inner, cy + Math.sin(tickAngle) * inner);
        ctx.lineTo(cx + Math.cos(tickAngle) * outer, cy + Math.sin(tickAngle) * outer);
        ctx.strokeStyle = isMain ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.12)";
        ctx.lineWidth = isMain ? 2 : 1;
        ctx.stroke();

        if (isMain && tick > 0) {
          const labelRadius = r - 32;
          ctx.fillStyle = "rgba(255,255,255,0.3)";
          ctx.font = `${size * 0.042}px DM Sans`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tick.toString(), 
            cx + Math.cos(tickAngle) * labelRadius, 
            cy + Math.sin(tickAngle) * labelRadius
          );
        }
      });

      // Value arc - gradient
      if (pct > 0) {
        const grad = ctx.createLinearGradient(
          cx + Math.cos(startAngle) * r, cy + Math.sin(startAngle) * r,
          cx + Math.cos(currentAngle) * r, cy + Math.sin(currentAngle) * r
        );
        
        const speed = animValue;
        if (speed < 25) {
          grad.addColorStop(0, "#ef4444");
          grad.addColorStop(1, "#f97316");
        } else if (speed < 75) {
          grad.addColorStop(0, "#f97316");
          grad.addColorStop(1, "#f59e0b");
        } else if (speed < 150) {
          grad.addColorStop(0, "#3b82f6");
          grad.addColorStop(1, "#06b6d4");
        } else {
          grad.addColorStop(0, "#06b6d4");
          grad.addColorStop(1, "#10b981");
        }

        ctx.beginPath();
        ctx.arc(cx, cy, r, startAngle, currentAngle);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.stroke();

        // Glow effect on tip
        const tipX = cx + Math.cos(currentAngle) * r;
        const tipY = cy + Math.sin(currentAngle) * r;
        const glowGrad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 20);
        glowGrad.addColorStop(0, "rgba(59, 130, 246, 0.6)");
        glowGrad.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.beginPath();
        ctx.arc(tipX, tipY, 20, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();
      }

      // Center needle
      const needleAngle = startAngle + pct * totalAngle;
      const needleLen = r * 0.65;
      const needleX = cx + Math.cos(needleAngle) * needleLen;
      const needleY = cy + Math.sin(needleAngle) * needleLen;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(needleX, needleY);
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.stroke();

      // Center dot
      const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 10);
      centerGrad.addColorStop(0, "rgba(99, 179, 237, 0.9)");
      centerGrad.addColorStop(1, "rgba(59, 130, 246, 0.3)");
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = centerGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();
    };

    const animate = () => {
      const diff = targetValue - animValue;
      if (Math.abs(diff) > 0.1) {
        animValue += diff * 0.08;
        animValueRef.current = animValue;
        setDisplayValue(Math.round(animValue * 10) / 10);
      } else {
        animValue = targetValue;
        animValueRef.current = animValue;
        setDisplayValue(targetValue);
      }
      draw();
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, maxValue, size]);

  return (
    <div className="relative flex flex-col items-center">
      <canvas ref={canvasRef} className="drop-shadow-2xl" />
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: size * 0.18 }}>
        <div className="text-center">
          <div 
            className="font-display font-800 leading-none tabular-nums transition-all duration-300"
            style={{ fontSize: size * 0.18, color: displayValue === 0 ? "rgba(255,255,255,0.2)" : "white" }}
          >
            {displayValue >= 100 ? Math.round(displayValue) : displayValue.toFixed(1)}
          </div>
          <div className="text-[var(--text-secondary)] font-display tracking-widest uppercase" style={{ fontSize: size * 0.055 }}>
            {unit}
          </div>
        </div>
      </div>
      {label && (
        <div className="mt-1 text-[var(--text-secondary)] text-sm font-display tracking-wide uppercase">{label}</div>
      )}
    </div>
  );
}
