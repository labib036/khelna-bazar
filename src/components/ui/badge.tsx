import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "primary"
    | "brand"
    | "secondary"
    | "accent"
    | "sun"
    | "warning"
    | "coral"
    | "danger"
    | "mint"
    | "success"
    | "neutral"
    | "outline"
    | "amber"
    | "red"
    | "joy"
    | "safety"
    | "pill-trust";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
  onRemove?: () => void;
}

export function Badge({
  className,
  variant = "primary",
  size = "sm",
  dot = false,
  onRemove,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    primary:
      "bg-[var(--surface-variant)] text-[var(--primary)] border border-[var(--outline-variant)] font-semibold",
    brand:
      "bg-[var(--surface-variant)] text-[var(--primary)] border border-[var(--outline-variant)] font-semibold",
    red:
      "bg-[var(--primary)] text-[var(--on-primary)] font-semibold",
    secondary:
      "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold",
    amber:
      "bg-[var(--accent)] text-[var(--on-accent)] font-semibold",
    sun:
      "bg-[var(--accent)] text-[var(--on-accent)] font-semibold",
    warning:
      "bg-[var(--warning-subtle)] text-[var(--warning)] border border-[var(--accent)]/40 font-semibold",
    coral:
      "bg-[var(--surface-variant)] text-[var(--primary)] border border-[var(--outline-variant)] font-semibold",
    danger:
      "bg-[var(--danger-subtle)] text-[var(--danger)] border border-[var(--danger)]/25 font-semibold",
    accent:
      "bg-[var(--accent)] text-[var(--on-accent)] font-semibold",
    joy:
      "bg-[var(--accent)] text-[var(--on-accent)] font-semibold",
    mint:
      "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold",
    success:
      "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold",
    safety:
      "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold",
    neutral:
      "bg-[var(--surface-container-low)] text-[var(--text-primary)] font-semibold border border-[var(--outline-variant)]",
    outline:
      "border border-[var(--outline-variant)] text-[var(--text-muted)] bg-[var(--surface-container-lowest)] font-semibold",
    "pill-trust":
      "bg-[var(--secondary-container)] text-[var(--on-secondary-container)] font-semibold",
  };

  const sizes = {
    sm: "px-2.5 py-0.5 text-[11px] leading-tight",
    md: "px-3 py-1 text-xs leading-tight",
    lg: "px-3.5 py-1.5 text-xs font-semibold leading-tight",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full transition-colors select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-0.5 p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Remove badge"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
