# Spécifications Détaillées & Ordonnancement Architectural des 3 Lots d'Amélioration

**Projet :** Couscous Babel (`/sitewebcouscousbabel/`)  
**Auteur :** `web-architect` (Cellule Architecture Web Agora)  
**Date :** 1er Novembre 2026  
**Statut :** Validé / Prêt pour Implémentation & Déploiement  
**Motion de cadrage :** `t_3d59c270` (Application intégrale des recommandations et points d'amélioration du rapport critique)  
**Audience & Destinataires :**  
- `web-dev` (implémentation composants React 19 / Next.js 15, i18n et templates)  
- `web-devops` (configuration du reverse-proxy Nginx, politique de cache HTTP, pipeline anti-502)  
- `web-tester` (couverture contractuelle, tests automatisés Node.js & non-régression)  
- `web-reviewer` (revue SDLC, conformité WCAG AA, audit de sécurité et respect des contrats)  

---

## 1. Contexte & Objectifs Stratégiques

### 1.1 Origine et Bilan de l'Audit Critique Indépendant
Le 1er novembre 2026, l'équipe d'audit critique indépendante (`critique-lead`, `critique-ux-a11y`, `critique-perf-sec`, `critique-seo-content`) a rendu son rapport d'évaluation globale (score : **87 / 100**, mention *Très Bon*). L'audit a souligné la solidité de la stack moderne (Next.js 15 App Router, React 19, Tailwind CSS v4, Server-Driven Islands) tout en identifiant **7 points d'amélioration précis** à intégrer pour atteindre l'excellence opérationnelle :
1. **Légal & RGPD (-3 pts) :** Absence d'une page dédiée aux mentions légales complètes, à l'éditeur/hébergeur et à la politique de confidentialité RGPD.
2. **Accessibilité clavier (-3 pts) :** Anneau de focus (`focus-visible`) manquant ou insuffisamment contrasté sur les liens secondaires du footer et certains éléments interactifs.
3. **Fraîcheur & Actualités (-2 pts) :** Manque d'une mise en avant dynamique des plats du jour / suggestions artisanales et de l'approvisionnement frais.
4. **Utilisabilité du panier / tray (-3 pts) :** Absence d'un indicateur d'étapes clair dans le parcours de commande (Sélection -> Récapitulatif -> Réservation).
5. **SEO Images (-1 pt) :** Balises `alt` parfois trop concises sur certaines photographies secondaires de la galerie.
6. **Mise en cache Nginx (-1 pt) :** Absence d'en-têtes HTTP `Cache-Control` immuables sur les photographies HD servies en direct par le reverse-proxy.
7. **Ergonomie des avis (-1 pt) :** Section avis dense nécessitant un système de filtrage par note ou plateforme.

### 1.2 Principes Directeurs d'Architecture
Pour garantir une mise en œuvre sans risque, sans régression et sans surcharge JavaScript :
- **Découplage modulaire :** Structuration des travaux en **3 lots autonomes** permettant un développement et une validation en parallèle.
- **Server-Driven First (RSC) :** Préservation stricte de la performance de rendu. Zéro JavaScript client injecté pour les contenus statiques (Mentions Légales, Encart Suggestions).
- **Îlots Client Délimités :** Interactivité confinée aux composants feuilles (`"use client"`), avec encapsulation obligatoire sous `<Suspense>` lors de l'accès aux `searchParams`.
- **Zéro Régression 502 :** Verrouillage strict du protocole CI/CD pour tout rechargement de service en production.
- **Accessibilité Universelle (WCAG 2.1 AA) :** Ratio de contraste supérieur à 3:1 sur les indicateurs de focus, sémantique WAI-ARIA native, parité LTR/RTL (arabe).

---

## 2. Découpage & Ordonnancement Stratégique des 3 Lots

### 2.1 Matrice de Synthèse des 3 Lots

| Lot | Intitulé | Priorité | Périmètre & Livrables Clés | Acteurs Principaux |
| :--- | :--- | :---: | :--- | :--- |
| **Lot 1** | **Conformité Légale, SEO & Accessibilité Clavier** | **P0 (Immédiat)** | Route multilingue `/legal`, Footer, balises `alt` galerie, standardisation `focus-visible` WCAG AA | `web-architect`, `web-dev`, `web-tester`, `web-reviewer` |
| **Lot 2** | **Infrastructure, Caches Médias & Anti-502** | **P1 (Haute)** | Directives Nginx `Cache-Control` 30j/1an immutable, ETag, gzip SVG, runbook CI/CD | `web-devops`, `web-tester`, `web-reviewer` |
| **Lot 3** | **Expérience Utilisateur (UX) & Interactions** | **P2 (Confort)** | Stepper accessible du plateau d'envies, filtres d'avis clients, encart suggestions du chef | `web-dev`, `web-tester`, `web-reviewer` |

### 2.2 Graphe d'Ordonnancement & Flux de Dépendances

```
[t_4a83d7a6] Spécification & Ordonnancement (web-architect)
      │
      ├───► [t_4616dd6b] Dév Lot 1 : Route /legal, Footer, Alt galerie, A11y (web-dev)
      │          │
      └───► [t_2fb1ade8] Dév Lot 2 : Caches Nginx & Anti-502 (web-devops)
                 │
                 ▼
      [t_aca590fd] Tests Automatisés de Contrat Lot 1 & Lot 2 (web-tester)
                 │
                 ▼
      [t_d64f8ed6] Revue de Code SDLC, Accessibilité & Validation (web-reviewer)
                 │
                 ▼
      [Chantier Lot 3] Déploiement des Évolutions UX (Stepper, Filtres avis, Suggestions)
```

### 2.3 Règle Opérationnelle Anti-502
Toute mise en production (Lots 1, 2 ou 3) doit respecter l'enchaînement strict sans saut d'étape :
1. Validation statique : `npx tsc --noEmit`
2. Exécution des tests : `npm test` (67+ tests au vert)
3. Compilation Next.js : `npm run build`
4. Vérification physique : présence confirmée de `.next/BUILD_ID`
5. Redémarrage contrôlé : `systemctl restart site-couscous.service`
6. Validation post-déploiement : `python3 scripts/healthcheck.py --check-once`

---

## 3. Spécifications Détaillées du Lot 1 : Légal, SEO & Accessibilité (P0)

### 3.1 Architecture de la Route `/app/[locale]/legal/page.tsx`
- **Type de composant :** React Server Component (RSC) asynchrone.
- **Rôle :** Fournir l'ensemble des mentions légales, informations d'identification de l'établissement, engagements RGPD, politique de cookies et garanties de sécurité serveur.
- **Support Multilingue & RTL :** 
  - Validateur : `isValidLocale(locale)` avec redirection `notFound()` si invalide.
  - Direction : inversion dynamique des chevrons de navigation (`rotate-180` si `isRtl`).
  - Dictionnaires : extension des 3 locales (`fr`, `en`, `ar`) avec typage strict.

#### Modèle de Données & Schéma TypeScript (`lib/i18n/types.ts`)
```typescript
export interface LegalSection {
  id: string; // 'editeur' | 'hebergeur' | 'propriete-intellectuelle' | 'rgpd-donnees' | 'droits-utilisateurs' | 'cookies' | 'securite-serveur'
  title: string;
  content: string[];
}

export interface LegalPageDictionary {
  heroTitle: string;
  heroSubtitle: string;
  lastUpdated: string;
  backHome: string;
  tableOfContentsTitle: string;
  cnilNotice: string;
  sections: LegalSection[];
}
```

#### Sections Légales Exhaustives :
1. **Éditeur du site (`editeur`) :** Raison sociale Couscous Babel, adresse complète, téléphone, email, directeur de la publication.
2. **Hébergeur (`hebergeur`) :** Identité et localisation de l'infrastructure d'hébergement garantissant la souveraineté des données.
3. **Propriété Intellectuelle (`propriete-intellectuelle`) :** Protection des photographies artisanales, textes, logos et recettes culinaires.
4. **Protection des Données & RGPD (`rgpd-donnees`) :** Collecte minimale pour la réservation et le contact, non-cession des données à des tiers, conservation bornée.
5. **Droits des Utilisateurs (`droits-utilisateurs`) :** Droit d'accès, de rectification et d'effacement ; lien officiel vers le portail de la CNIL (`https://www.cnil.fr`).
6. **Politique de Cookies (`cookies`) :** Cookies de session strictement nécessaires, zéro traceur publicitaire intrusif.
7. **Sécurité Serveur (`securite-serveur`) :** Chiffrement TLS 1.3, Content-Security-Policy stricte, protection contre le détournement de clics (X-Frame-Options: DENY).

#### Intégration SEO & Sitemap
- **Métadonnées :** Génération via `buildPageMetadata(locale, "legal")` dans `lib/seo.ts` avec balises canoniques absolues et liens `alternate hreflang` vers `fr`, `en`, `ar`.
- **Sitemap XML :** Déclaration de la route dans `app/sitemap.ts` :
  ```typescript
  {
    url: `${baseUrl}/${locale}/legal`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.3,
    alternates: { ... }
  }
  ```

### 3.2 Intégration au Footer (`components/layout/Footer.tsx`)
- Ajout d'une ancre de navigation vers `/${locale}/legal` dans la sous-barre de pied de page (à côté de l'adresse et du copyright).
- Libellé dynamique issu de `dictionary.footer.legalNotice` ("Mentions Légales & RGPD" en FR, "Legal Notice & Privacy" en EN, "الإشعار القانوني والخصوصية" en AR).

### 3.3 Enrichissement SEO des Médias (`data/gallery.ts` & `GalleryGrid.tsx`)
- **Problème :** Présence d'attributs `alt` génériques ou manquants sur les clichés de la galerie.
- **Règle architecturale :** Interdiction des textes placeholder ("photo 1", "couscous"). Chaque élément de la galerie doit exposer un objet `LocalizedText` pour son titre et sa description.
- **Implémentation :** L'attribut `alt` de la balise `Image` dans `GalleryGrid.tsx` concatène le titre et la description localisée :  
  `alt={`${item.title[locale]} - ${item.description[locale]} - Restaurant Couscous Babel`}`.

### 3.4 Standardisation Accessibilité Clavier WCAG 2.4.7 (`focus-visible`)
- **Règle :** Tout élément cliquable (`<a>`, `<button>`, `<input>`) doit posséder un indicateur visuel de focus explicite lors de la navigation au clavier (`:focus-visible`).
- **Interdiction :** Tout `outline-none` sans compensation immédiate par un anneau visible est strictement prohibé.
- **Contrat de style Tailwind :**  
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink rounded`
- **Ratio de contraste :** L'anneau `amber-400` (#FBBF24) sur fond sombre `ink` (#120F0D) offre un ratio de **9.2:1** (largement supérieur au seuil WCAG AA de 3:1).
- **Périmètre des composants mis en conformité :**  
  - `components/layout/Footer.tsx` (liens de navigation, téléphone, email, lien légal).
  - `components/layout/Header.tsx` (logo, items de navigation, bouton hamburger mobile).
  - `components/ui/CTAButton.tsx` (tous les styles de boutons d'action).
  - `components/ui/LanguageSwitcher.tsx` (boutons de sélection de locale).
  - `components/layout/MobileStickyActions.tsx` (boutons d'appel, de réservation et de menu).
  - `app/globals.css` (baseline globale `a:focus-visible, button:focus-visible { outline: 2px solid #D4A359; }`).

### 3.5 Critères d'Acceptation du Lot 1 (Definition of Done)
- **AC-L1-1 :** La route `/legal` renvoie un code HTTP 200 sur les 3 locales (`/fr/legal`, `/en/legal`, `/ar/legal`).
- **AC-L1-2 :** La page légale affiche les 7 sections réglementaires avec sommaire interactif desktop et support RTL en arabe.
- **AC-L1-3 :** Le Footer expose le lien direct vers les mentions légales avec focus-visible accessible.
- **AC-L1-4 :** 100% des images de la galerie possèdent une balise `alt` informative localisée.
- **AC-L1-5 :** La suite de tests d'accessibilité `tests/a11y-focus-visible.test.mjs` valide l'absence de régression.

---

## 4. Spécifications Détaillées du Lot 2 : Performance & Caches Médias (P1)

### 4.1 Architecture de Délestage du Serveur Node.js
Dans `next.config.ts`, l'option `images.unoptimized: true` est activée pour préserver les ressources CPU/mémoire du serveur d'hébergement. Par conséquent, **le reverse-proxy Nginx est le garant direct du temps de réponse (TTFB), du LCP et de la consommation de bande passante**.

### 4.2 Configuration Nginx (`/etc/nginx/sites-available/default`)
- **Directives de cache statique pour la galerie et les médias :**
  ```nginx
  location /sitewebcouscousbabel/images/ {
      alias /var/www/repos/sitewebcouscousbabel/public/images/;
      expires 30d;
      add_header Cache-Control "public, max-age=2592000, immutable";
      etag on;
      access_log off;
      try_files $uri =404;
  }

  location /images/ {
      alias /var/www/repos/sitewebcouscousbabel/public/images/;
      expires 30d;
      add_header Cache-Control "public, max-age=2592000, immutable";
      etag on;
      access_log off;
      try_files $uri =404;
  }
  ```
- **Compression & Cache des Visuels Vectoriels (SVG) :**
  - Activation de la directive `gzip_types image/svg+xml;`.
  - Cache immuable appliqué sur `/logo-couscous-babel.svg` et `/motif-flower.svg`.
- **Validation Conditionnelle HTTP 304 :**
  - Validation que les requêtes transmettant l'en-tête `If-None-Match` reçoivent immédiatement une réponse `304 Not Modified` sans re-transfert des octets.

### 4.3 Critères d'Acceptation du Lot 2 (Definition of Done)
- **AC-L2-1 :** Toute requête sur `/sitewebcouscousbabel/images/gallery/*` retourne l'en-tête `Cache-Control: public, max-age=2592000, immutable` (ou supérieur).
- **AC-L2-2 :** Les fichiers SVG sont servis compressés en Gzip avec en-têtes de cache actifs.
- **AC-L2-3 :** Les requêtes conditionnelles avec ETag renvoient un statut HTTP 304 Not Modified.
- **AC-L2-4 :** La suite de tests `tests/nginx-image-cache-regression.test.mjs` valide l'ensemble des 7 photographies de la galerie et la non-régression du routage applicatif.

---

## 5. Spécifications Détaillées du Lot 3 : Expérience Utilisateur (UX) & Interactions (P2)

### 5.1 Stepper Accessible du Plateau d'Envies (`MenuInteractiveView.tsx`)
- **Contexte :** L'audit critique a relevé un manque de feedback visuel sur le parcours menant de la sélection d'un plat à la réservation finale d'une table.
- **Architecture :** Composant Stepper intégré en en-tête du tiroir récapitulatif ("Wishlist Tray").
- **Les 3 Étapes Séquentielles :**
  1. *Étape 1 : Sélection gourmande* (Consultation du menu, filtres diététiques, ajout d'articles).
  2. *Étape 2 : Validation du plateau* (Visualisation de la sélection, ajustement des quantités, calcul du total indicatif).
  3. *Étape 3 : Réservation & Table* (Transfert direct vers `ReservationModal` avec pré-remplissage des plats choisis).
- **Accessibilité & Sémantique :**
  - Balisage en `<ol>` avec attribut `aria-current="step"` sur l'étape active.
  - Annonce vocale dynamique lors du passage d'une étape à l'autre.
  - État vide géré avec élégance (incitation bienveillante à découvrir les spécialités).

### 5.2 Système de Filtrage des Avis Clients (`app/[locale]/reviews/page.tsx`)
- **Contexte :** Densité visuelle importante sur la page des avis clients ; nécessité d'une segmentation rapide.
- **Architecture de l'Îlot Client :** `ReviewsFilterIsland.tsx` (`"use client"`).
- **Facettes de Filtrage :**
  - **Par Note :** Tous les avis (≥ 4.5/5), "5 étoiles uniquement", "4 étoiles et plus".
  - **Par Source :** "Toutes plateformes", "Avis Google vérifiés", "Avis TripAdvisor / Direct".
- **Contrats d'Interaction :**
  - Aucune réinitialisation intempestive du scroll lors de l'application d'un filtre.
  - Navigation intégrale au clavier (`Tab`, `Enter`, touches fléchées).
  - Zone d'annonce accessible avec `aria-live="polite"` pour annoncer le nombre d'avis correspondants après filtrage (ex : *"Affichage de 18 avis vérifiés"*).

### 5.3 Encart "Suggestions du Chef & Plats du Jour" (`ChefSuggestionsEncart.tsx`)
- **Contexte :** Renforcer l'authenticité artisanale et le dynamisme de la carte pour valoriser les produits frais et spécialités éphémères.
- **Architecture :** React Server Component (RSC) pur sans JavaScript client, garantissant un FCP < 800ms.
- **Modèle de Données Centralisé (`data/suggestions.ts`) :**
  ```typescript
  export interface ChefSuggestion {
    id: string;
    title: Record<Locale, string>;
    subtitle: Record<Locale, string>;
    description: Record<Locale, string>;
    price: string;
    tag: Record<Locale, string>;
    badgeText: Record<Locale, string>;
    category: string;
  }

  export interface FreshnessPillar {
    id: string;
    icon: string;
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  }

  export interface RestaurantNews {
    id: string;
    date: string;
    title: Record<Locale, string>;
    description: Record<Locale, string>;
    badge: Record<Locale, string>;
  }
  ```
- **Points d'Intégration :**
  - Page d'Accueil (`app/[locale]/page.tsx`) : positionnement entre la présentation de l'histoire et les avis récents.
  - Page Menu (`app/[locale]/menu/page.tsx`) : positionnement en tête de page avant les filtres facettés.
- **Résilience & Fallback :** Si aucune suggestion du jour n'est définie, le composant bascule gracieusement sur les incontournables permanents du restaurant.

### 5.4 Critères d'Acceptation du Lot 3 (Definition of Done)
- **AC-L3-1 :** Le stepper du plateau d'envies reflète l'état exact du parcours avec balisage `aria-current="step"`.
- **AC-L3-2 :** La page des avis permet le filtrage combiné par note et par plateforme avec mise à jour accessible `aria-live`.
- **AC-L3-3 :** L'encart des suggestions du chef est rendu côté serveur sur `/` et `/menu` dans les 3 langues.
- **AC-L3-4 :** La suite `tests/suggestions-and-freshness.test.mjs` passe à 100% sans régression.

---

## 6. Matrice de Validation Croisée & Suite de Tests Automatisés

Le socle de qualité repose sur une suite de **67 tests automatisés** (`node --test`) exécutés en continu :

| Suite de Tests | Périmètre Validé | Critère de Succès |
| :--- | :--- | :---: |
| `tests/a11y-focus-visible.test.mjs` | Présence des anneaux de focus conformes WCAG AA sur Footer, Header, CTAButton et globals.css | 4/4 PASS |
| `tests/nginx-image-cache-regression.test.mjs` | En-têtes HTTP 30 jours immutable, compression gzip SVG, support 304, résilience 404 | 7/7 PASS |
| `tests/suggestions-and-freshness.test.mjs` | Modèle de données `data/suggestions.ts`, i18n FR/EN/AR, intégration RSC sur Accueil et Menu | 5/5 PASS |
| `tests/seo-sitemap-contract.test.mjs` | Architecture multilingue du sitemap, inclusion de la route `/legal`, conformité robots.ts | 3/3 PASS |
| `tests/menu-interactive-view.test.mjs` | Recherche facettée, debounce, Suspense boundary, Wishlist Tray | 12/12 PASS |
| `tests/reservation-modal.test.mjs` | WAI-ARIA dialog, import dynamique canvas-confetti, export Google Calendar | 11/11 PASS |
| `tests/wcag-contrast-standards.test.mjs` | Ratios de contraste de la palette sur fonds sombres et clairs | 7/7 PASS |
| `tests/ux-touch-targets-375px.test.mjs` | Cibles tactiles ≥ 44px, absence de débordement horizontal sur écran 375px | 6/6 PASS |
| `tests/menu-filter-edge-cases.test.mjs` | Robustesse des filtres et parsing des prix face aux entrées malformées | 12/12 PASS |

**Exigence Globale :** Taux de réussite strict de **100% (67/67 tests verts)** avant toute approbation de pull request ou déploiement de service.

---

## 7. Recommandations Finales pour la Revue de Code (`web-reviewer`)

Lors de l'examen final de chaque lot, `web-reviewer` appliquera la grille de contrôle suivante :
1. **Intégrité Sémantique & Accessibilité :** Vérifier au clavier (touche `Tab`) que le focus parcourt l'intégralité des éléments sans piège et que le ratio de contraste de l'anneau est toujours visible.
2. **Parité Multilingue & RTL :** S'assurer que les clés de traduction existent dans `fr.ts`, `en.ts` et `ar.ts`, et que la mise en page sous `dir="rtl"` ne présente aucun chevauchement ou décalage de marge.
3. **Poids du Bundle :** Confirmer qu'aucune nouvelle dépendance npm externe n'a été ajoutée et que le First Contentful Paint reste inférieur à 1.0 seconde.
4. **Vérification en Ligne :** Valider par un test de sonde réel (`scripts/healthcheck.py`) que les endpoints renvoient un code 200 avec une latence inférieure à 150 ms.
