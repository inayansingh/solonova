import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "forest"
  | "champagne"
  | "success"
  | "warning"
  | "error"
  | "neutral";

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-surface-secondary text-ink-secondary border-border",
  forest: "bg-forest-soft text-forest border-forest/15",
  champagne: "bg-champagne-soft text-forest-deep border-champagne/35",
  success: "bg-[#EDF7F2] text-status-success border-status-success/20",
  warning: "bg-[#FDF6E9] text-[#9A6A16] border-status-warning/30",
  error: "bg-[#FCEEEE] text-status-error border-status-error/25",
  neutral: "bg-surface-white text-ink-muted border-border",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
