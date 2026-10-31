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
            "text-xs uppercase tracking-[0.24em]",
            tone === "light" ? "text-gold/80" : "text-clay"
          )}
        >
          {kicker}
        </p>
      ) : null}
      <h2
        className={cn(
          "text-3xl font-semibold md:text-4xl",
          tone === "light" ? "text-sand" : "text-ink"
        )}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={cn(
            "text-lg leading-relaxed md:text-xl",
            tone === "light" ? "text-sand/80" : "text-ink/75"
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
