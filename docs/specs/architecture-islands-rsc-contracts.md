# Spécification d'Architecture en Îlots (Server-Driven Islands), Contrats d'Interface et Typologie des Données

**Projet** : Couscous Babel — Refonte moderne Next.js 15 & React 19  
**Auteur** : Architecte Web (@web-architect)  
**Date** : 30 Octobre 2026  
**Statut** : Validé / Prêt pour Implémentation  
**Référence Motion** : `t_7d2a37c8` (Action item 1/6)  
**Tâches avales impactées** : `t_ba4f2165` (MenuInteractiveView), `t_15c13ce9` (ReservationModal), `t_a9c4b6a2` (Revue ARIA / RSC), `t_0c05489c` (Tests automatisés)

---

## 1. Vision et Objectifs Architecturaux

Le restaurant gastronomique oriental **Couscous Babel** requiert une refonte frontend moderne alliant excellence visuelle, performances Core Web Vitals irréprochables et accessibilité exemplaire.

L'équipe a validé une architecture en **îlots d'interactivité stricts (Server-Driven Islands)** sous **Next.js 15.5+** et **React 19** :
1. **Zéro-JS par défaut pour les routes et le SEO** : Les pages (`app/[locale]/.../page.tsx`), les coquilles de mise en page et les métadonnées demeurent des **React Server Components (RSC)** purs, éliminant tout JS client superflu pour le rendu initial et l'indexation par les moteurs de recherche.
2. **Confinement rigoureux de l'interactivité client** : Le JavaScript navigateur est circonscrit à deux îlots feuilles bien définis :
   - `MenuInteractiveView` : exploration facettée, recherche instantanée, panier d'envies et synchronisation URL non bloquante.
   - `ReservationModal` : parcours immersif de réservation en 3 étapes avec validation de formulaire et célébration festive.
3. **Optimisation drastique du First Load JS** : Les dépendances lourdes d'effets visuels (`canvas-confetti`) sont isolées par **import dynamique asynchrone** déclenché uniquement au succès de la réservation, évitant tout alourdissement du bundle initial.
4. **Budget de performance** : Le First Load JS par route doit rester rigoureusement inférieur à **165 kB** (actuellement 164 kB sur `/menu` avec Next.js 15 et React 19).

---

## 2. Cartographie des Frontières RSC / Client (Server-Driven Islands)

### 2.1 Taxonomie des Composants

| Composant | Nature | Emplacement | Rôle et Responsabilités |
| :--- | :--- | :--- | :--- |
| `MenuPage` | **RSC** | `app/[locale]/menu/page.tsx` | Résolution des métadonnées SEO, extraction de la locale, injection des données serveur statiques `menuCategories`. Ne contient aucun état. |
| `MenuInteractiveView` | **Client Island** (`"use client"`) | `components/menu/MenuInteractiveView.tsx` | Moteur d'exploration interactif : filtres facettés, recherche multi-critères, panier d'envies (`tray`), synchronisation URL via `useTransition`. |
| `ReservationModal` | **Client Island** (`"use client"`) | `components/reservation/ReservationModal.tsx` | Dialogue modal accessible : machine à 3 états, validation en temps réel, focus trap, import dynamique de `canvas-confetti`. |
| `Header` / `MobileStickyActions` | **Client Island** (`"use client"`) | `components/layout/` | Navigation interactive, menu mobile et déclencheurs d'ouverture de la réservation. |
| `SectionTitle`, `FadeIn` (coquille), etc. | **Hybride/RSC** | `components/ui/` | Éléments de structure et d'ornementation. |

### 2.2 Règles de Sérialisation et Étanchéité des Props

Conformément au paradigme React Server Components :
1. **Sérialisabilité stricte** : Aucune fonction, closure, instance de classe ou symbole ne doit franchir la frontière entre un RSC et un Client Component.
2. **Types de données autorisés en entrée de `MenuInteractiveView`** :
   - `categories`: `MenuCategory[]` (objets JSON purs définis dans `data/menu.ts`).
   - `locale`: `Locale` (chaîne primitive : `"fr" | "en" | "ar"`).
   - `preOrderLabel`: `string`.
   - Paramètres initiaux facultatifs dérivés de l'URL : `initialCategory?: string`, `initialFilter?: QuickFilterType`, `initialQuery?: string`.
3. **Événements et Callbacks** :
   - Les callbacks d'événements (`onClose`, `onSuccess`, etc.) sont strictement réservés aux interactions **entre composants clients** (par exemple lorsque `MenuInteractiveView` instancie `ReservationModal`).
   - Les modifications nécessitant une persistance serveur future s'effectueront via Server Actions ou routes d'API dédiées (`/api/track`, `/api/reservations`).

---

## 3. Typologie des Données et Modèles du Domaine

Les contrats de types TypeScript canoniques sont formalisés dans :
- `lib/contracts/menu.ts`
- `lib/contracts/reservation.ts`

### 3.1 Typologie du Menu (`lib/contracts/menu.ts`)

```typescript
export type MenuCategoryId =
  | "all"
  | "couscous"
  | "tajines"
  | "pastillas"
  | "briques"
  | "pastries";

export type QuickFilterType = "all" | "popular" | "veggie" | "preorder";

export type DietaryTag =
  | "vegetarian"
  | "vegan"
  | "halal"
  | "gluten-free"
  | "chef-special";

export interface MenuQueryParams {
  cat?: string;
  filter?: QuickFilterType;
  q?: string;
  dish?: string;
}

export interface MenuFilterState {
  category: string;
  filter: QuickFilterType;
  query: string;
}

export interface TrayItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  categoryId: string;
}

export interface EnrichedMenuItem extends MenuItem {
  categoryId: string;
  categoryName: string;
  numericPrice: number;
}
```

### 3.2 Typologie de Réservation (`lib/contracts/reservation.ts`)

```typescript
export type ReservationZone = "dining" | "terrace" | "private";
export type ReservationStep = 1 | 2 | 3;

export const ALLOWED_TIME_SLOTS = [
  "12:00", "12:30", "13:00", "13:30",
  "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
] as const;

export type TimeSlot = (typeof ALLOWED_TIME_SLOTS)[number];

export interface ReservationFormData {
  guests: number;
  date: string;
  time: string;
  zone: ReservationZone;
  name: string;
  phone: string;
  email: string;
  notes: string;
  preselectedDish?: string;
}

export interface ReservationValidationErrors {
  guests?: string;
  date?: string;
  time?: string;
  zone?: string;
  name?: string;
  phone?: string;
  email?: string;
  general?: string;
}
```

---

## 4. Contrats d'Interface des Îlots Clients

### 4.1 Contrat de `MenuInteractiveView`

```typescript
export interface MenuInteractiveViewProps {
  categories: MenuCategory[];
  locale: Locale;
  preOrderLabel: string;
  initialCategory?: string;
  initialFilter?: QuickFilterType;
  initialQuery?: string;
  preselectedDishId?: string;
}
```

#### Comportement attendu :
- **Filtrage facetté combinatoire** : Un plat doit satisfaire à la fois :
  1. La catégorie sélectionnée (`selectedCategory === "all"` ou correspondance exacte).
  2. Le filtre rapide (`popular`, `veggie`, `preorder`, ou `all`).
  3. La requête de recherche textuelle (insensible à la casse et aux accents, recherchant dans le nom, la description et la catégorie dans la locale active).
- **Panier d'envies (Wishlist Tray)** :
  - Permet d'ajouter/retirer des plats avec estimation du montant total (`approxTotal`).
  - Bouton d'action directe : « Réserver une table pour déguster ces plats » qui transmet la sélection au formulaire de réservation.
- **Accès direct plat -> modal** : Le bouton « Réserver ce plat » sur chaque carte préremplit le champ `preselectedDish` et déclenche l'ouverture de `ReservationModal`.

### 4.2 Contrat de `ReservationModal`

```typescript
export interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  preselectedDish?: string;
  initialDate?: string;
  initialGuests?: number;
  onSuccess?: (reservation: ReservationFormData) => void;
}
```

#### Machine à états du parcours de réservation :
1. **Étape 1 : Choix de la table**
   - Convives : sélecteur numérique (1 à 20 personnes).
   - Date : datepicker (minimum = aujourd'hui).
   - Créneau horaire : boutons pillules parmi `ALLOWED_TIME_SLOTS`.
   - Espace : "Grande Salle Orientale", "Terrasse Chauffée", "Salon Intimiste".
2. **Étape 2 : Coordonnées & Demandes particulières**
   - Nom complet (obligatoire, min 2 caractères).
   - Téléphone (obligatoire, validation format FR ou international standard).
   - Email (facultatif, format RFC).
   - Demandes spéciales (allergies, placement, anniversaire).
   - Plat pré-sélectionné (affiché sous forme de badge si transmis depuis le menu).
3. **Étape 3 : Célébration & Confirmation**
   - Affichage du récapitulatif clair (date, heure, convives, zone, nom).
   - Déclenchement de la célébration festive via import dynamique de `canvas-confetti`.
   - Action d'ajout au calendrier (génération d'un lien .ics / Google Calendar).

---

## 5. Spécification de Synchronisation URL Non Bloquante

Pour garantir la partageabilité des liens de menu (ex: `https://couscousbabel.fr/fr/menu?cat=couscous&filter=popular`) sans pénaliser la réactivité de l'interface :

### 5.1 Protocole de Synchronisation
- **Lecture initiale** :
  - Les valeurs par défaut sont lues depuis l'URL au montage ou injectées par le RSC parent si fourni.
- **Écriture lors des interactions (catégorie, filtre rapide, recherche)** :
  - **Recherche textuelle** : Utiliser un **debounce de 300 ms** pour éviter de saturer l'historique de navigation.
  - **Mise à jour d'état** : L'état local React (`useState`) est mis à jour immédiatement pour un retour UI instantané (< 16 ms, 60 fps).
  - **Mise à jour d'URL sans rechargement de page** :
    ```typescript
    // Utilisation de useTransition combiné à window.history.replaceState
    // ou router.replace(newUrl, { scroll: false })
    const updateUrlParams = (cat: string, filter: string, query: string) => {
      const params = new URLSearchParams();
      if (cat && cat !== "all") params.set("cat", cat);
      if (filter && filter !== "all") params.set("filter", filter);
      if (query.trim()) params.set("q", query.trim());
      
      const newRelativePathQuery = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState(null, "", newRelativePathQuery);
    };
    ```
- **Conformité Next.js 15 App Router** :
  - Tout composant client faisant appel à `useSearchParams()` doit être enveloppé dans une frontière `<Suspense fallback={<MenuSkeleton />}>` dans la page RSC `app/[locale]/menu/page.tsx` afin d'éviter tout désoptimisation du rendu statique (SSR bailout).

---

## 6. Spécification d'Isolation et Chargement Différé de `canvas-confetti`

La bibliothèque `canvas-confetti` pèse environ 12 kB minifiée et manipule le DOM Canvas. Elle ne doit en aucun cas être incluse dans le bundle initial de premier affichage.

### 6.1 Règle d'Import Dynamique Strict
- **Interdiction absolue** : `import confetti from "canvas-confetti"` en tête de fichier.
- **Obligation** : Import asynchrone confiné à l'action de succès dans `ReservationModal.tsx` :
  ```typescript
  const triggerCelebration = async () => {
    try {
      const confettiModule = await import("canvas-confetti");
      const confetti = confettiModule.default || confettiModule;
      
      // Salve 1 : Explosion centrale
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#D4AF37", "#E5C158", "#990000", "#FFFFFF"]
      });

      // Salve 2 : Étoiles latérales dorées
      setTimeout(() => {
        confetti({
          particleCount: 40,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#D4AF37", "#E5C158"]
        });
        confetti({
          particleCount: 40,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#D4AF37", "#E5C158"]
        });
      }, 250);
    } catch (err) {
      console.warn("Confetti dynamic load failed gracefully", err);
    }
  };
  ```

---

## 7. Spécifications d'Accessibilité (ARIA) et Ergonomie Internationale

### 7.1 Accessibilité de `ReservationModal`
1. **Rôle et Modalité** :
   - Conteneur avec `role="dialog"` et `aria-modal="true"`.
   - `aria-labelledby="reservation-modal-title"`.
   - `aria-describedby="reservation-modal-desc"`.
2. **Focus Trap (Piégeage du Focus)** :
   - Au montage, le focus est placé sur le premier élément interactif (ou sur le bouton de fermeture).
   - La navigation au clavier avec `Tab` et `Shift+Tab` boucle strictement à l'intérieur de la modale.
   - À la fermeture (`onClose`), le focus est restitué à l'élément déclencheur d'origine.
3. **Clavier et Événements** :
   - La touche `Escape` déclenche immédiatement la fermeture.
   - Clic sur l'arrière-plan semi-transparent (backdrop) déclenche la fermeture.
   - Les messages d'erreurs de formulaire sont reliés aux champs via `aria-invalid` et `aria-describedby`.

### 7.2 Accessibilité de `MenuInteractiveView`
1. **Recherche et Filtres** :
   - Barre de recherche avec étiquette explicite (`aria-label`) et type `search`.
   - Les filtres de catégories utilisent une sémantique accessible avec statut sélectionné clair (`aria-pressed` ou tablist accessible).
   - Annonce dynamique du nombre de spécialités trouvées via un conteneur `aria-live="polite"` pour les lecteurs d'écran.
2. **Internationalisation et RTL** :
   - En locale arabe (`locale === "ar"`), l'agencement s'adapte à la direction `dir="rtl"`.
   - Les icônes directionnelles (flèches, chevrons) sont inversées pour respecter la lecture de droite à gauche.

---

## 8. Critères d'Acceptation et Définition de Terminé (DoD) pour l'Équipe

### AC-1 : Implémentation `MenuInteractiveView` (`t_ba4f2165` — @web-dev)
- [ ] Les filtres facettés (`all`, `couscous`, `tajines`, `pastillas`, `briques`, `pastries`) et filtres rapides (`all`, `popular`, `veggie`, `preorder`) fonctionnent sans latence perçue.
- [ ] La saisie textuelle recherche simultanément sur le nom, la description et la catégorie dans la locale active.
- [ ] L'URL est synchronisée via `cat`, `filter`, `q` sans rechargement plein écran ni sursaut de défilement (scroll jump).
- [ ] Le panier d'envies (wishlist) permet d'ajouter/retirer des plats et d'ouvrir la réservation avec le plat sélectionné.
- [ ] Zéro erreur ou avertissement d'hydratation SSR React 19 dans la console.

### AC-2 : Implémentation `ReservationModal` (`t_15c13ce9` — @web-dev)
- [ ] Le tunnel de réservation en 3 étapes s'enchaîne de manière fluide avec animations Framer Motion.
- [ ] Les champs obligatoires (nom, téléphone, date, heure) sont validés avec messages d'erreurs clairs.
- [ ] `canvas-confetti` est importé de manière strictement asynchrone à l'étape 3.
- [ ] La fermeture via la touche `Escape` ou clic sur le backdrop fonctionne parfaitement.

### AC-3 : Revue ARIA & Conformance d'Architecture (`t_a9c4b6a2` — @web-reviewer)
- [ ] Conformité WAI-ARIA Dialog vérifiée : `role="dialog"`, `aria-modal="true"`, focus trap actif, `Escape` key gérée.
- [ ] Audit d'isolation RSC : aucun composant parent racine inutilement marqué `"use client"`.
- [ ] Contrôle des props : 100 % sérialisables à la frontière serveur/client.
- [ ] Respect de la direction RTL en locale `ar`.

### AC-4 : Couverture de Tests Automatisés (`t_0c05489c` — @web-tester)
- [ ] Tests unitaires sur les fonctions de filtrage facetté, normalisation de prix et recherche multi-langue.
- [ ] Tests de composants sur la machine à états de `ReservationModal` (étapes 1, 2, 3 et validation des erreurs).
- [ ] Tests de simulation de l'import dynamique de confetti sans régression d'exécution.
- [ ] Tests de synchronisation d'URL et persistance des paramètres de requête.
- [ ] Taux de succès 100 % sur la suite de tests automatisés.

### AC-5 : Validation Pipeline CI & Performance (`t_876ba2b0`)
- [ ] `npm run build` et `npm run lint` passent avec un code retour 0.
- [ ] First Load JS de la route `/menu` reste inférieur ou égal à 165 kB.
- [ ] Aucun warning Next.js de dé-optimisation de `useSearchParams`.
