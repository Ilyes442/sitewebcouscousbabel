import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";

interface LocationBlockProps {
  title: string;
  buttonLabel: string;
}

export function LocationBlock({ title, buttonLabel }: LocationBlockProps) {
  return (
    <div className="dark-shell relative overflow-hidden p-6 md:p-8">
      <div className="ornamental-layer" />
      <div className="relative z-10 space-y-4">
        <h3 className="text-2xl font-semibold text-sand">{title}</h3>
        <p className="max-w-xl text-lg text-sand/85">{businessInfo.address}</p>
        <div className="flex flex-wrap items-center gap-3">
          <CTAButton href={businessInfo.mapUrl} label={buttonLabel} external />
        </div>
      </div>
    </div>
  );
}

