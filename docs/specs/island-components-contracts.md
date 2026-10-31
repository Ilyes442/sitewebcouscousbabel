# Spécifications Techniques d'Interface & Contrats de Props : MenuInteractiveView & ReservationModal

**Projet :** Couscous Babel (Refonte UX & Stack Moderne)  
**Auteur :** web-architect  
**Statut :** Validé / Prêt pour Implémentation  
**Destinataires :** web-dev (implémentation), web-tester (tests automatisés), web-reviewer (revue de code)  
**Motion de référence :** t_7d2a37c8 (Architecture en îlots d'interactivité stricts sous Next.js 15 & React 19)

---

## 1. Principes Directeurs & Architecture des Îlots (Server-Driven Islands)

### 1.1 Contexte et Objectifs de Performance
Pour concilier un score SEO maximal, un LCP (Largest Contentful Paint) quasi-instantané et une interactivité dynamique haut de gamme, le site repose sur le paradigme des **Server-Driven Islands** :
1. **RSC First :** La page `/app/[locale]/menu/page.tsx` est un Server Component asynchrone qui charge les données du menu (`menuCategories`), les dictionnaires i18n et injecte les métadonnées SEO.
2. **Strict Client Boundaries :** L'interactivité est confinée aux composants feuilles (`"use client"`). Le composant `MenuInteractiveView` et le module `ReservationModal` constituent les deux seuls îlots interactifs de la page.
3. **Suspense Boundary obligatoire :** En Next.js 15, tout composant client exploitant `useSearchParams()` doit impérativement être encapsulé dans une frontière `<Suspense fallback={<MenuSkeleton />}>` afin de préserver le streaming et d'éviter la désoptimisation du rendu statique.
4. **Budget Bundle & Lazy Loading :** Aucun composant d'effet festif lourd (`canvas-confetti`) ne doit être inclus dans le bundle JavaScript initial. Son chargement est différé à la demande (`dynamic import`) lors de la validation du formulaire.

---

## 2. Spécification Détaillée : `MenuInteractiveView`

### 2.1 Emplacement et Rôle
- **Fichier :** `components/menu/MenuInteractiveView.tsx`
- **Directive :** `"use client"`
- **Rôle :** Vue interactive du menu offrant :
  - Recherche textuelle full-text (nom, description, catégorie) avec debounce.
  - Filtres par catégorie et facettes diététiques/commerciales (*Incontournables*, *Végétarien*, *Sur commande*).
  - Synchronisation bidirectionnelle avec les `searchParams` de l'URL pour garantir des URLs partageables et la persistance dans l'historique du navigateur (boutons Précédent/Suivant).
  - Plateau de présélection ("Wishlist Tray") calculant le total indicatif et permettant le transfert direct vers le modal de réservation.

### 2.2 Contrats d'Interface TypeScript

```typescript
import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";

export type MenuFilterType = "all" | "popular" | "veggie" | "preorder";

export type MenuCategoryId =
  | "all"
  | "couscous"
  | "tajines"
  | "pastillas"
  | "briques"
  | "pastries";

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
}

export interface MenuInteractiveViewProps {
  /** Liste complète des catégories et articles du menu injectée par le Server Component */
  categories: MenuCategory[];
  /** Code langue actif pour les libellés et l'orientation (RTL/LTR) */
  locale: Locale;
  /** Libellé traduit du badge de commande anticipée */
  preOrderLabel: string;
  /** Paramètres initiaux optionnels provenant de l'URL ou du serveur */
  initialCategory?: MenuCategoryId;
  /** Filtre facetté initial */
  initialFilter?: MenuFilterType;
  /** Terme de recherche initial */
  initialQuery?: string;
}
```

### 2.3 Contrat de Synchronisation URL (`searchParams`)

#### Paramètres supportés :
- `q` : Chaîne de recherche (ex: `?q=royal`). Valeur par défaut : omis si vide.
- `category` : Identifiant de catégorie (ex: `?category=couscous`). Valeur par défaut : omis si `"all"`.
- `filter` : Facette sélectionnée (ex: `?filter=popular`). Valeur par défaut : omis si `"all"`.

#### Règles de Synchronisation :
1. **Initialisation :** Lors du montage du composant, l'état local est hydraté en priorité à partir de `useSearchParams()` (ou fallback sur les props `initial*`).
2. **Mise à jour de l'URL :**
   - La mise à jour doit utiliser `router.replace(newUrl, { scroll: false })` pour ne pas réinitialiser la position de défilement de l'utilisateur.
   - Les valeurs par défaut (`q=""`, `category="all"`, `filter="all"`) ne doivent pas polluer l'URL et doivent être supprimées des paramètres.
3. **Debounce sur la recherche textuelle :**
   - L'input textuel met à jour l'état visuel immédiatement (0 ms de latence sur l'input).
   - La synchronisation avec l'URL et le recalcul de filtrage lourd est temporisé par un debounce de **250 ms**.
4. **Gestion de l'Historique (PopState) :**
   - Un changement d'URL provoqué par les boutons Précédent / Suivant du navigateur doit automatiquement resynchroniser l'état local du filtre et de l'input sans rechargement de page.

### 2.4 Règle d'Intégration Next.js 15 dans `app/[locale]/menu/page.tsx`
Pour éviter l'erreur Next.js 15 *« useSearchParams() should be wrapped in a suspense boundary »*, le composant Server `MenuPage` doit fournir le conteneur suivant :

```tsx
import { Suspense } from "react";
import { MenuInteractiveView } from "@/components/menu/MenuInteractiveView";
import { MenuSkeleton } from "@/components/menu/MenuSkeleton";

// Dans MenuPage :
<Suspense fallback={<MenuSkeleton />}>
  <MenuInteractiveView
    categories={menuCategories}
    locale={locale}
    preOrderLabel={dictionary.badges.preOrder}
  />
</Suspense>
```

### 2.5 Accessibilité (ARIA) & Ergonomie
- **Champ de recherche :**
  - `<input type="search" role="searchbox" aria-label={t.searchPlaceholder} />`
  - Bouton de réinitialisation avec `aria-label="Effacer la recherche"`.
- **Filtres & Boutons :**
  - Boutons de filtre avec attribut d'état : `aria-pressed={isActive}`.
  - Compteur de résultats dynamique : `<div aria-live="polite" aria-atomic="true">` pour annoncer le nombre de plats trouvés aux lecteurs d'écran sans interrompre la saisie.
- **Support RTL :**
  - Appliquer `dir="rtl"` sur le conteneur principal quand `locale === "ar"`.
  - Inverser le positionnement absolu des icônes de loupe et de validation (gauche/droite).

---

## 3. Spécification Détaillée : `ReservationModal`

### 3.1 Emplacement et Rôle
- **Fichier :** `components/reservation/ReservationModal.tsx`
- **Directive :** `"use client"`
- **Rôle :** Modal de réservation instantanée haut de gamme avec :
  - Formulaire en 3 étapes / sections (Table, Coordonnées, Confirmation).
  - Validation stricte des données (Nom, Téléphone conforme, Date >= aujourd'hui, Créneau horaire).
  - Gestion accessible des fenêtres modales (ARIA Dialog, focus trap, fermeture Escape/backdrop).
  - Effet visuel festif sous forme de confettis dorés et verts, chargé **exclusivement en import dynamique** et désactivé si `prefers-reduced-motion` est actif.
  - Génération de lien universel "Ajouter à Google Calendar".

### 3.2 Contrats d'Interface TypeScript

```typescript
import type { Locale } from "@/lib/i18n/config";

export interface ReservationData {
  /** Nombre de convives (1 à 20) */
  guests: number;
  /** Date au format ISO standard YYYY-MM-DD */
  date: string;
  /** Créneau horaire (ex: "19:30") */
  time: string;
  /** Espace préféré au sein du restaurant */
  zone: "dining" | "terrace" | "private";
  /** Nom complet du client */
  name: string;
  /** Numéro de téléphone validé */
  phone: string;
  /** Email (facultatif) */
  email?: string;
  /** Précisions culinaires ou plat souhaité issu du menu */
  notes?: string;
}

export interface ReservationModalProps {
  /** État d'ouverture du modal */
  isOpen: boolean;
  /** Callback de fermeture */
  onClose: () => void;
  /** Code langue actif */
  locale: Locale;
  /** Nom du plat ou liste de plats pré-sélectionnés depuis le menu */
  preselectedDish?: string;
  /** Callback optionnel déclenché après succès de la réservation avec les données validées */
  onSuccess?: (data: ReservationData) => void;
}
```

### 3.3 Règles de Validation et Règles Métier

| Champ | Type / Format | Règle de Validation | Message d'erreur / Fallback |
|---|---|---|---|
| `guests` | number (entier) | Entre 1 et 20 inclus. Valeur par défaut : 2. | Bloqué au niveau du select. |
| `date` | string (YYYY-MM-DD) | Obligatoire, `date >= today`. Empêcher la sélection d'une date passée. | Message d'erreur si date antérieure. |
| `time` | string (HH:mm) | Doit appartenir aux créneaux autorisés (`12:00-13:30`, `19:00-21:30`). | Valeur par défaut : "19:30". |
| `zone` | enum | `"dining"` \| `"terrace"` \| `"private"`. | Valeur par défaut : "dining". |
| `name` | string | Obligatoire, non vide, minimum 2 caractères après `trim()`. | `t.validationMsg` affiché dans `role="alert"`. |
| `phone` | string | Obligatoire, regex format téléphone international/français : `^(?:(?:\+|00)\d{1,3}[\s.-]*)?\d{9,14}$`. | Notification de format invalide. |
| `email` | string (optionnel) | Si renseigné, regex email standard : `^[^\s@]+@[^\s@]+\.[^\s@]+$`. | Invalide si syntaxe incorrecte. |
| `notes` | string (optionnel) | Maximum 500 caractères. Pré-rempli avec `preselectedDish` si fourni. | Tronqué si dépassement. |

### 3.4 Contrat d'Import Dynamique & Accessibilité des Animations

#### Chargement différé de `canvas-confetti` :
Le composant ne doit **en aucun cas** importer `canvas-confetti` au niveau global :
```typescript
// INTERDIT :
// import confetti from "canvas-confetti";

// OBLIGATOIRE (dans la fonction triggerConfetti) :
const triggerConfetti = async () => {
  // 1. Vérification du respect des préférences d'accessibilité utilisateur
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    return; // Pas d'animation de particules pour les utilisateurs sensibles
  }

  // 2. Import dynamique à la demande
  try {
    const confettiModule = await import("canvas-confetti");
    const confetti = confettiModule.default;
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#D4AF37", "#F59E0B", "#10B981", "#E5E7EB", "#B45309"]
    });
  } catch (error) {
    console.warn("Échec du déclenchement des confettis:", error);
  }
};
```

### 3.5 Gestion du Focus et Accessibilité Modale (ARIA & WAI-ARIA Dialog)
1. **Rôles et Propriétés ARIA :**
   - Conteneur de dialogue : `role="dialog"`, `aria-modal="true"`, `aria-labelledby="reservation-modal-title"`.
   - Titre identifié : `<h2 id="reservation-modal-title">{t.title}</h2>`.
   - Messages d'erreur : `<div role="alert" aria-live="assertive">`.
2. **Focus Trap :**
   - À l'ouverture du modal, le focus doit être automatiquement positionné sur le premier élément interactif (champ convives ou bouton fermer).
   - La navigation clavier (touche `Tab` et `Shift + Tab`) doit cycler strictement à l'intérieur de la modale sans s'échapper vers l'arrière-plan.
3. **Fermeture Assistée :**
   - Écouteur global sur la touche `Escape` pour fermer la modale.
   - Clic sur l'arrière-plan semi-transparent (backdrop) ferme la modale.
   - À la fermeture, le focus doit être restitué à l'élément déclencheur (bouton "Réserver").
4. **Support RTL :**
   - `dir={locale === "ar" ? "rtl" : "ltr"}` sur le conteneur du dialogue.

---

## 4. Schéma de Flux de Données et Interactions

```
+------------------------------------------------------------------------+
| Server Component: app/[locale]/menu/page.tsx (RSC)                      |
| - Charge menuCategories, dict, locale                                  |
| - Rend les sections statiques SEO & Hero                               |
| - Encapsule l'îlot dans <Suspense fallback={<MenuSkeleton />}>         |
+------------------------------------------------------------------------+
                                   |
                                   v  (Props initiales)
+------------------------------------------------------------------------+
| Client Island: MenuInteractiveView (Leaf)                               |
| - Lit & synchronise les searchParams (?q=, ?category=, ?filter=)       |
| - Débounce de 250ms sur l'input de recherche                           |
| - Filtrage instantané mémoïsé (useMemo)                                |
| - Gestion du Plateau d'envies (Wishlist Tray)                          |
+------------------------------------------------------------------------+
                 |                                      |
   (Clic "Réserver ce plat")               (Clic "Réserver la sélection")
                 |                                      |
                 +-------------------+------------------+
                                     |
                                     v  (preselectedDish)
+------------------------------------------------------------------------+
| Client Island: ReservationModal (Leaf)                                 |
| - Focus trap & Dialog ARIA                                             |
| - Validation formulaire (Nom, Téléphone, Date, Heure)                  |
| - Dynamic import("canvas-confetti") au submit réussi                  |
| - Respect de prefers-reduced-motion                                    |
| - Export Google Calendar & Confirmation                                |
+------------------------------------------------------------------------+
```

---

## 5. Critères d'Acceptation & Definition of Done (DoD)

### 5.1 Pour `MenuInteractiveView` (Tâche développeur `t_3e857cb5`)
- [ ] Le filtrage fonctionne de manière fluide sur les 3 critères combinés (recherche texte, catégorie, facette rapide).
- [ ] L'URL reflète les filtres appliqués (`?q=...&category=...&filter=...`) sans rechargement de page (`scroll: false`).
- [ ] L'historique du navigateur (Précédent / Suivant) met à jour les filtres sans désynchronisation.
- [ ] L'input textuel applique un debounce de 250 ms avant d'écrire dans l'URL.
- [ ] Le composant est enveloppé dans `<Suspense>` dans `page.tsx` pour Next.js 15.
- [ ] L'état "Aucun résultat" propose un bouton de réinitialisation complet.
- [ ] Le Wishlist Tray s'anime correctement et transmet la liste des plats à `ReservationModal`.
- [ ] L'accessibilité ARIA (`role="searchbox"`, `aria-live="polite"`, `aria-pressed`) est respectée.
- [ ] La disposition RTL est impeccable en arabe.

### 5.2 Pour `ReservationModal` (Tâche développeur `t_bd7dc3a5`)
- [ ] Le modal s'ouvre avec le plat pré-sélectionné dans le champ "Demande spéciale" le cas échéant.
- [ ] La validation empêche la soumission si le nom (< 2 caractères) ou le téléphone (format non conforme) est incorrect.
- [ ] La date sélectionnable est >= date du jour.
- [ ] `canvas-confetti` est importé **exclusivement de façon dynamique** lors de la validation du formulaire.
- [ ] L'animation est désactivée si `window.matchMedia("(prefers-reduced-motion: reduce)").matches` est vrai.
- [ ] Le focus trap enferme la navigation `Tab` et la touche `Escape` ferme le modal.
- [ ] La fermeture restaure le focus sur l'élément ayant ouvert le modal.
- [ ] Le bouton "Ajouter à mon agenda" ouvre une URL Google Calendar correctement encodée.

---

## 6. Recommandations pour l'Équipe de Test et de Revue

1. **Tests Automatisés (`web-tester`) :**
   - Vérifier le comportement de filtrage (combinaison de critères, insensibilité à la casse, accents).
   - Valider la synchronisation des query parameters (présence dans l'URL, gestion de l'historique).
   - Tester les cas limites du formulaire (numéros de téléphone mal formés, tentatives de soumission vide).
   - Vérifier que `canvas-confetti` n'est pas appelé lorsque `prefers-reduced-motion` est simulé.
2. **Revue de Code (`web-reviewer`) :**
   - Contrôler l'absence de `"use client"` inutile en amont de `page.tsx`.
   - Vérifier les attributs ARIA (`role="dialog"`, `aria-modal="true"`, `aria-live="polite"`).
   - Contrôler l'isolation de la frontière client/serveur.
3. **DevOps & Performance (`web-devops`) :**
   - Inspecter le rapport de build Next.js (`npm run build`) : confirmer que `canvas-confetti` est scindé dans un chunk asynchrone distinct et que le First Load JS de `/menu` reste sous la limite fixée.
