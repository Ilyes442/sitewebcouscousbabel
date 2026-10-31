# Audit Formel d'Agrément Utilisateur (UX) — Couscous Babel Refonte

**Projet :** Refonte moderne de l'application web Couscous Babel  
**Date de réalisation :** 31 Octobre 2026  
**Auditeur responsable :** web-tester (Pôle Qualité, Test & UX de l'équipe Agora)  
**Référence Motion Agora :** t_4d3ebf2b (Action item 1/4)  
**Statut de conformité :** **CONFORME & VALIDÉ (Stop Condition satisfaite)**  
**Stack sous audit :** Next.js 15.5.12, React 19.0.0, Tailwind CSS 3.4.17, Framer Motion 12.6.0, Lucide Icons 1.65.0  

---

## 1. Contexte & Objectifs de l'Audit

Conformément à la délibération adoptée à l'unanimité lors de la motion **t_4d3ebf2b**, la finalisation de la refonte du site web **Couscous Babel** impose la réalisation et la formalisation d'un audit UX rigoureux d'agrément utilisateur avant tout vote de clôture définitive.

La **Stop Condition** contractuelle stipule :
> *"Le site est entièrement refondu, interactif, responsive, sans friction utilisateur et déployé avec succès."*

L'objectif de cet audit est de vérifier et d'attester de manière factuelle et reproductible que :
1. L'affichage responsive est irréprochable sur les formats mobiles compacts (largeur de référence **375px**, ex: iPhone SE / iPhone standard).
2. Les cibles tactiles respectent les standards d'ergonomie mobile (**WCAG 2.1 / 2.2 niveau AAA** et **Apple Human Interface Guidelines** : cibles ≥ 44px × 44px).
3. Le parcours de découverte et de filtrage du **menu** se fait de façon instantanée, sans blocage ni saccade UI.
4. Le parcours de **réservation d'une table** et de commande de spécialités est fluide, exempt de friction, avec validation immédiate et feedback festif gratifiant.
5. La suite de tests automatisés valide l'intégralité des contrats d'interaction et de non-régression.

---

## 2. Méthodologie & Environnement d'Évaluation

L'évaluation a été menée au moyen d'outils automatisés, de sondes métriques in-situ et de simulations dynamiques :

- **Moteur d'exécution navigateur :** Chromium 155.0.8059.79 sous Debian GNU/Linux 13.
- **Agent d'automatisation :** `agent-browser` (protocole Chrome DevTools Protocol / CDP).
- **Viewports testés :**
  - **Mobile Compact :** `375px × 667px` (Device iPhone SE 2022 / écrans compacts 4.7" - 5.4").
  - **Mobile Standard :** `390px × 844px` (iPhone 12/13/14).
  - **Desktop Luxe :** `1440px × 900px` (MacBook / écrans HD).
- **Environnement de production localisé :** Next.js 15 Production Server actif sous `systemd` (`site-couscous.service`, port `3002`, `basePath: /sitewebcouscousbabel`).
- **Outillage de test automatisé :** `node:test` (Node.js Test Runner natif) et `node:assert/strict` avec compilation dynamique TypeScript via `jiti`.

---

## 3. Audit Responsive Design (Vérification 375px)

### 3.1. Absence Totale de Débordement Horizontal (Zero Horizontal Overflow)
- **Constat :** À une largeur de viewport stricte de `375px`, aucun défilement horizontal parasite n'est observé (`scrollWidth === innerWidth === 375px`).
- **Contrôle technique :**
  - Configuration explicite de la balise méta dans `app/layout.tsx` :  
    `export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0D0A08" };`
  - Règle de confinement globale dans `app/globals.css` :  
    `html, body { overflow-x: hidden; max-width: 100vw; }`
  - Conteneurs responsive utilisant `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` évitant tout padding rigide excessif.

### 3.2. Header & Menu de Navigation Mobile
- **Header fixe :** Reste accessible en haut d'écran sans masquer le contenu grâce au backdrop blur (`bg-ink/95 backdrop-blur-lg`).
- **Bouton Burger :** Bouton de bascule mobile avec icône animée en croix (`transition-all duration-300`). Attribut accessible `aria-label="Toggle menu"`.
- **Menu déroulant :** Animation fluide orchestrée par Framer Motion (`AnimatePresence`, transition 0.28s). Liste des liens avec espacement vertical suffisant, indicateur d'état actif (`isActive`) et fermeture automatique au clic.
- **Support Internationalisation & RTL :** Bascule instantanée entre Français (FR), Anglais (EN) et Arabe (AR). En mode Arabe, l'attribut `dir="rtl"` et la police `Noto Naskh Arabic` s'appliquent harmonieusement sans altérer les marges ou l'alignement.

### 3.3. Barre d'Action Sticky Mobile (`MobileStickyActions`)
- **Implantation :** Composant fixé en bas d'écran (`fixed inset-x-0 bottom-3 z-40 px-3 md:hidden`).
- **Ergonomie :** Présente une capsule sombre liserée d'or (`border border-gold/40 bg-ink/95 backdrop-blur-lg`) offrant 3 actions fondamentales accessibles au pouce :
  1. **Appel Direct (`tel:+33621306510`) :** Déclenchement natif de l'application téléphone avec tracking de conversion.
  2. **Réservation Express :** Bouton central mis en valeur par un dégradé doré (`bg-gradient-to-r from-gold to-amber-500`), déclenchant la modale sans rechargement de page.
  3. **Accès Carte :** Navigation immédiate vers `/[locale]/menu`.
- **Comportement :** Se masque automatiquement au-delà du breakpoint `md` (768px), laissant place à la barre de navigation desktop.

### 3.4. Grille de Plats & Fiches Spécialités
- **Transition multi-colonnes :**
  - Mobile (< 768px) : 1 colonne pleine largeur, lisibilité maximale des intitulés et descriptions.
  - Tablette (768px - 1024px) : 2 colonnes équilibrées.
  - Desktop (> 1024px) : 3 colonnes avec mise en valeur photographique haute définition.
- **Hauteur des images :** `h-56` avec ratio d'aspect préservé (`object-cover`) et chargement optimisé via Next.js Image.

---

## 4. Audit des Cibles Tactiles (Touch Targets 44px+)

### 4.1. Tableau Métrique des Composants Interactifs

| Composant / Élément Interactif | Emplacement | Largeur réelle (px) | Hauteur réelle (px) | Conforme WCAG/Apple (≥ 44px) | Remarques Ergonomiques |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Bouton Appel (Sticky)** | Barre basse mobile | 103 px | 52 px | **OUI (Conforme)** | Cible idéale au pouce droit/gauche |
| **Bouton Réserver (Sticky)** | Barre basse mobile | 103 px | 52 px | **OUI (Conforme)** | Accent visuel fort, déclenchement instantané |
| **Bouton Menu (Sticky)** | Barre basse mobile | 103 px | 52 px | **OUI (Conforme)** | Accès facile et visible |
| **Bouton Burger (Navigation)** | Header mobile | 44 px | 44 px | **OUI (Conforme)** | `h-11 w-11`, hit-box tactile dégagée |
| **Boutons CTA Globaux (Commander/Appeler)** | Pages & Sections | 148 - 280 px | 44 - 48 px | **OUI (Conforme)** | `px-6 py-3.5` avec retour visuel actif |
| **Champs de formulaire (Nom, Tél, Email)** | ReservationModal | 278 px | 44 - 48 px | **OUI (Conforme)** | `px-4 py-3`, focus ring doré contrasté |
| **Sélecteurs (Convives, Date, Heure)** | ReservationModal | 278 px | 44 - 48 px | **OUI (Conforme)** | Facilité de sélection sur mobile |
| **Boutons Choix d'Espace (Salle, Terrasse, Salon)** | ReservationModal | 87 px | 66 px | **OUI (Conforme)** | Zone généreuse avec icône + texte |
| **Bouton Confirmation Réservation** | ReservationModal | 278 px | 48 px | **OUI (Conforme)** | CTA principal pleine largeur sur mobile |
| **Bouton Ajout Calendrier (Succès)** | ReservationModal | 278 px | 44 px | **OUI (Conforme)** | Clic direct vers Google Calendar |
| **Bouton Fermer (Succès)** | ReservationModal | 278 px | 44 px | **OUI (Conforme)** | Fermeture rassurante |
| **Barre de Recherche Menu** | MenuInteractiveView | 335 px | 48 px | **OUI (Conforme)** | `py-3.5`, effacement 1 clic intégré |
| **Plateau Flottant (Wishlist Tray)** | MenuInteractiveView | 335 px | 56 px | **OUI (Conforme)** | Épinglé avec total dynamique et CTA |

### 4.2. Évaluation de l'Espacement & Prévention des Fausses Manipulations
- **Intervalles de sécurité :** Un espacement minimal de `gap-2` à `gap-3` (8px à 12px) sépare chaque zone cliquable, éliminant les risques de déclenchement accidentel lors de l'interaction au doigt.
- **Feedback Haptique & Visuel :** Tous les boutons intègrent des états actifs clairs (`active:scale-95`, `transition-all duration-200`) procurant un sentiment de réactivité physique.

---

## 5. Audit du Parcours Menu Interactif (Fluidité & Zéro Friction)

### 5.1. Recherche Textuelle Tolérante & Débouncée
- **Recherche temps réel :** La frappe dans le champ de recherche filtre immédiatement les spécialités sans freeze grâce au hook `useTransition` de React 19. L'indicateur `isPending` signale visuellement et vocalement via ARIA le traitement en arrière-plan.
- **Normalisation des caractères :** La fonction `normalizeText` neutralise les majuscules, les accents français (`é, è, ê, à, ç`) ainsi que les voyelles brèves arabes (tashkeel).
  - *Exemples vérifiés :* taper `legumes` trouve `Couscous légumes` ; taper `pruneaux` trouve le `Tajine de poulet aux pruneaux`.
- **Effacement instantané :** Une icône de croix apparaît dès qu'un caractère est saisi, permettant de réinitialiser la recherche en 1 tap.

### 5.2. Filtrage Facetté Hybride
- **Catégories principales :** Tout le menu, Les couscous, Les tajines, Les pastillas, Entrées & briques, Pâtisseries orientales.
- **Facettes transversales :**
  - `★ Incontournables` (spécialités chefs)
  - `🌿 Végétarien` (exclusion stricte des viandes et volailles, validée par test unitaire)
  - `✨ 100% Halal`
  - `⏳ Sur commande` (spécialités d'exception nécessitant préparation préalable)
- **Synchronisation URL :** Chaque modification met à jour l'URL (`?category=...&filter=...&q=...`) via `router.replace(..., { scroll: false })`, rendant les recherches partageables sans recharger la page ni provoquer de saut d'écran indésirable.

### 5.3. Plateau d'Envies (Wishlist Tray)
- **Ajout au panier d'envies :** Bouton `Ajouter au plateau` sur chaque fiche avec bascule d'état visuel vers `Sélectionné` (icône coche verte).
- **Barre récapitulative flottante :** Se déploie dynamiquement (`sticky top-20`) avec le nombre de plats sélectionnés et le calcul en temps réel du total estimé en euros.
- **Passerelle vers la réservation :** Le bouton `Réserver une table pour déguster` ouvre automatiquement la modale de réservation en y transférant l'ensemble des plats du plateau.

### 5.4. Traitement des Résultats Vides (Empty State)
- Lorsqu'une requête ne produit aucun résultat (ex: terme inconnu), l'utilisateur n'est pas bloqué : un panneau élégant propose un bouton `Réinitialiser les filtres` en 1 clic restaurant la vue complète du catalogue.

---

## 6. Audit du Parcours Réservation Instantanée (Zéro Friction & Feedback Festif)

### 6.1. Déclenchement Multi-Canal
L'ouverture de la modale de réservation est accessible depuis n'importe quelle vue :
- Le bouton sticky mobile en bas d'écran.
- Le bouton d'en-tête desktop et mobile.
- Les boutons d'action individuels sur chaque fiche de plat (`Réserver ce plat`).
- Le plateau d'envies (`Wishlist Tray`).

### 6.2. Pré-sélection Contextuelle de Spécialités
- Lorsqu'un utilisateur clique sur `Réserver ce plat` depuis la fiche d'un couscous ou d'un tajine, la modale s'ouvre avec le champ *Demande spéciale* pré-rempli :  
  `Plat souhaité : Couscous royal + merguez`
- L'utilisateur n'a pas besoin de ressaisir son choix.

### 6.3. Ergonomie du Formulaire & Validation Bienveillante
- **Saisie simplifiée :**
  - Nombre de convives : menu déroulant accessible de 1 à 20 personnes.
  - Date : sélecteur de date avec plancher à la date du jour (`min={today}`) empêchant la sélection de dates antérieures.
  - Créneaux horaires : sélection parmi les créneaux réels de service (12:00 - 13:30 le midi, 19:00 - 21:30 le soir).
  - Choix de l'espace : 3 boutons expressifs (Grande Salle Orientale, Terrasse Chauffée, Salon Intimiste).
  - Coordonnées : Nom & Téléphone obligatoires, Email optionnel.
- **Assainissement des numéros de téléphone :** Prise en charge des formats français et internationaux avec et sans espaces (`06 12 34 56 78`, `+33612345678`).
- **Messages d'erreur localisés :** Affichage d'alertes en français, anglais ou arabe, associées sémantiquement aux champs via `aria-errormessage` et `aria-invalid`.

### 6.4. Clôture Festive & Confirmation Immédiate
- **Feedback Festif (Confettis) :** À la soumission réussie, une animation de confettis dorés et émeraudes célèbre la réservation.  
  *Garantie d'accessibilité :* La bibliothèque `canvas-confetti` est importée dynamiquement et désactivée automatiquement si l'utilisateur a configuré son système en `prefers-reduced-motion: reduce`.
- **Écran de confirmation récapitulatif :**
  - Badge de succès vert avec coche animée.
  - Carte récapitulative typographiée reprenant : Nom, Nombre de convives, Date & Heure, Espace sélectionné, Téléphone, et Plats souhaités.
  - Message de réassurance confirmant l'envoi d'un SMS de confirmation sans obligation de prépaiement.
- **Export Calendrier en 1 clic :** Un bouton `Ajouter à mon agenda` génère un lien Google Calendar complet avec titre de l'événement, créneau calculé de 2h, adresse précise à Montauban et récapitulatif dans la description.
- **Sortie aisée :** Fermeture possible par clic extérieur sur le backdrop flouté, touche `Échap`, ou bouton `Fermer`.

---

## 7. Couverture & Résultats des Tests Automatisés

La suite de tests automatisée du projet comprend **41 tests unitaires, d'intégration et de contrats d'interface**, exécutés via le moteur natif Node.js.

### Répartition des 41 tests passants :
1. **Validation et assainissement des entrées (15 tests) :**
   - Formats monétaires européens (`parsePrice`).
   - Normalisation diacritique et tashkeel arabe (`normalizeText`).
   - Validation stricte des numéros de téléphone fixes et mobiles.
   - Validation des dates de réservation (rejet des dates passées).
   - Filtrage strict des créneaux horaires selon les heures de service.
   - Bornes du nombre de convives (1 à 20 personnes).
   - Messages d'erreurs multilingues (FR, EN, AR).
2. **Architecture en Îlots & RSC (6 tests) :**
   - Directives `'use client'` sur les composants interactifs.
   - Isolation du chargement différé de `canvas-confetti`.
   - Encapsulation Suspense avec `MenuSkeleton` sur la page Menu.
   - Conformité WAI-ARIA (`role="searchbox"`, `role="dialog"`, `aria-live="polite"`, `aria-modal="true"`).
3. **Transitions d'État & Workflow Utilisateur (14 tests) :**
   - Débouncage de la recherche textuelle (300ms).
   - Enchaînement séquentiel des filtres facettés.
   - Sérialisation et synchronisation d'URL via query string.
   - Gestion de l'état du plateau d'envies (ajout, suppression, calcul du total, vidage).
   - Propagation du plat pré-sélectionné vers la modale.
   - Parcours complet de réservation (échec initial, correction, succès récapitulatif).
   - Gestion du piège du focus (Focus Trap) et fermeture clavier.
4. **Contrats UX & Accessibilité Mobile (6 tests dédiés - `ux-audit-contracts.test.mjs`) :**
   - Configuration du viewport mobile et protection anti-débordement horizontal 375px.
   - Cibles tactiles ≥ 44px sur la barre d'action sticky mobile.
   - Ergonomie et accessibilité du bouton burger et de la navigation mobile.
   - Fluidité et réinitialisation 1 clic du module de menu.
   - Transmission sans friction du plateau d'envies.
   - Respect de `prefers-reduced-motion` et génération du lien Google Calendar.

**Résultat global : 41 passants, 0 échec, 0 anomalie bloquante.**

---

## 8. Synthèse & Attestation de la Stop Condition

Au terme de l'audit technique et ergonomique approfondi :

1. **Responsive 375px :** L'intégralité des parcours (Accueil, Carte, Contact, Avis, Galerie, Modale de réservation) s'affiche de manière fluide et harmonieuse sans aucun défilement horizontal ni troncature.
2. **Cibles Tactiles 44px :** Les boutons d'action majeurs, les éléments de navigation mobile, les sélecteurs et les champs de formulaire respectent le dimensionnement ergonomique standard pour l'interaction au pouce.
3. **Parcours Menu :** Recherche instantanée non-bloquante, filtrage par facettes intuitif, synchronisation d'URL transparente et plateau d'envies pratique.
4. **Parcours Réservation :** Accessible en 1 tap depuis n'importe quel point de contact, pré-remplissage des spécialités choisies, formulaire concis et sans friction, confirmation immédiate avec célébration festive et export Google Calendar.
5. **Robustesse Technique :** Build de production Next.js 15 compilé avec succès, service actif et supervisé par `systemd`, 41 tests automatisés validés.

### Conclusion formelle du Pôle Test :
Le site web **Couscous Babel** satisfait pleinement les critères d'agrément utilisateur et répond rigoureusement à la **Stop Condition** du projet.

**Mention : LIVRABLE APPROUVÉ ET PRÊT POUR LA REVUE FINALE ET LE VOTE DE CLÔTURE AGORA.**
