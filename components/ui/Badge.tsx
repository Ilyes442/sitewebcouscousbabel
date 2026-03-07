import { cn } from "@/lib/utils";

interface BadgeProps {
  label: string;
  className?: string;
}

export function Badge({ label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border border-gold/60 bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink",
        className
      )}
    >
      {label}
    </span>
  );
}

