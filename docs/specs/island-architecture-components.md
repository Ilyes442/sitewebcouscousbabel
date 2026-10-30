# Spécification Technique & Contrats d'Interface : Architecture en Îlots (Next.js 15 / React 19)
## Composants cibles : `MenuInteractiveView` & `ReservationModal`
**Projet :** Refonte UX et Stack Moderne Couscous Babel  
**Auteur :** web-architect  
**Date :** 30 Octobre 2026  
**Statut :** Validé / Prêt pour Implémentation  

---

## 1. Vue d'Ensemble Architecturale

### 1.1 Principes Fondamentaux de l'Architecture en Îlots (Server-Driven Islands)
Pour garantir des performances optimales de chargement initial (LCP < 1.5s, First Load JS minimal) et un référencement naturel (SEO) sans compromis, la refonte adopte le patron **Server-Driven Islands** sous **Next.js 15 (App Router)** et **React 19** :

1. **Serveur par Défaut (React Server Components - RSC) :**
   - Toutes les pages et coques structurelles (`app/[locale]/menu/page.tsx`, layouts, en-têtes SEO, métadonnées OpenGraph, balises sémantiques `<header>`, `<section>`, `<footer>`) sont des **Server Components purs** générés statiquement ou côté serveur avec zéro JavaScript client injecté dans le bundle initial.
   - Les données du menu (`menuCategories` issues de `data/menu.ts`) et les dictionnaires i18n sont résolus côté serveur et transmis aux îlots sous forme de props sérialisables JSON pures.

2. **Îlots d'Interactivité Délimités (`"use client"`) :**
   - L'interactivité est strictement confinée aux composants feuilles :
     - **Îlot 1 : `MenuInteractiveView`** : Gestion des filtres facettés, de la recherche instantanée, de la synchronisation de l'URL via `useSearchParams` et du panier d'envies (tray).
     - **Îlot 2 : `ReservationModal`** : Fenêtre modale accessible (WAI-ARIA Dialog), validation réactive de formulaire et déclenchement festif (confettis).
   - Les bibliothèques lourdes ou non essentielles au premier affichage (notamment `canvas-confetti`) sont **strictement exclues du bundle initial** et chargées via des imports dynamiques à la demande (`dynamic import`).

### 1.2 Diagramme des Flux et des Frontières Serveur / Client

```
+-----------------------------------------------------------------------------------+
| SERVEUR (RSC - Zero JS Client)                                                    |
|                                                                                   |
|  app/[locale]/menu/page.tsx                                                       |
|   ├── generateMetadata() [SEO, OpenGraph, JSON-LD]                               |
|   ├── getDictionary(locale) [i18n statique]                                       |
|   ├── menuCategories (data/menu.ts) [Données brutes du menu]                      |
|   │                                                                               |
|   └── Section Coque & Hero Statistique                                            |
|        │                                                                          |
|        │  Props sérialisables JSON :                                              |
|        │  - categories: MenuCategory[]                                            |
|        │  - locale: Locale ('fr'|'en'|'ar')                                       |
|        │  - preOrderLabel: string                                                 |
|        v                                                                          |
+--------+--------------------------------------------------------------------------+
         |
         | Frontière Serveur / Client ('use client')
         v
+-----------------------------------------------------------------------------------+
| CLIENT (Interactive Islands - Hydration Localisée)                                |
|                                                                                   |
|  [ÎLOT 1] MenuInteractiveView.tsx                                                 |
|   ├── Synchronisation URL (useSearchParams, useTransition, useRouter)             |
|   ├── Filtrage facetté : Catégories | Incontournables | Halal | Végétarien       |
|   ├── Recherche textuelle avec debounce (250ms)                                   |
|   ├── Plateau d'envies (Tray State)                                               |
|   │                                                                               |
|   └── Ouvre / Déclenche                                                           |
|        │                                                                          |
|        v                                                                          |
|  [ÎLOT 2] ReservationModal.tsx                                                    |
|   ├── WAI-ARIA Modal Dialog (Trap Focus, Escape key, backdrop click)              |
|   ├── Formulaire interactif multi-étapes ou direct avec validation client         |
|   ├── Support Reduced-Motion (WCAG AAA)                                           |
|   └── Soumission réussie :                                                        |
|        │                                                                          |
|        └── Dynamic Import à la demande : import('canvas-confetti')                |
|             └── Animation festive sans impacter le TTI initial                    |
+-----------------------------------------------------------------------------------+
```

---

## 2. Spécification Détaillée : `MenuInteractiveView`

### 2.1 Rôle et Responsabilités
- Fournir une expérience de navigation instantanée dans le catalogue des spécialités de Couscous Babel.
- Synchroniser l'état des filtres et de la recherche dans l'URL de façon bidirectionnelle (permettant le bookmarking, le partage de liens et le respect de l'historique de navigation du navigateur).
- Assurer des transitions fluides et non bloquantes pour le thread principal grâce à React 19 `useTransition`.
- Gérer le plateau d'envies (wishlist de dégustation) et transmettre les plats sélectionnés vers le modal de réservation.

### 2.2 Contrats d'Interface TypeScript

```typescript
import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";

/**
 * Types de filtres facettés pris en charge
 */
export type MenuFilterType = "all" | "popular" | "veggie" | "halal" | "preorder";

/**
 * Contrat de props du composant MenuInteractiveView
 */
export interface MenuInteractiveViewProps {
  /**
   * Liste complète des catégories et de leurs plats (données fournies par le serveur)
   */
  categories: MenuCategory[];

  /**
   * Langue active pour l'affichage et la localisation ('fr' | 'en' | 'ar')
   */
  locale: Locale;

  /**
   * Libellé traduit pour le badge de précommande
   */
  preOrderLabel: string;

  /**
   * Catégorie initiale optionnelle (pour pré-sélection via SSR si nécessaire)
   */
  defaultCategory?: string;

  /**
   * Filtre diététique ou de popularité initial optionnel
   */
  defaultFilter?: MenuFilterType;
}

/**
 * Représentation d'un élément sélectionné dans le plateau d'envies
 */
export interface TrayItem {
  id: string;
  name: string;
  price: number;
}
```

### 2.3 Contrat de Synchronisation URL (`useSearchParams` & `useTransition`)

L'état interactif doit être persisté dans la barre d'adresse sous les paramètres suivants :
- `cat` : ID de la catégorie sélectionnée (`couscous`, `tajines`, `pastillas`, `briques`, `pastries` ou omis/`all`).
- `filter` : Type de filtre appliqué (`popular`, `veggie`, `halal`, `preorder` ou omis si `all`).
- `q` : Chaîne de recherche saisie (omise si vide).

#### Règles de Synchronisation :
1. **Source de Vérité Hybride :**
   - À l'initialisation, le composant lit `useSearchParams()` pour renseigner ses états locaux.
   - Lors de la frappe dans la barre de recherche :
     - La valeur de l'input est mise à jour immédiatement dans un état local `searchQuery` pour garantir 60 FPS sans latence de frappe.
     - La mise à jour de l'URL est différée via un debounce de 250ms et exécutée à l'intérieur d'un callback `startTransition(() => { router.replace(newUrl, { scroll: false }); })`.
   - Lors du clic sur une catégorie ou un tag diététique :
     - L'état local est mis à jour immédiatement.
     - L'URL est mise à jour sans rechargement de page (`scroll: false`), permettant aux utilisateurs de copier/partager l'URL exacte des plats recherchés (ex: `/fr/menu?cat=couscous&filter=veggie`).
2. **Support de l'Historique Navigateur :**
   - L'utilisation de `useSearchParams()` permet la prise en charge immédiate des boutons Précédent / Suivant du navigateur via l'écoute automatique des changements de query params.

### 2.4 Règles Métier du Filtrage Facetté

1. **Filtre Catégorie (`cat`) :**
   - Si `cat === 'all'` ou absent : tous les plats de toutes les catégories sont éligibles.
   - Sinon : seuls les plats appartenant à la catégorie identifiée par `cat` sont affichés.
2. **Filtres Facettés Spéciaux (`filter`) :**
   - `all` : Aucun filtre supplémentaire.
   - `popular` : Conserve les plats ayant `item.popular === true`.
   - `preorder` : Conserve les plats ayant `item.preOrder === true` ou appartenant à une catégorie `cat.preOrder === true`.
   - `veggie` : Conserve les plats végétariens :
     - Soit propriété explicite `item.dietary?.includes('vegetarian')` ou `item.vegetarian === true`.
     - Soit règle de repli : identifiants contenant `legume`, `pastries` ou mention explicite dans la description.
   - `halal` : Tous les couscous, tajines et viandes de Couscous Babel sont certifiés 100% Halal. Le filtre affiche l'ensemble des spécialités à base de viande ou de volaille halal, tout en informant visuellement le convive de la certification de la maison.
3. **Recherche Textuelle (`q`) :**
   - Recherche insensible à la casse et insensible aux accents sur :
     - Le nom du plat dans la langue active (`item.name[locale]`).
     - La description dans la langue active (`item.description[locale]`).
     - Le nom de la catégorie parente.

### 2.5 Accessibilité (A11y) & Internationalisation (i18n)
- **Région de recherche :** L'élément de recherche doit être contenu dans un conteneur avec `role="search"`. L'input doit disposer d'un `aria-label` explicite et d'un bouton de réinitialisation accessible au clavier.
- **Compteur de résultats en direct :** Un conteneur avec `aria-live="polite"` et `aria-atomic="true"` annonce le nombre de spécialités trouvées (ex. *"5 spécialités trouvées"*), permettant aux synthèses vocales d'informer les utilisateurs malvoyants sans perturber leur saisie.
- **Boutons de filtres :** Chaque bouton de filtre doit posséder l'attribut `aria-pressed="true|false"` pour signaler son état actif.
- **Direction RTL (Arabe) :** Support natif de `dir="rtl"` lorsque `locale === 'ar'`, inversion de la position des icônes de loupe et des marges internes.

---

## 3. Spécification Détaillée : `ReservationModal`

### 3.1 Rôle et Responsabilités
- Permettre la réservation immédiate d'une table sans prépaiement chez Couscous Babel.
- Préremplir automatiquement les plats souhaités si l'utilisateur déclenche la réservation depuis le menu ou le plateau d'envies.
- Valider de manière stricte et conviviale les informations de contact (Nom, Téléphone, Date, Heure, Convives).
- Offrir une confirmation claire avec possibilité d'ajout au calendrier (Google Calendar / .ics).
- Fournir un retour festif gratifiant via un import dynamique de `canvas-confetti` respectant les préférences d'accessibilité (`prefers-reduced-motion`).

### 3.2 Contrats d'Interface TypeScript

```typescript
import type { Locale } from "@/lib/i18n/config";

/**
 * Contrat de props du composant ReservationModal
 */
export interface ReservationModalProps {
  /**
   * Indique si la fenêtre modale est actuellement ouverte
   */
  isOpen: boolean;

  /**
   * Callback déclenché lors de la fermeture de la modale (via clic fond, bouton X ou touche Echap)
   */
  onClose: () => void;

  /**
   * Langue active ('fr' | 'en' | 'ar')
   */
  locale: Locale;

  /**
   * Plat(s) pré-sélectionné(s) depuis le menu ou le plateau d'envies
   */
  preselectedDish?: string;

  /**
   * Callback optionnel notifiant les composants parents d'une réservation validée avec succès
   */
  onSuccess?: (bookingData: ReservationPayload) => void;
}

/**
 * Structure de données d'une réservation
 */
export interface ReservationPayload {
  guests: number;
  date: string; // Format YYYY-MM-DD
  time: string; // Format HH:mm (ex: "19:30")
  zone: "dining" | "terrace" | "private";
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preselectedDish?: string;
  locale: Locale;
  createdAt: string;
}

/**
 * Erreurs de validation de formulaire
 */
export interface ReservationFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  date?: string;
  general?: string;
}
```

### 3.3 Isolation Client & Découpage de Code Dynamique (`canvas-confetti`)

**Contrainte Architecturale Majeure :**  
`canvas-confetti` ne doit JAMAIS faire partie du bundle initial ou du chunk principal du composant. La librairie pèse plusieurs kilo-octets qui ne doivent être chargés sur le réseau que si l'utilisateur soumet avec succès une réservation valide.

#### Implémentation du pattern d'import dynamique :
```typescript
// Déclenchement conditionnel avec vérification d'accessibilité
const triggerFestiveCelebration = async () => {
  try {
    // 1. Respect strict des préférences utilisateur pour les animations réduites (WCAG 2.2)
    const isReducedMotion = typeof window !== "undefined" && 
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReducedMotion) return;

    // 2. Import dynamique à la demande (Code Splitting Next.js / Webpack)
    const confettiModule = await import("canvas-confetti");
    const confetti = confettiModule.default;

    // 3. Tir de confettis aux couleurs de la charte Couscous Babel (Or, Ambre, Émeraude)
    confetti({
      particleCount: 85,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#D4AF37", "#F59E0B", "#10B981", "#E5E7EB", "#B45309"],
      disableForReducedMotion: true
    });

    // Salve latérale secondaire pour un effet de fête orientale
    setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#D4AF37", "#10B981"]
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#D4AF37", "#F59E0B"]
      });
    }, 200);
  } catch (err) {
    // Dégradation gracieuse : l'absence de confettis ne bloque en aucun cas la réservation
    console.warn("Confetti dynamic load failed gracefully:", err);
  }
};
```

### 3.4 Normes d'Accessibilité (WAI-ARIA Dialog Pattern)
La modale doit impérativement respecter les recommandations WAI-ARIA 1.2 :
1. **Rôles et Propriétés Sémantiques :**
   - Conteneur de dialogue : `role="dialog"`, `aria-modal="true"`.
   - Titre lié : `aria-labelledby="reservation-modal-title"`.
   - Description liée : `aria-describedby="reservation-modal-desc"`.
2. **Gestion du Focus (Focus Trap) :**
   - À l'ouverture de la modale, le focus doit être automatiquement positionné sur le premier champ interactif (ou sur le bouton de fermeture).
   - La navigation à l'aide de la touche `Tab` doit cycler exclusivement à l'intérieur des éléments interactifs de la modale sans s'échapper vers le document sous-jacent.
   - À la fermeture, le focus doit être restitué au bouton déclencheur qui a ouvert la modale.
3. **Clavier et Événements :**
   - La touche `Escape` (Échap) doit fermer immédiatement la modale.
   - Un clic sur l'arrière-plan semi-transparent (backdrop) doit fermer la modale.
   - Le scroll du corps de la page arrière (`document.body.style.overflow = "hidden"`) doit être verrouillé lorsque la modale est active et rétabli à la fermeture.
4. **Validation des Champs :**
   - Les champs en erreur doivent afficher `aria-invalid="true"` et pointer vers leur message d'erreur avec `aria-errormessage="nom-champ-error"`.

### 3.5 Spécification des Règles de Validation Client

| Champ | Type | Règles de Validation | Message d'Erreur (fr / en / ar) |
|---|---|---|---|
| `name` | Texte | Requis, minimum 2 caractères après trim, caractères alphabétiques | *"Veuillez renseigner votre nom complet."* |
| `phone` | Tél / Texte | Requis, format valide (min 10 chiffres ou format international avec `+`) | *"Numéro de téléphone requis pour la confirmation par SMS."* |
| `date` | Date | Requise, supérieure ou égale à la date du jour (pas de dates passées) | *"Veuillez choisir une date valide."* |
| `time` | Sélection | Requis, doit appartenir à la liste autorisée des créneaux de service | *"Veuillez sélectionner un créneau horaire."* |
| `guests` | Entier | Entre 1 et 12 (au-delà, message invitant à appeler directement le restaurant) | *"Capacité en ligne limitée à 12 personnes."* |

---

## 4. Contrats d'Intégration & Transition Événementielle

```
                  ┌──────────────────────────────┐
                  │    Page /menu (Serveur)      │
                  │   categories, locale, labels │
                  └──────────────┬───────────────┘
                                 │ Props
                                 ▼
              ┌──────────────────────────────────────┐
              │  MenuInteractiveView (Îlot Client)   │
              │                                      │
              │  [ Recherche q ]   [ Filtre cat ]    │
              │  [ Filtres tags: halal, veggie, ... ]│
              └───────┬──────────────────────┬───────┘
                      │                      │
       Sync URL       │                      │ Clic "Réserver"
       useSearchParams│                      │ ou Plateau d'envies
                      ▼                      ▼
           ┌──────────────────────┐   ┌────────────────────────────────┐
           │ URL : ?cat=..&filter=│   │ setIsReservationOpen(true)     │
           │ useTransition        │   │ preselectedDish="Couscous ..." │
           └──────────────────────┘   └──────────────┬─────────────────┘
                                                     │
                                                     ▼
                                      ┌────────────────────────────────┐
                                      │   ReservationModal (Îlot)      │
                                      │   - Trap Focus WAI-ARIA        │
                                      │   - Validation Formulaire      │
                                      │   - dynamic import(confetti)   │
                                      └────────────────────────────────┘
```

---

## 5. Critères d'Acceptation & Définition de Terminé (DoD)

### 5.1 Pour le Développeur (`web-dev` - Tâches `t_ee19d9db` et `t_39dee19f`)
- [ ] `MenuInteractiveView` (`t_ee19d9db`) implémente les filtres facettés complets : `all`, `popular`, `veggie`, `halal`, `preorder`.
- [ ] L'URL reflète fidèlement l'état des filtres (`?cat=...&filter=...&q=...`) sans sauts de page ni blocage de frappe.
- [ ] `useTransition` est utilisé pour envelopper les mises à jour d'URL (`router.replace`).
- [ ] `ReservationModal` (`t_39dee19f`) valide les champs requis (nom, téléphone, date) avec messages d'erreur clairs et typés.
- [ ] `canvas-confetti` est importé de manière strictement dynamique dans le handler de soumission.
- [ ] Les textes d'interface sont internationalisés (FR, EN, AR) et le layout s'adapte au mode RTL en arabe.

### 5.2 Pour le Reviewer Qualité (`web-reviewer` - Tâche `t_5726cf35`)
- [ ] Vérifier qu'aucun `import confetti from "canvas-confetti"` statique n'existe en haut de fichier.
- [ ] Vérifier la présence des attributs WAI-ARIA : `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-live="polite"`.
- [ ] Vérifier la gestion de la touche Échap et le piège de focus (Tab cycling).
- [ ] Contrôler l'étanchéité des Server Components (aucune régression forçant `page.tsx` en client component).

### 5.3 Pour le Testeur Automatisé (`web-tester` - Tâche `t_db1fc521`)
- [ ] Test unitaire de filtrage : vérifier que le filtre `veggie` et `halal` retournent les spécialités attendues.
- [ ] Test unitaire de recherche : recherche partielle insensible à la casse et aux accents.
- [ ] Test de synchronisation URL : vérification que les searchParams sont mis à jour lors de l'interaction.
- [ ] Test du parcours de réservation : validation de formulaire, rejet des numéros invalides, confirmation réussie.
- [ ] Test de non-déclenchement des confettis si `prefers-reduced-motion` est actif.

### 5.4 Pour le DevOps / Performance (`web-devops` - Tâche `t_be1c249e`)
- [ ] Le build Next.js (`npm run build`) passe sans aucune erreur TypeScript ou ESLint.
- [ ] L'analyse du bundle (`next build`) confirme que `canvas-confetti` est isolé dans un chunk séparé (non inclus dans la route `/menu` initiale).
- [ ] Le First Load JS de la page de menu reste inférieur au budget fixé (< 110 kB gzipped).
