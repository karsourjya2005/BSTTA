import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "navy"
  | "crimson"
  | "gold"
  | "emerald"
  | "amber"
  | "slate"
  | "sky";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  navy: "bg-navy-900/10 text-navy-900 ring-navy-900/15",
  crimson: "bg-crimson-600/10 text-crimson-700 ring-crimson-600/20",
  gold: "bg-gold-100 text-gold-600 ring-gold-500/30",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  slate: "bg-slate-100 text-slate-700 ring-slate-300/60",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

export function Badge({
  className,
  tone = "slate",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
