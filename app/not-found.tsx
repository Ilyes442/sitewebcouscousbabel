import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="space-y-4 max-w-md">
        <h1 className="font-heading text-6xl font-bold text-gold">404</h1>
        <h2 className="text-2xl font-bold text-ink">Page introuvable</h2>
        <p className="text-sm text-ink/75 leading-relaxed">
          La page que vous recherchez semble introuvable ou a été déplacée.
        </p>
        <div className="pt-4">
          <Link
            href="/sitewebcouscousbabel/fr"
            className="inline-flex rounded-full bg-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink shadow transition-colors hover:bg-saffron"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
