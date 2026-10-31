import type { SchemaGraph } from "@/lib/contracts/schema-org";

interface JsonLdProps {
  data: SchemaGraph;
}

/**
 * Server Component pour injection sécurisée Schema.org JSON-LD (@graph).
 *
 * Échappe systématiquement les chevrons ouvrants `<` vers `\u003c` pour
 * prémunir totalement le site contre les failles d'injection XSS via JSON-LD.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c")
      }}
    />
  );
}
