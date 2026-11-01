import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const jitiFactory = (await import("jiti")).default;
const jiti = jitiFactory(import.meta.url, { alias: { "@": rootDir } });

const {
  TUNNEL_STEPS,
  computeTunnelStepStates
} = jiti("../lib/contracts/tunnel.ts");

// ============================================================================
// 1. TUNNEL STEPS DATA INTEGRITY & LOCALIZATION CONTRACT
// ============================================================================

test("Tunnel Steps Contract: Exactly 3 progressive steps defined with strict sequencing", () => {
  assert.equal(TUNNEL_STEPS.length, 3, "Tunnel must consist of exactly 3 sequential stages");
  assert.deepEqual(
    TUNNEL_STEPS.map((s) => s.id),
    [1, 2, 3],
    "Step IDs must be strictly sequenced 1, 2, 3"
  );
  assert.deepEqual(
    TUNNEL_STEPS.map((s) => s.number),
    [1, 2, 3],
    "Step numbers must be 1, 2, 3"
  );
});

test("Tunnel Steps Localization: Comprehensive translations for fr, en, and ar", () => {
  const supportedLocales = ["fr", "en", "ar"];

  for (const step of TUNNEL_STEPS) {
    for (const locale of supportedLocales) {
      assert.ok(
        step.label[locale] && step.label[locale].trim().length > 0,
        `Step ${step.id} missing label for locale '${locale}'`
      );
      assert.ok(
        step.shortLabel[locale] && step.shortLabel[locale].trim().length > 0,
        `Step ${step.id} missing shortLabel for locale '${locale}'`
      );
      assert.ok(
        step.description[locale] && step.description[locale].trim().length > 0,
        `Step ${step.id} missing description for locale '${locale}'`
      );
    }
  }

  // Canonical French step labels
  assert.equal(TUNNEL_STEPS[0].label.fr, "Sélection gourmande");
  assert.equal(TUNNEL_STEPS[1].label.fr, "Table & Horaires");
  assert.equal(TUNNEL_STEPS[2].label.fr, "Confirmation");

  // Canonical English step labels
  assert.equal(TUNNEL_STEPS[0].label.en, "Gourmet Selection");
  assert.equal(TUNNEL_STEPS[1].label.en, "Table & Time");
  assert.equal(TUNNEL_STEPS[2].label.en, "Confirmation");

  // Canonical Arabic step labels
  assert.equal(TUNNEL_STEPS[0].label.ar, "اختيار الأطباق");
  assert.equal(TUNNEL_STEPS[1].label.ar, "الطاولة والموعد");
  assert.equal(TUNNEL_STEPS[2].label.ar, "تأكيد الحجز");
});

// ============================================================================
// 2. STATE MACHINE COMPUTATION TRANSITIONS
// ============================================================================

test("computeTunnelStepStates: Step 1 active (Tray on Menu)", () => {
  const states = computeTunnelStepStates(1, "fr");
  assert.equal(states.length, 3);

  // Step 1: Current
  assert.equal(states[0].status, "current");
  assert.equal(states[0].isCurrent, true);
  assert.equal(states[0].isCompleted, false);

  // Step 2: Upcoming
  assert.equal(states[1].status, "upcoming");
  assert.equal(states[1].isCurrent, false);
  assert.equal(states[1].isCompleted, false);

  // Step 3: Upcoming
  assert.equal(states[2].status, "upcoming");
  assert.equal(states[2].isCurrent, false);
  assert.equal(states[2].isCompleted, false);
});

test("computeTunnelStepStates: Step 2 active (Reservation Form Open)", () => {
  const states = computeTunnelStepStates(2, "fr");
  assert.equal(states.length, 3);

  // Step 1: Completed
  assert.equal(states[0].status, "completed");
  assert.equal(states[0].isCurrent, false);
  assert.equal(states[0].isCompleted, true);

  // Step 2: Current
  assert.equal(states[1].status, "current");
  assert.equal(states[1].isCurrent, true);
  assert.equal(states[1].isCompleted, false);

  // Step 3: Upcoming
  assert.equal(states[2].status, "upcoming");
  assert.equal(states[2].isCurrent, false);
  assert.equal(states[2].isCompleted, false);
});

test("computeTunnelStepStates: Step 3 active (Reservation Confirmed)", () => {
  const states = computeTunnelStepStates(3, "fr");
  assert.equal(states.length, 3);

  // Step 1: Completed
  assert.equal(states[0].status, "completed");
  assert.equal(states[0].isCompleted, true);

  // Step 2: Completed
  assert.equal(states[1].status, "completed");
  assert.equal(states[1].isCompleted, true);

  // Step 3: Current
  assert.equal(states[2].status, "current");
  assert.equal(states[2].isCurrent, true);
  assert.equal(states[2].isCompleted, false);
});

// ============================================================================
// 3. ARCHITECTURAL SPECIFICATION ARTIFACT & ZERO-DEPENDENCY CONSTRAINTS
// ============================================================================

test("Architectural Spec Artifact: ux-stepper-tunnel-reservation-spec.md exists and is complete", () => {
  const specPath = path.join(rootDir, "docs/specs/ux-stepper-tunnel-reservation-spec.md");
  assert.ok(fs.existsSync(specPath), "Spec file must exist at docs/specs/ux-stepper-tunnel-reservation-spec.md");

  const specContent = fs.readFileSync(specPath, "utf-8");
  assert.ok(specContent.includes("rapport-equipe-web-critique.md"), "Must cite the critique report context");
  assert.ok(specContent.includes("Sélection gourmande"), "Must specify Step 1");
  assert.ok(specContent.includes("Table & Horaires"), "Must specify Step 2");
  assert.ok(specContent.includes("Confirmation"), "Must specify Step 3");
  assert.ok(specContent.includes('aria-current="step"'), "Must specify WAI-ARIA aria-current rule");
  assert.ok(specContent.includes("Critères d'Acceptation"), "Must include acceptance criteria for definition of done");
});

test("Zero-Dependency Constraint: No external stepper packages introduced in package.json", () => {
  const pkgPath = path.join(rootDir, "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

  const forbiddenPackages = [
    "react-stepzilla",
    "react-stepper",
    "react-steps",
    "antd",
    "@mui/material"
  ];

  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies
  };

  for (const forbidden of forbiddenPackages) {
    assert.equal(
      forbidden in allDeps,
      false,
      `Forbidden external dependency ${forbidden} must not be present`
    );
  }
});

// ============================================================================
// 4. UI IMPLEMENTATION & ACCESSIBILITY INTEGRATION TESTS
// ============================================================================

test("MenuInteractiveView Wishlist Tray: Integrates Step 1 badge, micro-progress dots, and Step 2 CTA transition", () => {
  const compPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const compContent = fs.readFileSync(compPath, "utf-8");

  // Contract: Imports tunnel helpers
  assert.ok(
    compContent.includes("computeTunnelStepStates"),
    "MenuInteractiveView must import computeTunnelStepStates from tunnel contracts"
  );

  // Contract: Step 1 badge in floating tray
  assert.ok(
    compContent.includes("trayStepBadge"),
    "Floating tray must render localized step badge"
  );
  assert.ok(
    compContent.includes("animate-pulse"),
    "Step badge indicator must declare lively pulse animation"
  );

  // Contract: Connected micro-progress pastilles with 3 steps
  assert.ok(
    compContent.includes('title={tunnelStepStates[0].label}'),
    "Micro-progress must display Step 1 pastille"
  );
  assert.ok(
    compContent.includes('title={tunnelStepStates[1].label}'),
    "Micro-progress must display Step 2 pastille"
  );
  assert.ok(
    compContent.includes('title={tunnelStepStates[2].label}'),
    "Micro-progress must display Step 3 pastille"
  );

  // Contract: CTA with Step 2 navigation hint and RTL-aware chevrons
  assert.ok(
    compContent.includes("trayNextStepHint"),
    "CTA must indicate progression towards Step 2 (Table & Horaires)"
  );
  assert.ok(
    compContent.includes("ChevronRight") && compContent.includes("ChevronLeft"),
    "CTA must provide dynamic chevrons respecting RTL direction"
  );
});

test("ReservationModal Stepper: Integrates accessible nav, step items, and stateful transitions", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalContent = fs.readFileSync(modalPath, "utf-8");

  // Contract: Imports and uses computeTunnelStepStates
  assert.ok(
    modalContent.includes("computeTunnelStepStates"),
    "ReservationModal must import and execute computeTunnelStepStates"
  );

  // Contract: WAI-ARIA Semantic Structure
  assert.ok(
    modalContent.includes('<nav') && modalContent.includes('className="reservation-stepper'),
    "Must wrap stepper in semantic <nav> landmark with .reservation-stepper"
  );
  assert.ok(
    modalContent.includes('<ol') && modalContent.includes('role="list"'),
    "Must wrap steps in ordered list <ol role='list'>"
  );
  assert.ok(
    modalContent.includes('aria-current={isCurrent ? "step" : undefined}'),
    "Active step must be marked with aria-current='step'"
  );
  assert.ok(
    modalContent.includes('sr-only'),
    "Screen reader contextual announcements must be present via sr-only"
  );
  assert.ok(
    modalContent.includes('aria-hidden="true"'),
    "Visual badges and separators must declare aria-hidden='true'"
  );

  // Contract: Dual invocation in form mode (currentStep=2) and success mode (currentStep=3)
  assert.ok(
    modalContent.includes("currentStep={2}"),
    "Reservation form screen must instantiate TunnelStepper with currentStep=2"
  );
  assert.ok(
    modalContent.includes("currentStep={3}"),
    "Reservation success screen must instantiate TunnelStepper with currentStep=3"
  );

  // Contract: Mobile-first responsive labels
  assert.ok(
    modalContent.includes("sm:hidden") && modalContent.includes("hidden sm:inline"),
    "Must toggle shortLabel on mobile and full label on larger screens"
  );
});

test("WCAG 2.1 AA & Contrast Standards: Stepper tokens enforce high-contrast palette", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalContent = fs.readFileSync(modalPath, "utf-8");
  const menuPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const menuContent = fs.readFileSync(menuPath, "utf-8");

  // Active step contrast (text-amber-300: 12.4:1 ratio on #120F0D)
  assert.ok(
    modalContent.includes("text-amber-300 font-bold"),
    "Active step label must use high-contrast text-amber-300 font-bold"
  );
  assert.ok(
    menuContent.includes("text-amber-300"),
    "Menu tray step badge must use high-contrast text-amber-300"
  );

  // Completed step contrast (text-emerald-400: 9.8:1 ratio on #120F0D)
  assert.ok(
    modalContent.includes("text-emerald-400"),
    "Completed step label and badge must use accessible text-emerald-400"
  );

  // Directional RTL awareness
  assert.ok(
    modalContent.includes('dir={isRtl ? "rtl" : "ltr"}'),
    "ReservationModal must maintain dir attribute for full RTL alignment"
  );
});
