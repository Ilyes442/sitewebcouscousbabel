import Link from "next/link";
import { businessInfo } from "@/data/business";

interface ContactBlockProps {
  labels: {
    address: string;
    phone: string;
    email: string;
    social: string;
  };
}

export function ContactBlock({ labels }: ContactBlockProps) {
  return (
    <div className="glass-card p-6">
      <div className="space-y-4 text-base text-ink/85">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">{labels.address}</p>
          <p className="text-lg font-semibold text-ink">{businessInfo.address}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">{labels.phone}</p>
          <Link
            href={businessInfo.callHref}
            className="inline-block rounded text-lg font-semibold text-ink hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          >
            {businessInfo.phone}
          </Link>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">{labels.email}</p>
          <Link
            href={businessInfo.emailHref}
            className="inline-block rounded text-lg font-semibold text-ink hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          >
            {businessInfo.email}
          </Link>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">{labels.social}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {businessInfo.socials.map((social) => (
              <Link
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-gold/45 px-3 py-1 text-sm font-semibold tracking-[0.1em] text-ink transition-colors hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                {social.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
