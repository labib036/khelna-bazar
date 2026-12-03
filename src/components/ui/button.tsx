import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "accent"
    | "soft"
    | "sun"
    | "mint"
    | "pill-primary"
    | "pill-amber"
    | "pill-outline"
    | "pill-joy";
  size?: "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-colors duration-[120ms] ease-out disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 cursor-pointer select-none";

    const variants = {
      primary:
        "rounded-full bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-container)]",
      "pill-primary":
        "rounded-full bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-container)] shadow-xs",
      secondary:
        "rounded-full bg-[var(--surface-container-lowest)] text-[var(--text-primary)] hover:bg-[var(--surface-container-low)] border border-[var(--outline-variant)]",
      "pill-amber":
        "rounded-full bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] font-bold",
      outline:
        "rounded-full border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
      "pill-outline":
        "rounded-full border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] text-[var(--text-primary)] hover:border-[var(--primary)] hover:bg-[var(--surface-container-low)]",
      "pill-joy":
        "rounded-full bg-[var(--secondary)] text-[var(--on-secondary)] hover:bg-[var(--secondary-hover)]",
      ghost:
        "rounded-full text-[var(--text-primary)] hover:bg-[var(--surface-container-low)]",
      accent:
        "rounded-full bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-hover)] font-bold",
      soft:
        "rounded-full bg-[var(--surface-variant)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--on-primary)]",
      danger:
        "rounded-full bg-[var(--danger)] text-white hover:opacity-90",
      sun:
        "rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold hover:opacity-95",
      mint:
        "rounded-full bg-[var(--secondary)] text-[var(--on-secondary)] font-semibold hover:bg-[var(--secondary-hover)]",
    };

    const sizes = {
      sm: "text-xs px-3.5 py-1.5 gap-1.5 h-9 min-h-[36px]",
      md: "text-sm px-4 py-2 gap-2 h-10 min-h-[40px]",
      lg: "text-sm sm:text-base px-6 py-2.5 gap-2 h-11 min-h-[44px]",
      xl: "text-base px-7 py-3 gap-2.5 h-12 min-h-[48px]",
      icon: "h-10 w-10 min-w-[40px] min-h-[40px] p-0 rounded-full",
      "icon-sm": "h-8 w-8 min-w-[36px] min-h-[36px] p-0 rounded-full",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4 text-current shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>{children}</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export interface IconButtonProps extends ButtonProps {
  "aria-label": string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = "icon", variant = "ghost", ...props }, ref) => {
    return <Button ref={ref} size={size} variant={variant} {...props} />;
  }
);

IconButton.displayName = "IconButton";
