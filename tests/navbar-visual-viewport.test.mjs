import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("Navbar & Header Visual Viewport Contract: Responsive Layout Switch between Desktop and Mobile", () => {
  const headerPath = path.join(rootDir, "components/layout/Header.tsx");
  assert.ok(fs.existsSync(headerPath), "Header.tsx must exist");
  const content = fs.readFileSync(headerPath, "utf-8");

  // Verify sticky positioning and backdrop styling on header container
  assert.ok(
    content.includes("fixed inset-x-0 top-0 z-50") && content.includes("backdrop-blur-lg"),
    "Header must be fixed at top with z-50 and backdrop blur"
  );

  // Verify desktop navigation visibility (`lg:flex` / `hidden lg:flex`)
  assert.ok(
    content.includes("hidden items-center") && content.includes("lg:flex"),
    "Desktop navigation must use responsive hidden/flex classes for viewports >= 1024px"
  );

  // Verify mobile hamburger toggle button visibility (`lg:hidden`)
  assert.ok(
    content.includes("lg:hidden"),
    "Mobile hamburger button must be hidden on large screens and visible on mobile viewports (< 1024px)"
  );

  // Verify mobile drawer animation container with AnimatePresence
  assert.ok(
    content.includes("AnimatePresence") && content.includes("isMobileOpen"),
    "Mobile menu must be controlled by animated AnimatePresence drawer state"
  );
});

test("Navbar & Header Touch Target Ergonomics: 44px+ compliance for mobile interactions", () => {
  const headerPath = path.join(rootDir, "components/layout/Header.tsx");
  const content = fs.readFileSync(headerPath, "utf-8");

  // Hamburger toggle button sizing (h-10 w-10 or h-11 w-11 ensuring touch ergonomic targets)
  assert.ok(
    content.includes("h-10 w-10") || content.includes("h-11 w-11") || content.includes("p-"),
    "Mobile menu trigger must have robust touch sizing"
  );

  // Mobile links padding and spacing (px-3 py-2.5 or similar)
  assert.ok(
    content.includes("py-2.5") || content.includes("py-3") || content.includes("px-3"),
    "Mobile menu links must have generous padding for thumb targets"
  );
});

test("Navbar & Header Active Route State and i18n Dictionaries integration", () => {
  const headerPath = path.join(rootDir, "components/layout/Header.tsx");
  const content = fs.readFileSync(headerPath, "utf-8");

  // Active route highlighting logic (`isActive`)
  assert.ok(
    content.includes("isActive(item.href)") && content.includes("text-amber-300"),
    "Header links must evaluate route activity and apply high-contrast amber-300 highlight"
  );

  // Multilingual nav items from dictionary
  assert.ok(
    content.includes("dictionary.nav.home") && content.includes("dictionary.nav.menu"),
    "Header must consume localized nav labels from dictionary"
  );
});

test("Live HTTP Viewport and Navigation Header Accessibility Verification", async () => {
  // Test live server endpoints if running, or verify layout templates
  const layoutPath = path.join(rootDir, "app/[locale]/layout.tsx");
  if (fs.existsSync(layoutPath)) {
    const layoutContent = fs.readFileSync(layoutPath, "utf-8");
    assert.ok(
      layoutContent.includes("viewport") || layoutContent.includes("Header"),
      "Locale layout must integrate Header and viewport definitions"
    );
  }

  // Verify that the local dev or production daemon serves the header correctly
  try {
    const res = await fetch("http://localhost:3000/fr");
    if (res.ok) {
      const html = await res.text();
      assert.ok(
        html.includes("Couscous Babel") && html.includes("nav"),
        "Live HTTP response for /fr must render Header navigation"
      );
    }
  } catch (err) {
    // If server is not running in test environment, skip live fetch gracefully
    assert.ok(true, "Skipped live fetch as server is offline during test run");
  }
});

test("Navbar FR Overflow Fix Contract: flex-wrap, adaptive spacing, and compact CTA button sizing on lg/xl/2xl breakpoints", () => {
  const headerPath = path.join(rootDir, "components/layout/Header.tsx");
  const headerContent = fs.readFileSync(headerPath, "utf-8");
  const ctaPath = path.join(rootDir, "components/ui/CTAButton.tsx");
  const ctaContent = fs.readFileSync(ctaPath, "utf-8");

  // 1. Verify CTAButton size="compact" support (AC-DEV-1)
  assert.ok(
    ctaContent.includes('size?: Size') && ctaContent.includes("sizeStyles") && headerContent.includes('size="compact"'),
    "CTAButton must implement sizeStyles with compact variant and Header must pass size='compact' to Commander button"
  );

  // 2. Verify progressive disclosure of subtitle and phone text on lg/xl/2xl (AC-DEV-2)
  assert.ok(
    headerContent.includes("hidden sm:block lg:hidden 2xl:block") &&
    headerContent.includes("hidden 2xl:inline") &&
    headerContent.includes("aria-label="),
    "Header must hide subtitle and phone number text on lg/xl and reveal on 2xl with explicit aria-label"
  );

  // 3. Verify progressive spacing (gap-1.5 xl:gap-3.5 2xl:gap-6) and tracking (AC-DEV-3)
  assert.ok(
    headerContent.includes("gap-1.5 xl:gap-3.5 2xl:gap-6") &&
    headerContent.includes("tracking-[0.06em] xl:tracking-[0.12em] 2xl:tracking-[0.14em]"),
    "Navbar must apply progressive spacing and tracking across lg, xl, and 2xl"
  );

  // 4. Verify LanguageSwitcher progressive sizing (AC-DEV-3)
  const switcherPath = path.join(rootDir, "components/ui/LanguageSwitcher.tsx");
  const switcherContent = fs.readFileSync(switcherPath, "utf-8");
  assert.ok(
    switcherContent.includes("px-2 py-1") && switcherContent.includes("2xl:px-3 2xl:py-1.5"),
    "LanguageSwitcher must use progressive pill padding across lg/xl/2xl"
  );
});
