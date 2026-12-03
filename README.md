# Couscous Babel

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Netlify](https://img.shields.io/badge/Hosted_on-Netlify-00C7B7?logo=netlify&logoColor=white)](https://couscous-babel.netlify.app)

Site web conçu pour un **traiteur oriental artisanal** (**Couscous Babel**, situé à Montauban — 671 Avenue Jean Moulin) : vitrine culinaire, commande de plats et plateaux à emporter (couscous, tajines, pastillas, pâtisseries orientales), et réservations sur commande pour repas familiaux et événements.

**Démo en ligne :** [https://couscous-babel.netlify.app](https://couscous-babel.netlify.app)

---

## À propos du projet

Ce dépôt héberge le site web officiel d'un **traiteur** spécialisé dans la cuisine orientale artisanale à Montauban :
- **Commande de plats & plateaux à emporter** : consultation de la carte complète avec filtres, préparation d'un plateau de sélection et précommande pour les spécialités mijotées.
- **Événements & grandes tablées** : tunnel de réservation / demande sur mesure en 3 étapes adapté aux repas de famille, réceptions et événements professionnels.
- **Expérience multilingue (FR / EN / AR)** : interface traduite en français, anglais et arabe (avec mise en page RTL complète).

---

## Fonctionnalités

- **Pages multi-vues (Next.js App Router)** :
  - Accueil (`/[locale]`) avec plats phares, suggestions du chef et FAQ accordéon
  - Carte interactive (`/[locale]/menu`) avec recherche instantanée, filtres par catégorie / végétarien / précommande, synchronisation URL et plateau de sélection
  - Tunnel de réservation en 3 étapes (modal accessible, validation multilingue et export Google Calendar)
  - Galerie culinaire (`/[locale]/gallery`) avec lightbox
  - Avis clients (`/[locale]/reviews`) avec filtrage interactif
  - Contact & localisation (`/[locale]/contact`) avec carte OpenStreetMap intégrée (conforme CSP), copie d'adresse en 1 clic, lien d'itinéraire et formulaire de commande
  - À propos (`/[locale]/about`) et Mentions légales / RGPD (`/[locale]/legal`)
- **Internationalisation (FR / EN / AR)** :
  - Détection automatique de la langue navigateur via `middleware.ts`
  - Sélecteur de langue dans l'en-tête avec persistance par cookie sécurisé
  - Support complet **RTL** pour l'arabe
- **Design & Accessibilité (WCAG 2.1 AA)** :
  - Palette or / encre / sable, motifs orientaux subtils et animations Framer Motion
  - Contrastes renforcés, cibles tactiles mobiles `44px+`, indicateurs `focus-visible` clavier et barre d'actions mobile fixe
- **SEO & Données structurées** :
  - Métadonnées localisées par page (`OpenGraph`, `Twitter Card`, balises `hreflang`)
  - Graphe **Schema.org JSON-LD** (`Restaurant`, `Menu`, `Review`, `AggregateRating`)
  - `sitemap.xml` enrichi d'images et `robots.txt` générés dynamiquement
- **Sécurité & Télémétrie** :
  - En-têtes de sécurité globaux dans `middleware.ts` (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, `COOP`/`CORP`)
  - Endpoint `POST /api/track` durci : liste blanche d'événements, vérification `Content-Type`, limite de taille payload, contrôle `same-origin`, rate limiting par IP et nettoyage anti log-injection

---

## Stack technique

- **Framework** : Next.js 15 (App Router, React 19)
- **Langage** : TypeScript 5.8
- **Styles & Animations** : Tailwind CSS 3.4, Framer Motion 12, Lucide React
- **Tests** : Node.js built-in test runner (`node --test`)
- **Hébergement** : Netlify (Next.js Runtime)

---

## Démarrage local

Prérequis : **Node.js 20+**

```bash
npm install
npm run dev
```

L'application est servie sous le préfixe `/sitewebcouscousbabel` (ex. `http://localhost:3000/sitewebcouscousbabel/fr`).

### Scripts disponibles

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Next.js |
| `npm run build` | Compile le build de production |
| `npm run start` | Démarre le serveur Next.js compilé |
| `npm run lint` | Vérifie la qualité du code avec ESLint |
| `npm test` | Exécute la suite de tests (`tests/*.test.mjs`) |

---

## Architecture du projet

```text
app/
  [locale]/          # Pages multilingues (home, menu, gallery, reviews, contact, about, legal)
  api/track/         # Endpoint de télémétrie CTA durci
  robots.ts          # Génération dynamique robots.txt
  sitemap.ts         # Sitemap multilingue + images
components/
  cards/             # Cartes plats et avis
  contact/           # Formulaire de contact
  gallery/           # Grille galerie & lightbox
  home/              # Accordéon FAQ
  layout/            # Header, Footer, barre mobile fixe
  menu/              # Carte interactive, filtres, suggestions du chef
  reservation/       # Modal et validation du tunnel de réservation 3 étapes
  reviews/           # Filtrage interactif des avis
  seo/               # Injection JSON-LD
  ui/                # Composants réutilisables (CTA, Badge, LocationBlock, LanguageSwitcher…)
data/
  business.ts        # Coordonnées, horaires, informations du traiteur
  faq.ts             # Questions fréquentes
  gallery.ts         # Photos de la galerie
  menu.ts            # Catégories, plats, prix et badges
  reviews.ts         # Avis clients
  suggestions.ts     # Suggestions du chef et fraîcheur
lib/
  contracts/         # Contrats TypeScript (menu, réservation, tunnel, carte, Schema.org)
  i18n/              # Configuration i18n et dictionnaires fr / en / ar
  seo/               # Générateurs Schema.org JSON-LD et métadonnées
public/
  images/gallery/    # Photographies culinaires et d'ambiance
docs/
  specs/             # Spécifications d'architecture et contrats UX/SEO
  audit/             # Rapports d'audit UX/accessibilité
  ops/               # Runbook de supervision production
tests/               # Suite de tests unitaires et contractuels (node --test)
netlify.toml         # Configuration de build et redirections Netlify
middleware.ts        # Routage i18n et en-têtes de sécurité HTTP
```

---

## Personnalisation rapide

- **Carte et tarifs** : `data/menu.ts` et `data/suggestions.ts`
- **Coordonnées et horaires** : `data/business.ts`
- **Avis clients** : `data/reviews.ts`
- **Galerie photos** : `data/gallery.ts` et `public/images/gallery/`
- **Traductions FR / EN / AR** : `lib/i18n/dictionaries/`

---

## Déploiement sur Netlify

Le dépôt inclut un fichier [`netlify.toml`](./netlify.toml) configuré pour le runtime Next.js officiel de Netlify (`publish = ".next"`, `command = "npm run build"`, Node.js 20) ainsi que les redirections depuis la racine (`/`, `/fr`, `/en`, `/ar`, `/robots.txt`, `/sitemap.xml`).

Variables d'environnement recommandées en production :

- `NEXT_PUBLIC_SITE_URL` : URL publique du site (ex. `https://couscous-babel.netlify.app`)
