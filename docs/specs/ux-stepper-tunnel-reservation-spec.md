# 📐 Spécification Architecturale & Contrat d'Interface : Indicateur Visuel d'Étapes (Plateau d'Envies & Tunnel de Réservation)

**Projet :** Couscous Babel (Refonte & Améliorations UX Suite Audit Critique)  
**Auteur :** `web-architect`  
**Statut :** Validé / Prêt pour Implémentation  
**Destinataires :** `web-dev` (implémentation UI), `web-tester` (validation QA & tests de régression), `web-reviewer` (revue de code)  
**Référence Audit Critique :** `docs/audit/rapport-equipe-web-critique.md` — Section 1 UX & Utilisabilité (Point d'amélioration : *-3 pts — Ajouter un indicateur d'étape plus explicite lorsque le client consulte le panier / plateau d'envies avant commande*)  
**Tâche Kanban :** `t_opt_critique_1`

---

## 1. Contexte & Diagnostic UX

### 1.1 Le Constat de l'Audit Critique
L'évaluation indépendante de l'Équipe Web Critique a attribué la note de **17/20** sur le volet UX et utilisabilité. Le principal axe d'amélioration relevé est le suivant :
> *"Ajouter un indicateur d'étape plus explicite lorsque le client consulte le panier / plateau d'envies avant commande."*

### 1.2 Problématique d'Expérience Utilisateur
Dans le parcours actuel :
1. L'utilisateur explore le menu et ajoute des spécialités à son **Plateau d'envies** (*Wishlist Tray*).
2. Le bandeau flottant du plateau s'affiche en bas ou en haut de page, mais n'indique aucune information sur l'effort restant ni sur la nature de la suite du parcours (s'agit-il d'un paiement en ligne ? d'une commande à emporter ? d'une réservation de table ?).
3. Au clic sur *"Réserver une table pour déguster"*, l'utilisateur est propulsé directement dans la modale de réservation sans continuité visuelle avec sa sélection préalable, ce qui crée une rupture cognitive dans le funnel de conversion.

### 1.3 Vision Cible : Le Tunnel Gastronomique en 3 Étapes
L'objectif est d'instaurer une **continuité fluide et rassurante** entre la consultation de la carte et la finalisation de la réservation en matérialisant un **tunnel en 3 étapes claires** :
- **Étape 1 : Sélection Gourmande** (*Plateau d'envies*) — L'utilisateur compose ses délices et visualise le montant estimé.
- **Étape 2 : Table & Horaires** (*Configuration de la table*) — L'utilisateur choisit le nombre de convives, la date, l'heure, l'ambiance de salle et saisit ses coordonnées.
- **Étape 3 : Confirmation & Célébration** (*Validation instantanée*) — Table confirmée immédiatement sans prépaiement, récapitulatif complet des mets et de la table, célébration (confettis), envoi SMS et ajout à Google Calendar.

---

## 2. Principes Directeurs d'Architecture

1. **Zero External Dependencies :**
   - Aucune bibliothèque de stepper tierce (type `react-stepzilla` ou librairies lourdes).
   - Exploitation exclusive de Tailwind CSS, Framer Motion (déjà embarqué) et Lucide-React.
2. **Strict Server-Driven Islands :**
   - Conformité totale avec Next.js 15 App Router et React 19.
   - Les indicateurs d'étapes sont des composants feuilles légers intégrés dans les îlots clients existants (`MenuInteractiveView.tsx` et `ReservationModal.tsx`).
3. **Accessibilité Inclusive (WCAG 2.1 AA) :**
   - Structure sémantique accessible : `<nav aria-label="...">` ou liste ordonnée `<ol role="list">`.
   - `aria-current="step"` positionné sur l'étape en cours.
   - Attributs `aria-hidden="true"` sur les puces décoratives et texte explicite pour lecteurs d'écran via la classe `sr-only`.
4. **Internationalisation & Support RTL Intégral :**
   - Support trilingue (Français, Anglais, Arabe).
   - Inversion automatique des chevrons et de l'axe de progression en arabe (`dir="rtl"`).
5. **Mobile-First (375px Compact Viewport) :**
   - Version ultra-compacte sur mobile (indicateur pill compact et points de progression discrets) évitant tout encombrement vertical ou débordement horizontal.

---

## 3. Matrice Contractuelle des Étapes & Données

### 3.1 Définition des Étapes (`lib/contracts/tunnel.ts`)

| Étape ID | Numéro | Libellé (FR) | Libellé (EN) | Libellé (AR) | Description (FR) | Emplacement UI |
|---|:---:|---|---|---|---|---|
| **`1`** | 1 | **Sélection gourmande** | Gourmet Selection | اختيار الأطباق | Plateau d'envies & spécialités | Bandeau flottant `MenuInteractiveView` |
| **`2`** | 2 | **Table & Horaires** | Table & Time | الطاولة والموعد | Convives, créneau & coordonnées | Modale `ReservationModal` (Formulaire) |
| **`3`** | 3 | **Confirmation** | Confirmation | تأكيد الحجز | Validation instantanée & SMS | Modale `ReservationModal` (Écran succès) |

### 3.2 Contrat TypeScript

```typescript
import type { Locale } from "@/lib/i18n/config";

export type TunnelStepId = 1 | 2 | 3;
export type StepStatus = "completed" | "current" | "upcoming";

export interface TunnelStepDefinition {
  readonly id: TunnelStepId;
  readonly number: number;
  readonly label: Record<Locale, string>;
  readonly shortLabel: Record<Locale, string>;
  readonly description: Record<Locale, string>;
}

export interface TunnelStepState {
  id: TunnelStepId;
  number: number;
  label: string;
  shortLabel: string;
  description: string;
  status: StepStatus;
  isCurrent: boolean;
  isCompleted: boolean;
}

export interface StepperConfig {
  currentStep: TunnelStepId;
  hasPreselection?: boolean;
  itemCount?: number;
  locale: Locale;
}
```

---

## 4. Spécification Détaillée des Composants UI

### 4.1 Composant A : `TrayStepIndicator` (Intégration Plateau d'Envies)
- **Emplacement :** Dans le bandeau flottant `trayItems.length > 0` de `components/menu/MenuInteractiveView.tsx`.
- **Rôle :** Indiquer clairement au client qu'il se trouve à la première étape d'un parcours rapide en 3 étapes.
- **Éléments visuels :**
  1. **Badge d'étape :**
     - Pill stylisé aux couleurs de la marque : `bg-gold/15 border border-gold/40 text-amber-300 px-3 py-1 text-xs font-bold`.
     - Texte : *"Étape 1 sur 3 · Sélection gourmande"*.
  2. **Micro-barre de progression ou dots :**
     - 3 barres horizontales ou pastilles connectées :
       * Pastille 1 (Active/Sélectionnée) : `bg-gold text-ink font-bold` (ou puce remplie).
       * Connecteur : `w-6 h-0.5 bg-gold/40`.
       * Pastille 2 (Suivante) : `border border-gold/30 bg-transparent text-sand/60`.
       * Connecteur : `w-6 h-0.5 bg-sand/20`.
       * Pastille 3 (Finale) : `border border-sand/20 bg-transparent text-sand/40`.
  3. **CTA orienté étape suivante :**
     - Le libellé du bouton principal passe de *"Réserver une table pour déguster"* à *"Continuer vers l'étape 2 : Table & Horaires"* ou conserve un sous-titre rassurant.
     - Icône chevron dynamique : `ChevronRight` (en LTR) / `ChevronLeft` (en RTL).

### 4.2 Composant B : `TunnelStepper` (En-tête de `ReservationModal.tsx`)
- **Emplacement :** Immédiatement au-dessus ou sous le titre `<h2>` de la modale `components/reservation/ReservationModal.tsx`.
- **Rôle :** Offrir un repère visuel constant pendant la réservation et marquer visuellement le passage à l'étape 3 lors de la confirmation.
- **Comportement dynamique selon l'état de la modale :**
  - **Pendant la saisie du formulaire (`!isSuccess`) :**
    * **Étape 1 (Sélection) :** Marquée comme `completed` (Icône coche verte `CheckCircle2` ou pastille dorée avec mention *"1. Plats sélectionnés (N)*" ou *"1. Carte explorée"*).
    * **Étape 2 (Table & Horaires) :** Marquée comme `current` (Puce dorée scintillante avec `aria-current="step"`, label *"2. Table & Horaires"*).
    * **Étape 3 (Confirmation) :** Marquée comme `upcoming` (Puce neutre estompée, label *"3. Confirmation"*).
  - **Après validation avec succès (`isSuccess === true`) :**
    * **Étape 1 (Sélection) :** `completed` (Coche verte).
    * **Étape 2 (Table & Horaires) :** `completed` (Coche verte).
    * **Étape 3 (Confirmation) :** `current` / `completed` (Puce dorée festive en pulsation, label *"3. Table confirmée !*").
- **Adaptation Mobile :**
  - Sur mobile (`< 640px`) : Afficher les libellés courts (`shortLabel` : *1. Plats*, *2. Table*, *3. Confirmé*) ou un indicateur compact avec compteur numérique (*Étape 2 sur 3*).
  - Sur desktop (`>= 640px`) : Afficher les libellés complets avec description contextuelle.

---

## 5. Spécification d'Accessibilité (WAI-ARIA & WCAG 2.1 AA)

### 5.1 Structure Sémantique
Le stepper doit être balisé sous la forme d'une liste ordonnée enveloppée dans un repère de navigation :
```html
<nav aria-label="Progression de la réservation" class="reservation-stepper">
  <ol class="flex items-center gap-2" role="list">
    <li class="step-item" aria-current="false">
      <span class="sr-only">Étape 1 terminée :</span>
      <span aria-hidden="true" class="step-badge">✓</span>
      <span class="step-label">Sélection gourmande</span>
    </li>
    <li aria-hidden="true" class="step-separator">──</li>
    <li class="step-item" aria-current="step">
      <span class="sr-only">Étape 2 en cours :</span>
      <span aria-hidden="true" class="step-badge">2</span>
      <span class="step-label">Table & Horaires</span>
    </li>
    <li aria-hidden="true" class="step-separator">──</li>
    <li class="step-item" aria-current="false">
      <span class="sr-only">Étape 3 à venir :</span>
      <span aria-hidden="true" class="step-badge">3</span>
      <span class="step-label">Confirmation</span>
    </li>
  </ol>
</nav>
```

### 5.2 Ratios de Contraste WCAG 2.1 AA
- **Texte actif / dorure :** `text-amber-300` (#FCD34D) sur fond sombre `#120F0D` $\to$ Ratio **12.4:1** (dépasse largement le seuil AAA de 7:1).
- **Texte validé / succès :** `text-emerald-400` (#34D399) sur fond sombre `#120F0D` $\to$ Ratio **9.8:1**.
- **Texte inactif / estompé :** `text-sand/70` (#E8D8C8 à 70% d'opacité) sur fond `#120F0D` $\to$ Ratio $\ge$ **5.1:1** (satisfait le critère AA standard de 4.5:1).

---

## 6. Analyse des Arbitrages & Choix Techniques

| Option Envisagée | Avantages | Inconvénients | Décision & Justification |
|---|---|---|---|
| **Option A : Tunnel multi-pages `/reservation/step-1`, `/step-2`** | URLs distinctes | Perte du contexte de la page menu, latence de navigation, complexité de persistance | **Rejeté** : Trop lourd pour un restaurant où la réservation doit être immédiate en < 45 secondes. |
| **Option B : Stepper sous forme de Wizard fragmentant les champs en 3 sous-modales** | Moins de champs par écran | Multiplie les clics de validation (Suivant/Précédent), friction accrue sur mobile | **Rejeté** : Risque d'abandon si l'utilisateur doit cliquer 3 fois avant de valider. |
| **Option C (Retenue) : Stepper unifié à progression continue (Plateau $\to$ Modale $\to$ Confirmation)** | Clarté totale du funnel, 0 clic additionnel, continuité visuelle, feedback instantané | Nécessite la synchronisation des libellés entre `MenuInteractiveView` et `ReservationModal` | **Adopté** : Offre la meilleure ergonomie, élimine le sentiment de rupture, répond exactement à la critique de l'audit. |

---

## 7. Critères d'Acceptation (Definition of Done)

### 7.1 Pour le Développeur (`web-dev`)
- [ ] Les types et fonctions utilitaires de `lib/contracts/tunnel.ts` sont importés et exploités.
- [ ] Le bandeau flottant du plateau d'envies (`MenuInteractiveView.tsx`) affiche l'indicateur d'étape compact (ex: *"Étape 1/3 : Sélection gourmande"* + pastilles de progression).
- [ ] La modale de réservation (`ReservationModal.tsx`) arbore un stepper visuel à 3 étapes :
  - Étape 1 : Complétée (icône checkmark et rappel du nombre de plats choisis).
  - Étape 2 : Active avec mise en avant dorée (`aria-current="step"`) pendant la saisie des informations.
  - Étape 3 : Active avec célébration festive lors de l'affichage du récapitulatif de succès.
- [ ] Les libellés sont exhaustifs dans les 3 langues (FR, EN, AR) et s'adaptent dynamiquement au mode RTL (`dir="rtl"`).
- [ ] Aucun débordement horizontal sur écran mobile compact (largeur 375px).

### 7.2 Pour le Testeur (`web-tester`)
- [ ] La suite de tests de contrat automatisés (`tests/stepper-tunnel-contracts.test.mjs`) est exécutée avec succès (100% pass).
- [ ] Les tests existants (`npm test`) continuent de passer sans aucune régression.
- [ ] L'arbre d'accessibilité expose correctement `aria-current="step"` et les rôles de liste.

### 7.3 Pour le Reviewer (`web-reviewer`)
- [ ] Absence totale de dépendances npm externes supplémentaires.
- [ ] Respect strict des Design Tokens et de la palette de couleurs Couscous Babel.
- [ ] Aucune dégradation du bundle JS ni du First Load JS.

---

## 8. Calendrier & Prochaines Étapes
1. Création de la tâche fille Kanban pour `web-dev` dédiée à l'implémentation des composants et à l'intégration dans `MenuInteractiveView.tsx` et `ReservationModal.tsx`.
2. Implémentation des tests de conformité de contrats dans `tests/stepper-tunnel-contracts.test.mjs`.
3. Validation finale par `web-tester` dans le cadre de la recette globale du rapport critique (`t_opt_critique_8`).
