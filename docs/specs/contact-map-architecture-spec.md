# 📐 Spécification Architecturale & Diagnostic Technique : Résolution du `sub-frame-error` sur `LocationBlock.tsx` et Architecture Carte Interactive

**Projet :** Couscous Babel (`/var/www/repos/sitewebcouscousbabel`)  
**Auteur :** `web-architect`  
**Statut :** Validé / Prêt pour Implémentation & Revue Sécurité  
**Destinataires :** `web-dev` (`t_map_fix_2`), `web-reviewer` (`t_map_fix_3`), `web-tester` (`t_map_fix_4`), `web-devops` (`t_map_fix_5`)  
**Référence Motion :** `t_c0218aec` — *[Motion] Remplacement et fiabilisation de la carte interactive (sub-frame-error) sur la page Contact*  
**Tâche Kanban :** `t_map_fix_1`

---

## 1. Diagnostic Technique Approfondi du `sub-frame-error`

### 1.1 Preuves issues des Rapports d'Audit & Lighthouse
Lors de l'inspection de la route `/[locale]/contact` (`docs/audit/lighthouse-reports/contact-desktop.report.json` et `contact-mobile.report.json`), Chrome DevTools et Lighthouse ont consigné une erreur critique de sécurité et de rendu (`chrome-error://chromewebdata/` / `#sub-frame-error`) :

```json
{
  "source": "security",
  "description": "Framing 'https://maps.google.com/' violates the following Content Security Policy directive: \"default-src 'self'\". The request has been blocked. Note that 'frame-src' was not explicitly set, so 'default-src' is used as a fallback."
}
```

### 1.2 Analyse des Causes Racines (Root Cause Analysis)

Trois facteurs conjugués expliquent l'échec du rendu de la carte dans `components/ui/LocationBlock.tsx` :

1. **Cause Racine #1 — Blocage strict par la Content Security Policy (`middleware.ts`) :**
   - Dans `middleware.ts` (lignes 9–20), l'en-tête `Content-Security-Policy` définit `default-src 'self'` mais **omet la directive `frame-src`**.
   - Conformément au standard W3C CSP Level 3, en l'absence de `frame-src`, le navigateur applique le fallback `default-src 'self'`.
   - Toute tentative d'embarquer une `<iframe>` externe (`https://maps.google.com/...` ou `https://www.openstreetmap.org/...`) est immédiatement bloquée par le moteur Blink/WebKit/Gecko, affichant l'écran d'erreur natif `sub-frame-error` ("maps.google.com refused to connect" / blocage CSP).

2. **Cause Racine #2 — Fragilité de l'endpoint legacy `output=embed` et bloqueurs de traqueurs :**
   - `LocationBlock.tsx` (ligne 34) utilise l'URL historique non officielle :
     `https://maps.google.com/maps?q=671%20Avenue%20Jean%20Moulin,%2082000%20Montauban&t=&z=15&ie=UTF8&iwloc=&output=embed`
   - Cet endpoint legacy effectue des redirections internes (`maps.google.com` $\to$ `www.google.com/maps/embed`), dépose des cookies tiers soulevant des problématiques RGPD/CNIL, et est fréquemment bloqué par les protections anti-pistage (Firefox Enhanced Tracking Protection, Brave Shields, Safari ITP) ou soumis à des restrictions `X-Frame-Options: SAMEORIGIN` selon les règles de consentement Google.

3. **Cause Racine #3 — Absence de gestion d'état de chargement, de fallback hors-ligne et d'i18n/RTL :**
   - `LocationBlock.tsx` monte directement une `<iframe>` brute sans composant de repli (*fallback UI*), sans contrôle d'erreur, et contient du texte français codé en dur (`"Accès & Retrait des commandes"`, `"Situé au ... avec stationnement facile..."`) même lorsque la page est consultée en anglais (`/en/contact`) ou en arabe (`/ar/contact`).

---

## 2. Analyse des Arbitrages Architecturaux (Trade-off Matrix)

Conformément à notre constitution architecturale (**0 nouvelle dépendance npm sans motion préalable** et respect strict du **RGPD sans cookies tiers** documenté dans `/[locale]/legal`), nous avons évalué 4 architectures candidates :

| Critère | Option 1 : Google Maps `iframe` seule + ouverture CSP | Option 2 : Librairie JS `leaflet` + `react-leaflet` | Option 3 : Carte Interactive Vectorielle SVG / Canvas Natif Seule | **Option 4 (Retenue) : Architecture Hybride Résiliente (Carte Interactive Vectorielle/Tuiles + Switch OpenStreetMap / Google Maps + CSP Durcie)** |
|---|---|---|---|---|
| **Nouvelles dépendances npm** | 0 | ❌ 2+ (`leaflet`, `@types/leaflet`) — Interdit sans motion | 0 | **0 dépendance npm additionnelle** |
| **Résilience `sub-frame-error`** | Faible (bloqué par AdBlock / Google Consent / hors-ligne) | Moyenne (dépend du réseau de tuiles) | Totale (100% embarqué) | **Totale (Zéro `sub-frame-error`, rendu instantané + mode embed optionnel sécurisé)** |
| **Conformité RGPD / CNIL** | ❌ Cookies Google dès le chargement | ✅ Conforme OSM | ✅ 100% exempté | **✅ 100% conforme (aucun cookie tiers au chargement initial)** |
| **Performance (LCP / TTI)** | ❌ Lourd (~600 Ko de scripts Google iframe) | Moyen (~150 Ko JS/CSS) | ⚡ Instantané (< 5 Ko) | **⚡ Instantané au chargement (`0 ms` blocage réseau)** |
| **Expérience Utilisateur (UX)** | Basique | Bonne | Très bonne mais vue fixe | **Excellente : Contrôles de zoom (+/-), bascule Vue Plan Détaillé / Vue Satellite-OSM, Pin animé, Copie d'adresse 1-clic & Itinéraire GPS** |

### Décision Architecturale
Nous retenons **l'Option 4 (Architecture Hybride Résiliente en Îlot Client avec Plan Interactif Vectoriel Haute Précision + Intégration OpenStreetMap/Google Maps conforme CSP)**.

Pourquoi ce choix est optimal :
1. **Éradication garantie du `sub-frame-error` :** Par défaut, le composant affiche une **carte interactive vectorielle et topographique fidèle du quartier de Montauban (671 Avenue Jean Moulin / Route de Paris / A20)** avec contrôles de zoom (`+` / `-` / `Reset`), déplacement, pin interactif Couscous Babel, bulle d'information, calcul d'itinéraire direct et copie d'adresse, **sans charger d'iframe tierce bloquante au premier rendu**.
2. **Double conformité CSP (`middleware.ts`) :** Même si un mode d'intégration iframe ou tuiles (`OpenStreetMap` / `Google Maps`) est activé par l'utilisateur ou inspecté par un test de sécurité, la politique `Content-Security-Policy` est explicitement mise à jour avec `frame-src` et `connect-src` strictement bornés aux origines de cartographie de confiance.
3. **Zéro dépendance externe :** Utilise exclusivement React 19, Tailwind CSS et `lucide-react` (déjà présents dans `package.json`).

---

## 3. Spécification Sécurité & En-têtes HTTP (`middleware.ts`)

### 3.1 Mise à jour de la Content Security Policy (CSP)
Dans `middleware.ts`, la fonction `buildSecurityHeaders` doit définir explicitement `frame-src` et `connect-src` afin de :
1. Ne jamais retomber sur le fallback `default-src 'self'` pour les cadres de cartographie légitimes.
2. Maintenir `frame-ancestors 'none'` et `X-Frame-Options: DENY` pour protéger le site Couscous Babel contre le clickjacking (empêcher que notre site soit lui-même mis en iframe par un tiers).

#### Directives CSP Cibles dans `middleware.ts` :
```typescript
const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'self' https://www.openstreetmap.org https://maps.google.com https://www.google.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  `connect-src 'self' https://*.tile.openstreetmap.org https://nominatim.openstreetmap.org${isDevelopment ? " ws: wss:" : ""}`,
  "object-src 'none'"
];
```

### 3.2 Garanties de Sécurité (Contrôle `web-reviewer` — `t_map_fix_3`)
- **Pas de joker permissif (`*` ou `https:`) dans `frame-src` :** Seules les 3 origines cartographiques (`https://www.openstreetmap.org`, `https://maps.google.com`, `https://www.google.com`) et `'self'` sont autorisées.
- **Protection Clickjacking intacte :** `frame-ancestors 'none'` et `X-Frame-Options: DENY` restent strictement actifs.
- **Isolation d'iframe (si activée) :** Attributs `sandbox="allow-scripts allow-same-origin allow-popups"`, `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`.

---

## 4. Contrats de Données & Coordonnées Géographiques (`lib/contracts/location-map.ts`)

### 4.1 Source de Vérité Géographique
Les coordonnées GPS officielles du restaurant (déjà présentes dans `lib/seo/schema-generators.ts` pour le JSON-LD `Restaurant`) sont normalisées comme source unique de vérité :

- **Établissement :** Couscous Babel
- **Adresse :** `671 Avenue Jean Moulin, 82000 Montauban`
- **Latitude :** `44.028637`
- **Longitude :** `1.368609`
- **Zoom par défaut :** `15` (plage interactive : `13` à `18`)
- **Bounding Box OpenStreetMap (`bbox`) :** `1.358609,44.021637,1.378609,44.035637`
- **URL Embed OpenStreetMap officielle :**
  `https://www.openstreetmap.org/export/embed.html?bbox=1.358609%2C44.021637%2C1.378609%2C44.035637&layer=mapnik&marker=44.028637%2C1.368609`
- **URL Itinéraire Google Maps externe :**
  `https://www.google.com/maps/search/?api=1&query=671+Avenue+Jean+Moulin,+82000+Montauban`
- **URL OpenStreetMap externe :**
  `https://www.openstreetmap.org/?mlat=44.028637&mlon=1.368609#map=16/44.028637/1.368609`

### 4.2 Interface TypeScript (`LocationBlockProps`)
Le composant `LocationBlock` dans `components/ui/LocationBlock.tsx` conserve une rétrocompatibilité totale avec son appel actuel dans `app/[locale]/contact/page.tsx` tout en acceptant la `locale` optionnelle (défaut : `"fr"`) :

```typescript
import type { Locale } from "@/lib/i18n/config";

export interface LocationBlockProps {
  title: string;
  buttonLabel: string;
  locale?: Locale;
}
```

---

## 5. Architecture du Composant `LocationBlock.tsx` & Carte Interactive

### 5.1 Structure Visuelle & Fonctionnelle
Le bloc `LocationBlock.tsx` s'articule en 2 colonnes sur desktop (`lg:grid-cols-[1fr_1.2fr]`) et 1 colonne empilée sur mobile :

1. **Colonne Informations & Actions Rapides (Gauche) :**
   - **Kicker haute visibilité (Contrat de contraste existant) :**
     `<p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">` (Ratio > 7:1 AAA sur `dark-shell`, exigé par `tests/ui-contrast-visual-finishes.test.mjs`).
   - **Titre H3 :** `{title}` (`text-2xl font-semibold text-sand md:text-3xl`).
   - **Description Adresse & Parking :** Texte multilingue (FR / EN / AR) mentionnant `businessInfo.address`, l'accès rapide et le stationnement gratuit à proximité immédiate.
   - **Badges pratiques :**
     * Badge *"Parking gratuit à proximité"* (`Free parking nearby` / `موقف سيارات مجاني قريب`).
     * Badge *"Retrait express commandes chaudes"* (`Express hot pickup` / `استلام سريع للطلبات الساخنة`).
     * Coordonnées GPS affichées avec bouton *"Copier l'adresse"* (feedback visuel `"Adresse copiée !"` avec `aria-live="polite"`).
   - **Boutons d'action (CTAs) :**
     * `<CTAButton href={businessInfo.mapUrl} label={buttonLabel} external locale={locale} />`
     * `<CTAButton href={businessInfo.callHref} label={businessInfo.phone} variant="secondary" locale={locale} />`

2. **Colonne Carte Interactive Sans Erreur de Frame (Droite) :**
   - **Conteneur :** `rounded-2xl border border-gold/35 bg-[#14100D] min-h-[280px] sm:h-80 w-full relative overflow-hidden`.
   - **Mode 1 (Défaut — `"vector"` : Plan Interactif Stylisé Couscous Babel / OSM) :**
     * Rendu vectoriel SVG/Canvas interactif haute définition aux couleurs du Design System (fond sombre ambré/encre `#14100D`, axes routiers `Avenue Jean Moulin / D820`, `A20 Sortie 60`, `Centre Montauban`, rivière Tarn, espaces verts, grille topographique).
     * **Interactivité fluide côté client :**
       - Contrôles de zoom accessibles au clavier et au toucher : Zoom In (`+`), Zoom Out (`-`), Réinitialiser la vue (`15x` — Centrer sur Couscous Babel).
       - Sélection de calque / mode : Bascule entre **Plan Interactif** (instantané, 0 requête externe, 0 erreur de frame) et **Carte OpenStreetMap Live** (avec fallback automatique instantané en cas de blocage réseau).
       - **Marqueur (Pin) interactif Couscous Babel** au centre (`44.028637, 1.368609`) avec anneau de pulsation doré (`bg-gold text-ink`), ouvrant/fermant au clic une fiche d'aperçu (*Popover Card*) avec horaires, adresse et lien direct d'itinéraire.
   - **Barre d'état inférieure de la carte :**
     * Affiche les coordonnées `44.0286° N, 1.3686° E • Montauban (82000)` et un lien direct vers OpenStreetMap / Google Maps.

### 5.2 Accessibilité (WCAG 2.1 AA) & Support RTL
- **Rôle sémantique :** Le conteneur de carte porte `role="region"` et un `aria-label` explicite traduit selon la locale (ex: `"Carte interactive de localisation Couscous Babel Montauban"`).
- **Focus clavier (WCAG 2.4.7) :** Tous les boutons de contrôle de la carte (`Zoom +`, `Zoom -`, `Recenter`, `Copier l'adresse`, `Mode Carte`) intègrent `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`.
- **Support `prefers-reduced-motion` :** Les animations de zoom et de pulsation du marqueur respectent les préférences système de réduction de mouvement.
- **Compatibilité RTL (`/ar/contact`) :** Alignement logique et structure résiliente en mode `dir="rtl"`.

---

## 6. Critères d'Acceptation (Definition of Done)

### 6.1 Pour le Développeur (`web-dev` — `t_map_fix_2`)
- [ ] **AC-MAP-1 (Éradication `sub-frame-error`) :** `LocationBlock.tsx` ne charge plus l'URL legacy bloquée `https://maps.google.com/maps?...&output=embed` au rendu initial. Aucun `sub-frame-error` ni violation CSP n'apparaît dans la console navigateur ou DevTools Issues.
- [ ] **AC-MAP-2 (Interactivité & UX Carte) :** La carte propose des contrôles interactifs fonctionnels (Zoom `+`/`-`, recentrage sur le restaurant, pin interactif avec infobulle `671 Avenue Jean Moulin, 82000 Montauban`, copie de l'adresse en 1 clic, et lien d'itinéraire externe).
- [ ] **AC-MAP-3 (Contrat de Contraste Préservé) :** Le kicker conserve exactement la classe `text-xs font-bold uppercase tracking-[0.2em] text-amber-300` pour valider `tests/ui-contrast-visual-finishes.test.mjs`.
- [ ] **AC-MAP-4 (Internationalisation FR / EN / AR) :** `app/[locale]/contact/page.tsx` transmet `locale={locale}` à `<LocationBlock />` et les textes de `LocationBlock` s'adaptent aux 3 langues.

### 6.2 Pour le Reviewer Sécurité (`web-reviewer` — `t_map_fix_3`)
- [ ] **AC-CSP-1 (Directives `frame-src` et `connect-src`) :** `middleware.ts` déclare explicitement `frame-src 'self' https://www.openstreetmap.org https://maps.google.com https://www.google.com` et `connect-src` mis à jour.
- [ ] **AC-CSP-2 (Maintien du durcissement global) :** `frame-ancestors 'none'`, `X-Frame-Options: DENY` et `object-src 'none'` demeurent intacts.

### 6.3 Pour le Testeur QA (`web-tester` — `t_map_fix_4`)
- [ ] **AC-TEST-1 (Tests unitaires & contrats) :** La suite `tests/location-map-architecture.test.mjs` et l'ensemble des tests `npm test` passent à 100%.
- [ ] **AC-TEST-2 (Responsive Desktop & Mobile) :** Aucun débordement horizontal (`overflow-x`) sur viewport mobile 375px et desktop 1440px sur `/fr/contact`, `/en/contact` et `/ar/contact`.

### 6.4 Pour le DevOps (`web-devops` — `t_map_fix_5`)
- [ ] **AC-OPS-1 (Protocole Anti-502) :** Exécution séquentielle `npx tsc --noEmit` $\to$ `npm test` $\to$ `npm run build` $\to$ restart `site-couscous.service` $\to$ vérification HTTP 200 et en-tête `Content-Security-Policy` actif sur `/fr/contact`.
