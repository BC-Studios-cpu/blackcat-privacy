import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-sm font-medium whitespace-nowrap", {
  variants: {
    variant: {
      default: "bg-petrol-50 text-petrol-800",
      neutral: "bg-muted text-foreground/80",
      ok: "bg-[#E6F1EA] text-[#245E3C]",
      warn: "bg-[#FBF0DC] text-[#7A4C0B]",
      bad: "bg-[#F8E5E1] text-[#8E3123]",
      info: "bg-[#E7EEF5] text-[#34506B]",
      outline: "border border-border text-foreground/80",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
