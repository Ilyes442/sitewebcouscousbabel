# Couscous Babel - Site premium multi-pages

Site commercial multi-pages pour **Couscous Babel** (restaurant oriental a emporter), construit avec:

- Next.js (App Router)
- Tailwind CSS
- Framer Motion
- TypeScript

## Fonctionnalites

- Pages:
  - Accueil
  - Carte (`/menu`)
  - Galerie (`/gallery`)
  - Avis (`/reviews`)
  - Contact / commande (`/contact`)
  - A propos (`/about`)
- i18n:
  - detection auto de langue navigateur via `middleware.ts`
  - langues: **fr / en / ar**
  - switch manuel dans le header
  - support RTL pour l'arabe
- Design:
  - palette dore/noir + tons sable
  - motifs orientaux subtils
  - animations Framer Motion
  - lightbox galerie
  - barre d'actions mobile fixe (Appeler / Commander)
  - section FAQ interactive sur l'accueil
- Conversion:
  - tracking des clics CTA (appel, commande, menu, itineraire, avis)
  - tracking envoi formulaire contact (mode demo)
  - endpoint `POST /api/track`
- SEO:
  - metadata par page
  - `sitemap.xml`
  - `robots.txt`

## Lancement local

Prerequis: **Node.js 20+**

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

## Structure utile

```text
app/
  [locale]/
components/
  cards/
  gallery/
  layout/
  ui/
data/
  business.ts
  gallery.ts
  menu.ts
  reviews.ts
lib/
  i18n/
  seo.ts
public/
  logo-couscous-babel.svg
  images/gallery/*.svg
```

## Modifications rapides

- Menu/prix: `data/menu.ts`
- Avis fallback: `data/reviews.ts`
- Infos contact/horaires: `data/business.ts`
- Traductions: `lib/i18n/dictionaries/*.ts`
- Galerie: `data/gallery.ts` + `public/images/gallery/`

## Notes production

- Le formulaire de contact est un bloc UI a connecter a votre backend email/API.
- Les liens reseaux et certains contacts sont des placeholders.

## Securite appliquee

- Next.js et `eslint-config-next` mis a jour en version corrigee (`15.5.12`).
- Headers de securite globaux via `middleware.ts`:
  - Content-Security-Policy
  - X-Content-Type-Options
  - X-Frame-Options
  - Referrer-Policy
  - Permissions-Policy
  - X-Permitted-Cross-Domain-Policies
  - HSTS (si HTTPS detecte)
- Cookie `locale` avec `HttpOnly`, `SameSite=Lax` et `Secure` en production.
- Endpoint tracking `/api/track` durci:
  - validation stricte des evenements
  - verification `Content-Type: application/json`
  - limite de taille payload (header + taille reelle lue)
  - controle d'origine (same-origin)
  - rate limiting basique par IP
  - nettoyage de caracteres de controle (anti log injection)
  - reponses `Cache-Control: no-store`




  Preview : https://tourmaline-gumption-e9c7ac.netlify.app
