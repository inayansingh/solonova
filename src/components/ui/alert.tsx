import type { HTMLAttributes, ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertVariant = "info" | "success" | "warning" | "error" | "demo";

const styles: Record<AlertVariant, { box: string; icon: ReactNode }> = {
  info: {
    box: "border-border bg-surface-secondary text-ink-primary",
    icon: <Info className="h-4 w-4 text-forest" />,
  },
  success: {
    box: "border-status-success/25 bg-[#EDF7F2] text-forest-deep",
    icon: <CheckCircle2 className="h-4 w-4 text-status-success" />,
  },
  warning: {
    box: "border-status-warning/30 bg-[#FDF6E9] text-[#7A5310]",
    icon: <TriangleAlert className="h-4 w-4 text-status-warning" />,
  },
  error: {
    box: "border-status-error/25 bg-[#FCEEEE] text-[#8F2F2F]",
    icon: <AlertCircle className="h-4 w-4 text-status-error" />,
  },
  demo: {
    box: "border-champagne/40 bg-champagne-soft text-forest-deep",
    icon: <Sparkles className="h-4 w-4 text-champagne" />,
  },
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  className,
  ...props
}: AlertProps) {
  const { box, icon } = styles[variant];
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed",
        box,
        className,
      )}
      {...props}
    >
      <span className="mt-0.5 shrink-0" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={cn(title && "mt-0.5 opacity-90")}>{children}</div>
      </div>
    </div>
  );
}
