# Spécification Technique d'Architecture : Schema.org JSON-LD (Restaurant, Menu, Reviews)

**Projet :** Couscous Babel (Optimisation SEO & Données Structurées)  
**Auteur :** web-architect  
**Statut :** Validé / Prêt pour Implémentation  
**Destinataires :** web-dev (implémentation `t_seo_2`/`t_seo_4`), web-devops (sitemap/robots `t_seo_3`), web-tester (tests QA & validation Google `t_seo_5`), web-reviewer (revue de conformité `t_seo_6`)  
**Tâche Kanban de référence :** `t_seo_1` (Spécification Schema.org JSON-LD)

---

## 1. Vision Architecturale & Principes Directeurs

### 1.1 Contexte et Objectifs SEO
Le site web **Couscous Babel** (restaurant artisanal et vente à emporter à Montauban) nécessite un balisage sémantique rigoureux sous format **JSON-LD (JavaScript Object Notation for Linked Data)**. 

Les objectifs principaux sont :
1. **Éligibilité Rich Snippets (Résultats enrichis Google) :**
   - Affichage des étoiles de notation (Rich Snippet Étoiles / Avis) dans les SERP Google.
   - Présentation de la fourchette de prix, type de cuisine, horaires et localisation précise.
   - Indexation du menu détaillé dans les carrousels et fiches Google Food / Local Knowledge Graph.
2. **Autorité Locale & Intégration Knowledge Panel :**
   - Référencement local optimisé à Montauban (82000) et Tarn-et-Garonne.
   - Réconciliation d'identité cross-plateformes via `sameAs` (TripAdvisor, Google Business, Instagram, Facebook).
3. **Conformité Next.js 15 & Zero Hydration Mismatch :**
   - Rendu 100% côté serveur via React Server Components (RSC).
   - Génération dynamique et localisée (`fr`, `en`, `ar`) sans surcharge du bundle JavaScript client (0 Ko de JS client ajouté).
   - Sécurité totale contre les failles d'injection XSS via échappement standardisé du JSON.

---

## 2. Modélisation Sémantique & Stratégie Linked Data Graph (`@graph`)

### 2.1 Choix de l'Approche `@graph` vs Balises Disjointes
Plutôt que d'éparpiller des balises `<script type="application/ld+json">` anonymes sans relations explicites, l'architecture retient le format canonique **Linked Data Graph (`@graph`)**.

#### Justification Architecturale :
- **Désambiguïsation :** Permet à Googlebot de lier formellement le Menu (`#menu`) et les Avis (`#review-xxx`) à l'entité racine Restaurant (`#restaurant`).
- **Économie de bande passante :** Évite la duplication des données administratives du restaurant (adresse, coordonnées, nom) dans chaque page enfant.
- **Résilience i18n :** Les identifiants `@id` restent pérennes et stables, tandis que les libellés (`name`, `description`) s'adaptent dynamiquement à la langue courante.

```
+-------------------------------------------------------------+
|                      SchemaGraph (@context)                 |
+-------------------------------------------------------------+
                              |
       +----------------------+----------------------+
       |                                             |
+------------------------------+             +------------------+
|      SchemaRestaurant        |             |    SchemaMenu    |
| @id: "...#restaurant"        | <-----------| @id: "...#menu"  |
| - PostalAddress (Montauban)  | (hasMenu)   | - MenuSection[]  |
| - GeoCoordinates             |             |   - MenuItem[]   |
| - OpeningHoursSpecification  |             |     - Offer (€)  |
| - AggregateRating (4.5★)     |             +------------------+
| - Review[]                   |
| - sameAs (TripAdvisor/Google)|
+------------------------------+
```

---

## 3. Spécification Détaillée des Entités

### 3.1 Entité Racine : `Restaurant`

#### Fiche d'identité technique :
- **`@type` :** `"Restaurant"` (hérite de `FoodEstablishment` et `LocalBusiness`).
- **`@id` :** `https://couscous-babel.fr/#restaurant`
- **`name` :** `"Couscous Babel"`
- **`alternateName` :** `["Babel Couscous", "Couscous Babel Montauban"]`
- **`url` :** `https://couscous-babel.fr/sitewebcouscousbabel/${locale}`
- **`telephone` :** `"+33 6 21 30 65 10"`
- **`email` :** `"babel82000@hotmail.com"`
- **`priceRange` :** `"€"` (repas accessible de 6,50 € à 12,00 €).
- **`servesCuisine` :** `["Marocaine", "Orientale", "Maghrébine", "Halal"]`
- **`acceptsReservations` :** `"True"`
- **`paymentAccepted` :** `"Cash, Credit Card"`
- **`currenciesAccepted` :** `"EUR"`

#### Données Géographiques & Adresse (Vérifiées OpenStreetMap) :
```json
{
  "@type": "PostalAddress",
  "streetAddress": "671 Avenue Jean Moulin",
  "addressLocality": "Montauban",
  "postalCode": "82000",
  "addressRegion": "Occitanie",
  "addressCountry": "FR"
}
```
```json
{
  "@type": "GeoCoordinates",
  "latitude": 44.0286370,
  "longitude": 1.3686090
}
```

#### Horaires d'Ouverture (`OpeningHoursSpecification`) :
Conformément à `data/business.ts` :
1. **Mardi au Samedi :** 09h00 à 20h00 en continu.
2. **Dimanche :** 09h00 à 12h30.
3. **Lundi :** Fermé (omission ou spécification fermée).

```json
[
  {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    "opens": "09:00",
    "closes": "20:00"
  },
  {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": "Sunday",
    "opens": "09:00",
    "closes": "12:30"
  }
]
```

#### Réconciliation Cross-Plateformes (`sameAs`) :
```json
"sameAs": [
  "https://www.tripadvisor.fr/Restaurant_Review-g187172-d5503510-Reviews-Coucous_Babel_a_emporter-Montauban_Tarn_et_Garonne_Occitanie.html",
  "https://share.google/aiSIF41bWadxSBpUT",
  "https://instagram.com/couscousbabel",
  "https://facebook.com/couscousbabel"
]
```

---

### 3.2 Entité Menu : `Menu`, `MenuSection`, `MenuItem`

#### Localisation dans l'arborescence :
- Accessible sur la route `/sitewebcouscousbabel/${locale}/menu`.
- Lié au restaurant parent via `hasMenu: "https://couscous-babel.fr/#menu"`.

#### Structure des Catégories (`MenuSection`) :
Mapping strict avec les identifiants de `data/menu.ts` :

| ID Catégorie | Nom FR | Nom EN | Nom AR | Tag Diététique par défaut |
|---|---|---|---|---|
| `couscous` | Les couscous | Couscous | الكسكس | `HalalDiet` |
| `tajines` | Les tajines | Tajines | الطواجن | `HalalDiet` |
| `pastillas` | Les pastillas | Pastillas | البسطيلة | `HalalDiet` |
| `briques` | Les briques et entrées | Briques & starters | البريك والمقبلات | `HalalDiet` |
| `pastries` | Les pâtisseries orientales | Oriental pastries | الحلويات الشرقية | `VegetarianDiet` |

#### Spécification d'un plat (`MenuItem`) :
- **`@type` :** `"MenuItem"`
- **`@id` :** `https://couscous-babel.fr/#item-${item.id}`
- **`name` :** Nom localisé (`item.name[locale]`).
- **`description` :** Description localisée (`item.description[locale]`).
- **`image` :** URL absolue préfixée par le domaine canonique (ex: `https://couscous-babel.fr/sitewebcouscousbabel/images/gallery/couscous-royal.jpg`).
- **`offers` :**
  - `@type` : `"Offer"`
  - `price` : Valeur numérique flottante extraite de la chaîne (ex: `"9,50 €"` → `9.50`).
  - `priceCurrency` : `"EUR"`
  - `availability` : `"https://schema.org/InStock"` (ou `"https://schema.org/PreOrder"` si `preOrder === true`).
- **`suitableForDiet` :**
  - `"https://schema.org/VegetarianDiet"` pour `couscous-legumes` et les pâtisseries.
  - `"https://schema.org/HalalDiet"` pour les viandes et volailles.

---

### 3.3 Entités Avis & Réputation : `AggregateRating` et `Review`

#### Conformité aux Directives Google Search Central :
Pour être éligibles aux rich snippets sans risquer de pénalité algorithmique pour balisage trompeur :
1. **Source tierce transparente :** Chaque avis individuel stipule son éditeur tiers (`publisher`: `TripAdvisor` ou `Google`).
2. **Agrégation mathématique prouvée :**
   - Source 1 : Tripadvisor (Note : 4.5/5, 6 avis vérifiés)
   - Source 2 : Google (Note : 4.4/5, 8 avis vérifiés)
   - **Moyenne globale pondérée :** 4.45 arrondi à **4.5 / 5** sur un total de **14 avis**.

#### Structure `AggregateRating` :
```json
{
  "@type": "AggregateRating",
  "ratingValue": 4.5,
  "reviewCount": 14,
  "bestRating": 5,
  "worstRating": 1
}
```

#### Structure des Avis Individuels (`Review`) :
Mapping depuis `testimonials` (`data/reviews.ts`) :
```json
{
  "@type": "Review",
  "@id": "https://couscous-babel.fr/#review-ta-michel-d-2025",
  "author": {
    "@type": "Person",
    "name": "Michel D"
  },
  "datePublished": "2025-12-20",
  "reviewRating": {
    "@type": "Rating",
    "ratingValue": 5,
    "bestRating": 5,
    "worstRating": 1
  },
  "reviewBody": "Nous nous sommes régalés avec cet excellent couscous royal très copieux...",
  "publisher": {
    "@type": "Organization",
    "name": "Tripadvisor"
  },
  "itemReviewed": {
    "@id": "https://couscous-babel.fr/#restaurant"
  }
}
```

---

## 4. Exemple Concret de Payload JSON-LD Complet

Voici la charge utile type injectée pour la locale `fr` sur la page d'accueil :

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Restaurant",
      "@id": "https://couscous-babel.fr/#restaurant",
      "name": "Couscous Babel",
      "alternateName": [
        "Babel Couscous",
        "Couscous Babel Montauban"
      ],
      "description": "Restaurant oriental premium à Montauban. Couscous artisanal à emporter, tajines mijotés, pastillas et pâtisseries orientales.",
      "url": "https://couscous-babel.fr/sitewebcouscousbabel/fr",
      "telephone": "+33 6 21 30 65 10",
      "email": "babel82000@hotmail.com",
      "priceRange": "€",
      "servesCuisine": [
        "Marocaine",
        "Orientale",
        "Maghrébine",
        "Halal"
      ],
      "acceptsReservations": "True",
      "paymentAccepted": "Cash, Credit Card",
      "currenciesAccepted": "EUR",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "671 Avenue Jean Moulin",
        "addressLocality": "Montauban",
        "postalCode": "82000",
        "addressRegion": "Occitanie",
        "addressCountry": "FR"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 44.028637,
        "longitude": 1.368609
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          "opens": "09:00",
          "closes": "20:00"
        },
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": "Sunday",
          "opens": "09:00",
          "closes": "12:30"
        }
      ],
      "image": [
        "https://couscous-babel.fr/sitewebcouscousbabel/images/gallery/couscous-royal.jpg",
        "https://couscous-babel.fr/sitewebcouscousbabel/images/gallery/couscous-poulet.jpg",
        "https://couscous-babel.fr/sitewebcouscousbabel/logo-couscous-babel.svg"
      ],
      "sameAs": [
        "https://www.tripadvisor.fr/Restaurant_Review-g187172-d5503510-Reviews-Coucous_Babel_a_emporter-Montauban_Tarn_et_Garonne_Occitanie.html",
        "https://share.google/aiSIF41bWadxSBpUT",
        "https://instagram.com/couscousbabel",
        "https://facebook.com/couscousbabel"
      ],
      "hasMenu": "https://couscous-babel.fr/sitewebcouscousbabel/fr/menu#menu",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": 4.5,
        "reviewCount": 14,
        "bestRating": 5,
        "worstRating": 1
      }
    }
  ]
}
```

---

## 5. Guide d'Implémentation Next.js 15 App Router (Pour `web-dev`)

### 5.1 Fichiers et Modules à Créer / Mettre à Jour

1. **Contrats Typés :** `lib/contracts/schema-org.ts` *(Créé et exporté via `lib/contracts/index.ts`)*.
2. **Service Générateur :** Créer `lib/seo/schema-generators.ts` pour transformer les sources de données `data/business.ts`, `data/menu.ts`, `data/reviews.ts` en objets Schema.org typés.
3. **Composant Rendu RSC :** Créer `components/seo/JsonLd.tsx` :
   ```tsx
   import type { SchemaGraph } from "@/lib/contracts/schema-org";

   interface JsonLdProps {
     data: SchemaGraph;
   }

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
   ```
4. **Intégration dans les Pages / Layouts :**
   - **`app/[locale]/layout.tsx` :** Injecter le schéma racine `Restaurant` (présent sur l'ensemble du site).
   - **`app/[locale]/menu/page.tsx` :** Injecter l'entité `Menu` enrichie (`hasMenuSection` et `hasMenuItem`).
   - **`app/[locale]/reviews/page.tsx` :** Injecter le graphe complet incluant les `Review` individuelles détaillées.

### 5.2 Utilitaire de Parsing des Prix
Pour convertir les prix textuels (`"9,50 €"`, `"12 €"`) en nombre décimal conforme Schema.org :
```typescript
export function parseNumericPrice(priceStr: string): number {
  const cleaned = priceStr
    .replace(/[^\d.,]/g, "")
    .replace(",", ".");
  const val = parseFloat(cleaned);
  return isNaN(val) ? 0 : val;
}
```

---

## 6. Analyse des Compromis Techniques & Décisions d'Architecture

| Décision | Option Retenue | Alternative Rejetée | Justification & Rationnel |
|---|---|---|---|
| **Structure JSON-LD** | `@graph` unifié lié par `@id` | Objets JSON-LD séparés par balises `<script>` | Évite la duplication, assure la cohérence relationnelle pour les bots de recherche, et réduit la taille HTML. |
| **Génération des Données** | Server Component asynchrone (RSC) | Hook React Client (`useEffect`) ou `next/head` | Rendu instantané dès le premier octet HTML (zéro attente JS client). Compatible Next.js 15 App Router streaming. |
| **Gestion Multilingue** | Déclinaison dynamique par `locale` (`fr`, `en`, `ar`) | Schéma unique figé en français | Permet à Google d'indexer les plats et avis dans la langue de recherche de l'utilisateur étranger ou touriste à Montauban. |
| **Sanitisation JSON** | Remplacement `.replace(/</g, '\\u003c')` | `JSON.stringify` brut sans échappement | Empêche toute attaque XSS si un avis utilisateur contient accidentellement une fermeture de balise `</script>`. |

---

## 7. Critères d'Acceptation & Définition de Terminé (Definition of Done)

### Pour `web-dev` (Implémentation) :
- [ ] Le module `lib/seo/schema-generators.ts` est implémenté et utilise strictement les interfaces de `lib/contracts/schema-org.ts`.
- [ ] Le composant `JsonLd` est déployé dans `app/[locale]/layout.tsx`, `menu/page.tsx`, et `reviews/page.tsx`.
- [ ] Aucune erreur TypeScript (`npx tsc --noEmit` propre sans aucun warning `any`).
- [ ] Rendu HTML vérifié : la balise `<script type="application/ld+json">` est présente dans le code source HTML initial (curl/SSR).

### Pour `web-tester` (QA & Validation) :
- [ ] Validation complète sans erreur ni avertissement critique sur l'outil officiel [Google Rich Results Test (Test des résultats enrichis)](https://search.google.com/test/rich-results).
- [ ] Validation sur [Schema.org Validator](https://validator.schema.org/).
- [ ] Audit Lighthouse : Score SEO = 100/100, présence validée des données structurées.
- [ ] Test des 3 langues (`/fr`, `/en`, `/ar`) : vérification que les textes et URLs canoniques correspondent à la langue sélectionnée.

### Pour `web-reviewer` (Revue de Code) :
- [ ] Conformité stricte avec les contrats définis dans `lib/contracts/schema-org.ts`.
- [ ] Absence de code client inutile (`"use client"` interdit sur les générateurs SEO).
- [ ] Préservation du temps de chargement et du budget bundle (zéro impact LCP/CLS).
