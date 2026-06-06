import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: string;
}

export default function Badge({ className, color, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-600 tracking-wide",
        className
      )}
      style={color ? {
        background: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      } : undefined}
      {...props}
    >
      {children}
    </span>
  );
}
