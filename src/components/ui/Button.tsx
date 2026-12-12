import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "crimson"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0D1526] text-white hover:bg-[#1a2845] focus-visible:ring-[#3B82F6] shadow-xs",
  crimson:
    "bg-[#0D1526] text-white hover:bg-[#1a2845] focus-visible:ring-[#3B82F6] shadow-xs",
  secondary:
    "bg-[#F5F7FA] text-[#0D1526] hover:bg-slate-200/80 focus-visible:ring-slate-400",
  outline:
    "border border-slate-200 bg-white text-[#0D1526] hover:border-slate-300 hover:bg-[#F5F7FA] focus-visible:ring-slate-400",
  ghost:
    "text-slate-600 hover:bg-[#F5F7FA] hover:text-[#0D1526] focus-visible:ring-slate-400",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow-xs",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-3.5 text-xs gap-1.5 rounded-full",
  md: "min-h-[42px] px-5 text-xs sm:text-sm gap-2 rounded-full",
  lg: "min-h-[48px] px-6 text-sm gap-2 rounded-full",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-tight transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
