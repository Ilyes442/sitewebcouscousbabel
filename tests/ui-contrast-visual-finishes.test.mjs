import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(process.cwd());

// Helper: Calculate WCAG relative luminance and contrast ratio
function hexToRgb(hex) {
  const cleanHex = hex.replace("#", "");
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function getLuminance({ r, g, b }) {
  const a = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(hex1, hex2) {
  const lum1 = getLuminance(hexToRgb(hex1));
  const lum2 = getLuminance(hexToRgb(hex2));
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

test("WCAG Contrast Contract: Palette ratios satisfy WCAG AA and AAA standards", () => {
  const white = "#ffffff";
  const darkShellBg = "#14100D";
  const clay = "#784415";
  const amber300 = "#FCD34D";
  const amber50 = "#FFFBEB";
  const inkDark = "#120F0D";

  // Clay on light background must exceed WCAG AAA normal text (7:1)
  const clayOnWhiteRatio = getContrastRatio(clay, white);
  assert.ok(
    clayOnWhiteRatio >= 7.0,
    `Clay (#784415) on white must be >= 7:1 (got ${clayOnWhiteRatio.toFixed(2)})`
  );

  // Amber-300 on dark shell background must exceed WCAG AAA (7:1)
  const amberOnDarkRatio = getContrastRatio(amber300, darkShellBg);
  assert.ok(
    amberOnDarkRatio >= 7.0,
    `Amber-300 (#FCD34D) on dark shell (#14100D) must be >= 7:1 (got ${amberOnDarkRatio.toFixed(2)})`
  );

  // Amber-50 title on dark shell must exceed 12:1
  const amber50OnDarkRatio = getContrastRatio(amber50, darkShellBg);
  assert.ok(
    amber50OnDarkRatio >= 12.0,
    `Amber-50 (#FFFBEB) on dark shell must be >= 12:1 (got ${amber50OnDarkRatio.toFixed(2)})`
  );

  // Dark text on white must exceed 14:1
  const inkOnWhiteRatio = getContrastRatio(inkDark, white);
  assert.ok(
    inkOnWhiteRatio >= 14.0,
    `Ink dark (#120F0D) on white must be >= 14:1 (got ${inkOnWhiteRatio.toFixed(2)})`
  );
});

test("UI Component Contract: SectionTitle enforces high-contrast typography in both light and dark tones", () => {
  const file = fs.readFileSync(path.join(rootDir, "components/ui/SectionTitle.tsx"), "utf-8");

  // Kicker tone contrasts
  assert.ok(file.includes("text-amber-300 drop-shadow-sm"), "Light tone kicker must use high-contrast text-amber-300");
  assert.ok(file.includes("text-[#7A4B1A]"), "Dark tone kicker must use high-contrast text-[#7A4B1A]");

  // Title tone contrasts
  assert.ok(file.includes("text-amber-50"), "Light tone title must use text-amber-50");
  assert.ok(file.includes("text-[#120F0D]"), "Dark tone title must use text-[#120F0D]");

  // Subtitle tone contrasts
  assert.ok(file.includes("text-sand/95 font-medium"), "Light tone subtitle must use text-sand/95 font-medium");
  assert.ok(file.includes("text-[#2B231B] font-medium"), "Dark tone subtitle must use text-[#2B231B] font-medium");
});

test("UI Component Contract: Badge provides dark and light variants with WCAG compliance", () => {
  const file = fs.readFileSync(path.join(rootDir, "components/ui/Badge.tsx"), "utf-8");

  assert.ok(file.includes("variant?: \"dark\" | \"light\""), "Badge must declare dark and light variant prop");
  assert.ok(file.includes("text-amber-300"), "Dark variant must use text-amber-300 for photo overlay readability");
  assert.ok(file.includes("text-[#7A4B1A]"), "Light variant must use high-contrast text-[#7A4B1A]");
});

test("UI Component Contract: Footer replaces low-contrast gold on ink with high-contrast amber-300", () => {
  const file = fs.readFileSync(path.join(rootDir, "components/layout/Footer.tsx"), "utf-8");

  assert.ok(file.includes("text-2xl font-bold uppercase tracking-[0.16em] text-amber-300"), "Footer title must be text-amber-300 font-bold");
  assert.ok(file.includes("text-sm font-bold uppercase tracking-[0.2em] text-amber-300"), "Footer section labels must be text-amber-300 font-bold");
  assert.ok(file.includes("hover:text-amber-300"), "Footer interactive links must hover to amber-300");
});

test("UI Component Contract: LocationBlock banner kicker matches design system contrast", () => {
  const file = fs.readFileSync(path.join(rootDir, "components/ui/LocationBlock.tsx"), "utf-8");

  assert.ok(file.includes("text-xs font-bold uppercase tracking-[0.2em] text-amber-300"), "LocationBlock kicker must use text-amber-300");
});

test("UI Component Contract: Header navigation and mobile sticky actions maintain crisp contrast", () => {
  const headerFile = fs.readFileSync(path.join(rootDir, "components/layout/Header.tsx"), "utf-8");
  const mobileFile = fs.readFileSync(path.join(rootDir, "components/layout/MobileStickyActions.tsx"), "utf-8");

  assert.ok(headerFile.includes("text-amber-300 font-bold drop-shadow-sm"), "Active header nav item must use text-amber-300 font-bold");
  assert.ok(headerFile.includes("text-sand/90 hover:text-amber-300"), "Inactive nav links must hover to amber-300");
  assert.ok(mobileFile.includes("Phone className=\"h-4 w-4 text-amber-300"), "Mobile call icon must use text-amber-300");
  assert.ok(mobileFile.includes("UtensilsCrossed className=\"h-4 w-4 text-amber-300"), "Mobile menu icon must use text-amber-300");
});

test("UI Component Contract: MenuInteractiveView and ReservationModal visual polish and contrast", () => {
  const menuFile = fs.readFileSync(path.join(rootDir, "components/menu/MenuInteractiveView.tsx"), "utf-8");
  const modalFile = fs.readFileSync(path.join(rootDir, "components/reservation/ReservationModal.tsx"), "utf-8");

  // MenuInteractiveView contrasts
  assert.ok(menuFile.includes("text-amber-300/80"), "Search icon must be text-amber-300/80");
  assert.ok(menuFile.includes("text-amber-300 font-bold"), "Active filter tag must use text-amber-300 font-bold");
  assert.ok(menuFile.includes("text-xs font-bold uppercase tracking-wider text-amber-300"), "Tray title must be text-amber-300");

  // ReservationModal contrasts
  assert.ok(modalFile.includes("text-xs font-bold text-amber-300"), "Modal header tagline must be text-amber-300 font-bold");
  assert.ok(modalFile.includes("text-sand/80"), "Secondary text must use sand/80 for improved contrast over sand/60");
});
