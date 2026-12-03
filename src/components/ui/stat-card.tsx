import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export interface StatCardProps {
  title: string;
  value: string | number;
  prefix?: string;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  variant?: "default" | "peach" | "sun" | "mint" | "sky";
  sparklineData?: number[];
  className?: string;
}

export function StatCard({
  title,
  value,
  prefix,
  change,
  changeLabel = "vs last period",
  icon,
  variant = "default",
  sparklineData,
  className,
}: StatCardProps) {
  const isPositive = change !== undefined ? change >= 0 : null;

  const variantStyles = {
    default: "bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]",
    peach: "bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]",
    sun: "bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]",
    mint: "bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]",
    sky: "bg-[var(--surface-container-lowest)] border-[var(--outline-variant)]",
  };

  const generateSparkline = (data: number[]) => {
    if (!data || data.length < 2) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const width = 80;
    const height = 28;

    return data
      .map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${x},${y}`;
      })
      .join(" ");
  };

  const sparklinePoints = sparklineData ? generateSparkline(sparklineData) : null;

  return (
    <div
      className={cn(
        "p-4 sm:p-5 rounded-xl border transition-colors duration-[120ms] flex flex-col justify-between gap-2 h-full",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-muted)]">
          {title}
        </span>
        {icon && (
          <div className="p-2 rounded-full bg-[var(--surface-container-low)] text-[var(--primary)]">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-4">
        <div className="space-y-1">
          <div className="text-2xl font-bold font-heading tracking-tight text-[var(--text-primary)] tabular-nums">
            {prefix && <span className="text-lg font-semibold mr-0.5">{prefix}</span>}
            {value}
          </div>

          {change !== undefined ? (
            <div className="flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-semibold tabular-nums text-xs",
                  isPositive ? "text-[var(--secondary)]" : "text-[var(--primary)]"
                )}
              >
                {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {isPositive ? `+${change}%` : `${change}%`}
              </span>
              <span className="text-[var(--text-muted)] truncate">{changeLabel}</span>
            </div>
          ) : changeLabel ? (
            <span className="text-xs font-semibold text-[var(--secondary)] block truncate">
              {changeLabel}
            </span>
          ) : null}
        </div>

        {sparklinePoints && (
          <div className="shrink-0 pt-2 opacity-80">
            <svg width="80" height="28" viewBox="0 0 80 28" fill="none" className="overflow-visible">
              <polyline
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparklinePoints}
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
