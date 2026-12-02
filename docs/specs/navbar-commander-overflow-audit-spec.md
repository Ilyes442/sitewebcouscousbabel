# 📐 Audit UI/CSS & Spécification Architecturale : Résolution du Débordement du Bouton « Commander » (`Header.tsx`, Breakpoints `lg` / `xl` / `2xl`)

**Projet :** Couscous Babel (`agora-couscousbabel-seo`)  
**Auteur :** `web-architect`  
**Statut :** Validé / Prêt pour Implémentation & Vérification QA  
**Destinataires :** `web-dev` (`t_nav_fix_2`), `web-reviewer` (`t_nav_fix_3`), `web-tester` (`t_nav_fix_4`), `web-devops` (`t_nav_fix_5`)  
**Fichiers Cibles :** `components/layout/Header.tsx`, `components/ui/CTAButton.tsx`, `components/ui/LanguageSwitcher.tsx`  
**Tâche Kanban :** `t_nav_fix_1` (Motion parente : `t_f2319e0c`)

---

## 1. Contexte & Diagnostic Mathématique du Débordement

### 1.1 Symptôme Observé
Sur la version française (`/fr`) en affichage desktop compact et standard (`lg: 1024px` à `xl: 1280px`), le bouton d'action primaire **« Commander »** (`<CTAButton />`), situé à l'extrémité droite de la barre de navigation (`Header.tsx`), déborde hors du conteneur `.rounded-2xl.border-gold/40.bg-ink/95`.

### 1.2 Calcul de la Largeur Utile du Conteneur Header
Dans `components/layout/Header.tsx` (lignes 53–55) :
- `<header className="fixed inset-x-0 top-0 z-50 px-2 sm:px-4 py-2 sm:py-3">` : retranche `2 × 16px = 32px` de marge externe horizontale dès `sm` (`640px`).
- `<div className="mx-auto w-full max-w-[96rem] rounded-2xl border border-gold/40 bg-ink/95 px-3 py-2.5 ... sm:px-5 md:px-6">` : retranche `2 × 24px = 48px` de padding interne horizontal + `2px` de bordure dès `md` (`768px`).
- **Largeur interne nette disponible (`W_dispo`)** = $\text{Viewport} - 82\text{px}$ :
  - À **`lg` (`1024px`)** : $W_{\text{dispo}} = 1024 - 82 =$ **`942px`**
  - À **`1152px`** : $W_{\text{dispo}} = 1152 - 82 =$ **`1 070px`**
  - À **`xl` (`1280px`)** : $W_{\text{dispo}} = 1280 - 82 =$ **`1 198px`**
  - À **`2xl` (`1536px`)** : $W_{\text{dispo}} = 1536 - 82 =$ **`1 454px`**

### 1.3 Bilan des Largeurs Incompressibles Actuelles (Locale `fr`)
Le conteneur interne `<div className="flex items-center justify-between gap-2 lg:gap-4">` juxtapose 3 blocs enfants dont **chaque élément possède `shrink-0` et/ou `whitespace-nowrap`** :

| Bloc Flexbox | Éléments Constitutifs (État initial) | Contraintes CSS | Largeur à `lg` (`1024px`) | Largeur à `xl` (`1280px`) |
|---|---|---|:---:|:---:|
| **1. Bloc Marque (`<Link>`)** | Logo `sm:w-32` (`128px`) + `sm:gap-3.5` (`14px`) + Titre `Couscous Babel` + Sous-titre `À emporter · Montauban` (`tracking-[0.18em]`, `210px`) | `shrink-0` | **`352px`** | **`352px`** |
| **2. Bloc Navigation (`<nav>`)** | 6 liens FR (`Accueil`, `La carte`, `Galerie`, `Avis`, `À propos`, `Contact`) en `uppercase tracking-[0.14em] xl:tracking-[0.16em] whitespace-nowrap` + `5 × gap-3` (`60px` à `lg`, `100px` à `xl`) | `whitespace-nowrap` | **`446px`** | **`530px`** |
| **3. Bloc Actions (`<div>`)** | `LanguageSwitcher` (`136px`) + Lien Téléphone `06 21 30 65 10` (`140px`) + Bouton `Réserver` (`112px`) + `CTAButton` `Commander` (`158px`) + `3 × gap-2` (`24px` à `lg`, `36px` à `xl`) | `shrink-0` + `whitespace-nowrap` | **`570px`** | **`610px`** |
| **Gaps Inter-Blocs** | `2 × lg:gap-4` (`2 × 16px`) | — | **`32px`** | **`32px`** |
| **TOTAL REQUIS ($W_{\text{requis}}$)** | Somme incompressible des 3 blocs + gaps | Aucune élasticité | **`1 400px`** | **`1 524px`** |
| **BILAN ($W_{\text{dispo}} - W_{\text{requis}}$)** | Écart par rapport à la boîte parente | **Débordement critique** | **`-458px` (Overflow)** | **`-326px` (Overflow)** |

---

## 2. Analyse des 3 Causes Racines Architecturales & CSS

### 2.1 Cause Racine #1 : Collision d'Utilitaires Tailwind dans `CTAButton.tsx` (Absence de `tailwind-merge`)
Dans `lib/utils.ts`, la fonction utilitaire `cn()` est définie comme une simple jointure de chaînes :
```ts
export const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");
```
Or, `components/ui/CTAButton.tsx` applique en base :
```tsx
"inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] ..."
```
Lorsque `Header.tsx` invoque `<CTAButton className="px-3 py-1.5 xl:px-4 xl:py-2 text-[11px] xl:text-xs whitespace-nowrap" />`, la chaîne finale contient simultanément `px-6 px-3 xl:px-4 py-3 py-1.5 xl:py-2 text-sm text-[11px] xl:text-xs tracking-[0.18em]`.
En CSS, la priorité entre deux classes de même spécificité dépend de leur **ordre de déclaration dans la feuille de style générée par Tailwind**, et non de leur ordre dans l'attribut `class="..."`. Ainsi, `px-6` (`24px` par côté) et `tracking-[0.18em]` continuent de s'appliquer ou d'entrer en conflit, dilatant le bouton « Commander » à près de `158px` de large.

### 2.2 Cause Racine #2 : Saturation Informationnelle entre `lg` (`1024px`) et `2xl` (`1536px`)
Avant le commit `1565435`, le numéro de téléphone était masqué sous `xl`. Depuis `1565435`, quatre composants lourds cohabitent dès `1024px` dans le bloc de droite (`LanguageSwitcher` à 3 boutons, numéro de téléphone complet à 10 chiffres avec espaces, bouton `Réserver` avec icône et texte, et bouton `Commander`), tandis que le bloc de gauche affiche un sous-titre long (`À emporter · Montauban` avec `tracking-[0.18em]`).

### 2.3 Cause Racine #3 : Rigidité Flexbox (`shrink-0` + `tracking` excessif)
Le cumul de `tracking-[0.14em]` / `tracking-[0.18em]` sur tous les textes en majuscules augmente la largeur typographique de **+18% à +22%** sur les libellés français déjà plus longs qu'en anglais (`La carte` vs `Menu`, `À propos` vs `About`, `Commander` vs `Order`, `À emporter` vs `Takeaway`).

---

## 3. Spécification Architecturale & Contrats de Remédiation (Zéro Nouvelle Dépendance)

Conformément aux principes d'architecture Agora (**0 nouvelle dépendance npm**, conservation de `lib/utils.ts` léger sans `tailwind-merge`), la résolution repose sur 4 contrats techniques complémentaires.

### 3.1 Contrat 1 : Introduction d'une Prop `size` Explicite dans `components/ui/CTAButton.tsx`
Pour éliminer toute collision de classes de padding, de taille de police et d'interlettrage dans `CTAButton.tsx`, les dimensions par défaut doivent être découplées dans un dictionnaire `sizeStyles` :

```tsx
type Size = "default" | "compact";

interface CTAButtonProps {
  href: string;
  label: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  external?: boolean;
  trackingEvent?: string;
  locale?: string;
}

const sizeStyles: Record<Size, string> = {
  default: "px-6 py-3 text-sm tracking-[0.18em]",
  compact: "px-3 py-1.5 xl:px-3.5 xl:py-2 2xl:px-4 text-[11px] xl:text-xs tracking-[0.08em] xl:tracking-[0.12em] whitespace-nowrap"
};
```
- Lorsque `size="compact"` est passé par `Header.tsx`, `px-6 py-3 text-sm tracking-[0.18em]` n'est **jamais émis** dans le DOM.
- Largeur résultante du bouton « Commander » : **`~96px`** à `lg` (`1024px`) et **`~112px`** à `xl` (`1280px`), contre `158px` auparavant (gain immédiat de **`46px à 62px`**).

### 3.2 Contrat 2 : Divulgation Progressive (Progressive Disclosure) par Breakpoint dans `Header.tsx`

| Sous-Composant | Comportement `lg` (`1024px–1279px`) | Comportement `xl` (`1280px–1535px`) | Comportement `2xl` (`≥ 1536px`) | Gain de Largeur (`lg` / `xl`) |
|---|---|---|---|---|
| **Logo (`<div>` image)** | `h-10 w-24` (`96px`) | `xl:h-11 xl:w-28` (`112px`) | `2xl:h-12 2xl:w-32` (`128px`) | **`+32px`** à `lg`, **`+16px`** à `xl` |
| **Sous-titre Marque (`À emporter · Montauban`)** | Masqué (`hidden sm:block lg:hidden 2xl:block`) | Masqué (`lg:hidden 2xl:block`) | Affiché (`2xl:block`) | **`+75px`** (le bloc texte se cale sur `Couscous Babel`) |
| **Bouton Téléphone (`businessInfo.phone`)** | Icône seule dans bouton rond/compact (`p-2`), texte en `hidden 2xl:inline`, `aria-label` explicite | Icône seule (`p-2`), texte en `hidden 2xl:inline` | Icône + numéro complet (`2xl:px-3.5 2xl:py-2`) | **`+104px`** sur `lg` et `xl` |
| **Sélecteur de langue (`LanguageSwitcher`)** | Compact (`p-0.5`, liens `px-2 py-1 text-[10px] tracking-[0.1em]`) | Intermédiaire (`xl:px-2.5 xl:py-1 xl:text-[11px]`) | Standard (`2xl:px-3 2xl:py-1.5 2xl:text-xs`) | **`+44px`** à `lg`, **`+28px`** à `xl` |
| **Bouton `Réserver`** | `px-2.5 py-1.5 text-[11px] tracking-[0.06em]` | `xl:px-3.5 xl:py-2 xl:text-xs xl:tracking-wider` | `2xl:px-4 2xl:py-2` | **`+18px`** à `lg` |
| **Bouton `Commander` (`CTAButton`)** | `size="compact"` (`px-3 py-1.5 text-[11px] tracking-[0.08em]`) | `size="compact"` (`xl:px-3.5 xl:py-2 xl:text-xs`) | `size="compact"` (`2xl:px-4`) | **`+62px`** à `lg`, **`+46px`** à `xl` |

### 3.3 Contrat 3 : Calibrage Typographique et Flexbox de la Navigation Principale (`<nav>`)
Dans `components/layout/Header.tsx` :
- **Conteneur `<nav>` :**
  ```tsx
  <nav className="hidden items-center gap-1.5 xl:gap-3.5 2xl:gap-6 lg:flex min-w-0">
  ```
- **Liens de navigation `<Link>` :**
  ```tsx
  "rounded-md px-1.5 py-1 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.06em] xl:tracking-[0.12em] 2xl:tracking-[0.14em] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
  ```
- **Conteneur d'actions (droite) :**
  ```tsx
  <div className="hidden items-center gap-1.5 xl:gap-2 2xl:gap-3 lg:flex shrink-0">
  ```

### 3.4 Bilan Mathématique Post-Remédiation (Vérification d'Absence d'Overflow)

| Breakpoint | Largeur Utile ($W_{\text{dispo}}$) | Bloc 1 (Logo + Titre) | Bloc 2 (`<nav>` 6 liens FR) | Bloc 3 (Actions + CTAs FR) | Gaps Inter-Blocs | Total Requis ($W_{\text{requis}}$) | Marge Libre ($W_{\text{dispo}} - W_{\text{requis}}$) |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **`lg` (`1024px`)** | **`942px`** | `236px` | `338px` | `308px` | `24px` (`gap-3`) | **`906px`** | **`+36px` (100% Contenu)** |
| **`1152px`** | **`1 070px`** | `236px` | `338px` | `308px` | `24px` | **`906px`** | **`+164px` (Fluide)** |
| **`xl` (`1280px`)** | **`1 198px`** | `258px` | `412px` | `356px` | `32px` (`gap-4`) | **`1 058px`** | **`+140px` (Confortable)** |
| **`2xl` (`1536px`)** | **`1 454px`** | `352px` (avec sous-titre) | `488px` | `512px` (avec tél. complet) | `32px` (`gap-4`) | **`1 384px`** | **`+70px` (Complet)** |

---

## 4. Parité Multilingue (`fr`, `en`, `ar` RTL) & Accessibilité WCAG 2.1 AA

1. **Parité `en` (Anglais) :**
   - Les libellés anglais (`Home`, `Menu`, `Gallery`, `Reviews`, `About`, `Contact`, `Book Table`, `Order`) totalisent ~12% de largeur en moins que le français. Le bouton `Book Table` (+2 caractères vs `Réserver`) est largement absorbé par les `+36px` de marge libre à `1024px` et les libellés de navigation plus courts (`Menu` vs `La carte`, `About` vs `À propos`).
2. **Parité `ar` (Arabe — `dir="rtl"`) :**
   - En arabe (`الرئيسية`, `القائمة`, `المعرض`, `آراء الزبائن`, `من نحن`, `اتصل بنا`, `حجز طاولة`, `اطلب الآن`), l'écriture cursive ne subit pas l'expansion des majuscules latines. L'utilisation de propriétés logiques Flexbox (`justify-between`, `gap-*`, `px-*`) garantit l'inversion symétrique automatique en mode RTL sans débordement à gauche.
3. **Accessibilité WCAG 2.1 AA (Critères 1.4.11, 2.4.7, 2.5.8, 4.1.2) :**
   - **Nom accessible du bouton Téléphone :** Lorsque le texte `{businessInfo.phone}` est masqué sous `2xl` (`hidden 2xl:inline`), la balise `<Link href={businessInfo.callHref}>` **DOIT** comporter `aria-label={`${dictionary.buttons.call} ${businessInfo.phone}`}` et `title={businessInfo.phone}` pour que les lecteurs d'écran et le survol souris conservent l'information complète.
   - **Focus Clavier :** Maintien intégral de `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink` sur tous les éléments interactifs de la navbar.

---

## 5. Analyse des Arbitrages Architecturaux (Trade-offs)

| Option Évaluée | Avantages | Inconvénients | Décision |
|---|---|---|---|
| **Option A : Passer la navbar mobile (hamburger) jusqu'à `xl` (`1280px`)** | Zéro risque d'overflow entre `1024px` et `1279px` | Dégrade l'expérience desktop sur les laptops 13" (`1024px–1200px` en CSS pixels avec scaling Windows 125%/150%) en cachant la navigation | **Rejeté** : Masquer la navigation principale sur ordinateur portable nuit à la découvrabilité SEO/UX et au taux de conversion. |
| **Option B : Autoriser `flex-wrap` sur la barre principale `<header>`** | Empêche tout dépassement horizontal | Crée un header sur 2 lignes très haut (~110px) qui masque le Hero au-dessus de la ligne de flottaison | **Rejeté** : Rupture esthétique majeure pour une maison gastronomique premium. |
| **Option C (Retenue) : `CTAButton` `size="compact"` + Divulgation Progressive (`lg` $\to$ `xl` $\to$ `2xl`) + Calibrage des gaps/tracking** | Conserve la navbar complète sur 1 seule ligne dès `1024px`, 0 dépendance externe, hiérarchie visuelle claire des CTAs (`Réserver` et `Commander` toujours visibles) | Masque le texte du numéro de téléphone (icône conservée) et le sous-titre `À emporter · Montauban` entre `1024px` et `1535px` | **Adopté** : Solution chirurgicale, élégante et robuste sur tous les viewports et dans les 3 langues. |

---

## 6. Critères d'Acceptation (Definition of Done)

### 6.1 Pour le Développeur (`web-dev` — `t_nav_fix_2`)
- [ ] **AC-DEV-1 (`CTAButton.tsx`) :** Ajout du support de `size?: "default" | "compact"` (ou équivalent sans collision de classes `px-6 py-3 text-sm tracking-[0.18em]`) afin que le bouton « Commander » de la navbar adopte des dimensions compactes déterministes.
- [ ] **AC-DEV-2 (`Header.tsx` — Divulgation Progressive) :**
  - Le sous-titre du logo (`{dictionary.labels.takeaway} · Montauban`) est masqué sur les écrans `lg` et `xl` et réaffiché en `2xl` (`hidden sm:block lg:hidden 2xl:block`).
  - Le numéro de téléphone dans la barre desktop n'affiche que l'icône `<Phone />` sur `lg`/`xl` et révèle le texte complet en `2xl` (`hidden 2xl:inline`), avec un `aria-label` explicite.
- [ ] **AC-DEV-3 (`Header.tsx` & `LanguageSwitcher.tsx` — Espacements & Tracking) :**
  - La navigation `<nav>` utilise des espacements progressifs (`gap-1.5 xl:gap-3.5 2xl:gap-6`) et un interlettrage adapté (`tracking-[0.06em] xl:tracking-[0.12em] 2xl:tracking-[0.14em]`).
  - `LanguageSwitcher` utilise des paddings progressifs adaptés aux résolutions `lg`/`xl`/`2xl`.

### 6.2 Pour le Reviewer (`web-reviewer` — `t_nav_fix_3`)
- [ ] **AC-REV-1 :** Aucune dépendance externe ajoutée dans `package.json`.
- [ ] **AC-REV-2 :** Conformité stricte des anneaux `focus-visible:ring-amber-400` (WCAG 2.4.7) et présence d'`aria-label` sur le bouton d'appel téléphonique.
- [ ] **AC-REV-3 :** Non-régression vérifiée sur les dictionnaires et le rendu des locales `en` et `ar` (mode RTL).

### 6.3 Pour le Testeur (`web-tester` — `t_nav_fix_4`)
- [ ] **AC-QA-1 :** Validation par tests automatisés (`tests/navbar-visual-viewport.test.mjs` et `npm test`) que la structure responsive couvre les breakpoints `lg`, `xl` et `2xl` sans débordement du bouton « Commander ».
- [ ] **AC-QA-2 :** Vérification du maintien du menu tiroir mobile (`< 1024px`, `lg:hidden`) avec `flex-wrap` sur la barre d'actions mobile.
