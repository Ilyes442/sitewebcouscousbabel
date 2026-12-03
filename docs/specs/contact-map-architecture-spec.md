# 📐 Spécification Architecturale & Diagnostic Technique : Résolution du `sub-frame-error` sur `LocationBlock.tsx` et Intégration OpenStreetMap

**Projet :** Couscous Babel (`/var/www/repos/sitewebcouscousbabel`)  
**Statut :** Validé — Mode OpenStreetMap uniquement (conforme CSP)

---

## 1. Diagnostic Technique du `sub-frame-error` (Historique)

### 1.1 Cause Racine #1 — Blocage par la Content Security Policy (`middleware.ts`)
- Historiquement, l'en-tête `Content-Security-Policy` dans `middleware.ts` définissait `default-src 'self'` sans directive `frame-src`.
- Conformément au standard W3C CSP Level 3, en l'absence de `frame-src`, le navigateur appliquait le fallback `default-src 'self'`, bloquant toute `<iframe>` externe avec une erreur `sub-frame-error`.

### 1.2 Cause Racine #2 — Fragilité de l'endpoint legacy Google Maps `output=embed`
- L'ancienne implémentation chargeait `https://maps.google.com/maps?...&output=embed`, un endpoint legacy dépendant de cookies tiers Google et sujet aux blocages anti-pistage.

---

## 2. Décision Architecturale : OpenStreetMap uniquement + CSP Durcie

Conformément à la demande produit (**conserver uniquement OpenStreetMap** et supprimer toute version schématique/vectorielle intermédiaire) ainsi qu'aux exigences **0 nouvelle dépendance npm** et **conformité RGPD (aucun cookie tiers publicitaire)** :

1. **Affichage direct de la carte OpenStreetMap (`export/embed.html`) :** `LocationBlock.tsx` affiche directement l'iframe officielle OpenStreetMap centrée sur le `671 Avenue Jean Moulin, 82000 Montauban` (`44.028637, 1.368609`), avec ses contrôles natifs de zoom et déplacement.
2. **Sécurité CSP (`middleware.ts`) :** La directive `frame-src` autorise explicitement `https://www.openstreetmap.org` et `connect-src` autorise `https://*.tile.openstreetmap.org` et `https://nominatim.openstreetmap.org`, tout en conservant `frame-ancestors 'none'`, `X-Frame-Options: DENY` et `object-src 'none'`.
3. **Isolation de l'iframe :** Attributs `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`, `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`.
4. **Actions rapides & Accessibilité :** Copie d'adresse en 1 clic (`aria-live="polite"`), coordonnées GPS affichées, lien externe direct vers OpenStreetMap et bouton d'itinéraire / appel téléphonique, traduits en FR, EN et AR (support RTL).

---

## 3. En-têtes de Sécurité HTTP (`middleware.ts`)

```typescript
const cspDirectives = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'self' https://www.openstreetmap.org",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  `connect-src 'self' https://*.tile.openstreetmap.org https://nominatim.openstreetmap.org${isDevelopment ? " ws: wss:" : ""}`,
  "object-src 'none'"
];
```

---

## 4. Contrats de Données & Coordonnées Géographiques (`lib/contracts/location-map.ts`)

### 4.1 Source de Vérité Géographique
Les coordonnées GPS officielles de Couscous Babel (alignées avec `lib/seo/schema-generators.ts`) sont centralisées dans `COUSCOUS_BABEL_LOCATION` :

- **Établissement :** Couscous Babel
- **Adresse :** `671 Avenue Jean Moulin, 82000 Montauban`
- **Latitude :** `44.028637`
- **Longitude :** `1.368609`
- **Bounding Box OpenStreetMap (`bbox`) :** `1.358609,44.021637,1.378609,44.035637`
- **URL Embed OpenStreetMap officielle :**
  `https://www.openstreetmap.org/export/embed.html?bbox=1.358609%2C44.021637%2C1.378609%2C44.035637&layer=mapnik&marker=44.028637%2C1.368609`
- **URL OpenStreetMap externe :**
  `https://www.openstreetmap.org/?mlat=44.028637&mlon=1.368609#map=16/44.028637/1.368609`
- **URL Itinéraire externe :**
  `https://www.google.com/maps/search/?api=1&query=671+Avenue+Jean+Moulin,+82000+Montauban`

### 4.2 Interface TypeScript (`LocationBlockProps`)
```typescript
import type { Locale } from "@/lib/i18n/config";

export interface LocationBlockProps {
  title: string;
  buttonLabel: string;
  locale?: Locale;
}
```

---

## 5. Architecture du Composant `LocationBlock.tsx`

- **Grille responsive :** 2 colonnes sur desktop (`lg:grid-cols-[1fr_1.25fr]`) et 1 colonne empilée sur mobile (`375px+` sans débordement horizontal grâce à `flex-wrap`).
- **Colonne Informations & Accès (Gauche) :**
  - Kicker WCAG AAA (`text-xs font-bold uppercase tracking-[0.2em] text-amber-300`).
  - Titre `{title}`, description localisée, badges stationnement / retrait rapide.
  - Adresse avec bouton de copie en 1 clic (`aria-live="polite"`).
  - CTAs Itinéraire et Appel direct.
- **Colonne Carte OpenStreetMap (Droite) :**
  - Conteneur `role="region"` avec `aria-label` traduit (`FR` / `EN` / `AR`), hauteur responsive `min-h-[380px] sm:h-[400px] w-full` (avec zone carte `min-h-[260px]` pour éviter l'écrasement sur mobile `375px`).
  - Bandeau supérieur affichant l'adresse (`dir="ltr"` pour l'intégrité RTL) et la source `OpenStreetMap` (sans bouton de bascule vers un autre mode de carte).
  - Iframe OpenStreetMap officielle avec `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`, `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`.
  - Barre inférieure affichant les coordonnées GPS (`44.0286° N, 1.3686° E`, `dir="ltr"`) et le lien direct « Ouvrir sur OpenStreetMap ».
