import { cn } from "@/lib/utils";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  kicker?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function SectionTitle({
  title,
  subtitle,
  kicker,
  align = "left",
  tone = "dark",
  className
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
        className
      )}
    >
      {kicker ? (
        <p
          className={cn(
            "text-xs font-bold uppercase tracking-[0.24em]",
            tone === "light" ? "text-amber-300 drop-shadow-sm" : "text-[#7A4B1A]"
          )}
        >
          {kicker}
        </p>
      ) : null}
      <h2
        className={cn(
          "text-3xl font-bold md:text-4xl",
          tone === "light" ? "text-amber-50" : "text-[#120F0D]"
        )}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={cn(
            "text-lg leading-relaxed md:text-xl",
            tone === "light" ? "text-sand/95 font-medium" : "text-[#2B231B] font-medium"
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
