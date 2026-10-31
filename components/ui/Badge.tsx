import { cn } from "@/lib/utils";

interface BadgeProps {
  label: string;
  className?: string;
  variant?: "dark" | "light";
}

export function Badge({ label, className, variant = "dark" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] shadow-sm",
        variant === "dark"
          ? "border border-gold/60 bg-[#16120F]/90 text-amber-300 backdrop-blur-sm"
          : "border border-amber-600/30 bg-amber-500/15 text-[#7A4B1A]",
        className
      )}
    >
      {label}
    </span>
  );
}

