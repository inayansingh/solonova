import Link from "next/link";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

export interface SoloNovaLogoProps {
  href?: string;
  className?: string;
  tone?: "default" | "light";
}

export function SoloNovaLogo({
  href = "/",
  className,
  tone = "default",
}: SoloNovaLogoProps) {
  const isLight = tone === "light";

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
          isLight
            ? "border-white/25 bg-white/10 text-white"
            : "border-forest/15 bg-forest text-white",
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L14.9 9.1L21.5 12L14.9 14.9L12 21.5L9.1 14.9L2.5 12L9.1 9.1L12 2.5Z"
            fill="#C6A15B"
          />
          <circle cx="12" cy="12" r="2.2" fill={isLight ? "#103F32" : "#FFFFFF"} />
        </svg>
      </span>
      <span
        className={cn(
          "text-lg font-semibold tracking-tight",
          isLight ? "text-white" : "text-forest-deep",
        )}
      >
        {BRAND.name}
      </span>
    </span>
  );

  if (!href) return inner;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 rounded-lg"
      aria-label={`${BRAND.name} home`}
    >
      {inner}
    </Link>
  );
}
