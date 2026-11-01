import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(process.cwd());

test("A11y Contract: Footer interactive links declare high-contrast focus-visible rings", () => {
  const footerFile = fs.readFileSync(path.join(rootDir, "components/layout/Footer.tsx"), "utf-8");

  // Secondary nav links in Footer
  assert.ok(
    footerFile.includes("focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"),
    "Footer nav links must include amber-400 focus-visible ring with ink offset"
  );

  // Phone and email links in Footer
  assert.ok(
    footerFile.includes("businessInfo.callHref") &&
    footerFile.includes("focus-visible:ring-amber-400"),
    "Footer contact telephone must have focus-visible styling"
  );
  assert.ok(
    footerFile.includes("businessInfo.emailHref") &&
    footerFile.includes("focus-visible:ring-amber-400"),
    "Footer contact email must have focus-visible styling"
  );

  // Legal / RGPD link in Footer
  assert.ok(
    footerFile.includes("href={`/${locale}/legal`}") &&
    footerFile.includes("focus-visible:ring-amber-400"),
    "Footer legal link must have focus-visible styling"
  );
});

test("A11y Contract: Header links and interactive elements declare focus-visible rings", () => {
  const headerFile = fs.readFileSync(path.join(rootDir, "components/layout/Header.tsx"), "utf-8");

  // Logo Link
  assert.ok(
    headerFile.includes("focus-visible:ring-amber-400"),
    "Header brand logo link must have focus-visible styling"
  );

  // Nav Links
  assert.ok(
    headerFile.includes("navItems.map") &&
    headerFile.includes("focus-visible:ring-amber-400"),
    "Header nav links must have focus-visible styling"
  );

  // Mobile menu toggle
  assert.ok(
    headerFile.includes("aria-label=\"Toggle menu\"") &&
    headerFile.includes("focus-visible:ring-amber-400"),
    "Mobile menu toggle must have focus-visible styling"
  );
});

test("A11y Contract: CTAButton component declares accessible focus-visible rings", () => {
  const ctaFile = fs.readFileSync(path.join(rootDir, "components/ui/CTAButton.tsx"), "utf-8");

  assert.ok(
    ctaFile.includes("focus-visible:ring-amber-400"),
    "CTAButton variants must include amber-400 focus-visible ring"
  );
  assert.ok(
    ctaFile.includes("focus-visible:ring-offset-2"),
    "CTAButton must include focus ring offset for visual separation"
  );
});

test("A11y Contract: Global CSS defines keyboard focus-visible baseline", () => {
  const cssFile = fs.readFileSync(path.join(rootDir, "app/globals.css"), "utf-8");

  assert.ok(
    cssFile.includes("a:focus-visible") && cssFile.includes("button:focus-visible"),
    "globals.css must define base :focus-visible rules for interactive elements"
  );
  assert.ok(
    cssFile.includes("outline: 2px solid"),
    "globals.css base :focus-visible must provide at least 2px solid outline"
  );
});
