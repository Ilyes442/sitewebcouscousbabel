import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const jiti = require("jiti");
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const loadTs = jiti(rootDir, { alias: { "@": rootDir } });

// 1. Static Architecture and Client Boundary Audit
test("ReservationModal static architecture: strictly dynamic import of canvas-confetti", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalContent = fs.readFileSync(modalPath, "utf-8");

  // Must have 'use client'
  assert.ok(
    modalContent.startsWith('"use client"') || modalContent.startsWith("'use client'"),
    "ReservationModal must be declared as a client island with 'use client'"
  );

  // Must NOT have static import of canvas-confetti
  const staticImportRegex = /import\s+.*\s+from\s+["']canvas-confetti["']/;
  assert.equal(
    staticImportRegex.test(modalContent),
    false,
    "canvas-confetti must NEVER be statically imported at module root"
  );

  // Must have dynamic import of canvas-confetti
  assert.ok(
    modalContent.includes('import("canvas-confetti")'),
    "canvas-confetti must be imported dynamically à la demande"
  );

  // Must check prefers-reduced-motion
  assert.ok(
    modalContent.includes("prefers-reduced-motion"),
    "Animation trigger must check user prefers-reduced-motion setting"
  );
});

test("ReservationModal WAI-ARIA and accessibility attributes check", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalContent = fs.readFileSync(modalPath, "utf-8");

  // Dialog semantics
  assert.ok(modalContent.includes('role="dialog"'), "Must include role='dialog'");
  assert.ok(modalContent.includes('aria-modal="true"'), "Must include aria-modal='true'");
  assert.ok(
    modalContent.includes('aria-labelledby="reservation-modal-title"'),
    "Must reference reservation-modal-title"
  );
  assert.ok(
    modalContent.includes('id="reservation-modal-title"'),
    "Must include id='reservation-modal-title'"
  );
  assert.ok(
    modalContent.includes('aria-describedby="reservation-modal-desc"'),
    "Must include aria-describedby='reservation-modal-desc'"
  );
  assert.ok(
    modalContent.includes('dir={isRtl ? "rtl" : "ltr"}'),
    "Must adapt direction for RTL languages like Arabic"
  );
  assert.ok(
    modalContent.includes("onSuccess"),
    "Must accept and call onSuccess callback"
  );
});

// 2. Logic and Validation Audit
test("Reservation form validation logic", async () => {
  const jitiFactory = (await import("jiti")).default;
  const jiti = jitiFactory(import.meta.url, { alias: { "@": rootDir } });
  const {
    validateReservationForm,
    isValidPhone,
    isValidReservationDate,
    generateGoogleCalendarUrl,
    ALLOWED_TIME_SLOTS
  } = jiti("../components/reservation/reservation-validation.ts");

  const today = new Date().toISOString().split("T")[0];

  // Test phone validation
  assert.equal(isValidPhone("06 12 34 56 78"), true);
  assert.equal(isValidPhone("+33 6 12 34 56 78"), true);
  assert.equal(isValidPhone("0612345678"), true);
  assert.equal(isValidPhone("+33612345678"), true);
  assert.equal(isValidPhone("123"), false);
  assert.equal(isValidPhone("abcdef"), false);

  // Test date validation
  assert.equal(isValidReservationDate(today).valid, true);
  assert.equal(isValidReservationDate("2099-12-31").valid, true);
  assert.equal(isValidReservationDate("2020-01-01").valid, false);
  assert.equal(isValidReservationDate("2020-01-01").isPast, true);
  assert.equal(isValidReservationDate("invalid-date").valid, false);

  // Test valid complete form
  const validData = {
    guests: 2,
    date: today,
    time: "19:30",
    zone: "dining",
    name: "Karim Benzema",
    phone: "06 12 34 56 78",
    email: "karim@example.com",
    notes: "Table au calme"
  };

  const resultValid = validateReservationForm(validData, "fr");
  assert.equal(resultValid.isValid, true);
  assert.equal(Object.keys(resultValid.errors).length, 0);
  assert.equal(resultValid.sanitizedPhone, "0612345678");

  // Test invalid form (short name, invalid phone, past date, invalid email)
  const invalidData = {
    guests: 0,
    date: "2021-01-01",
    time: "04:00",
    zone: "dining",
    name: "K",
    phone: "000",
    email: "not-an-email"
  };

  const resultInvalid = validateReservationForm(invalidData, "fr");
  assert.equal(resultInvalid.isValid, false);
  assert.ok(resultInvalid.errors.name, "Name error must be present for <2 chars");
  assert.ok(resultInvalid.errors.phone, "Phone error must be present for invalid phone");
  assert.ok(resultInvalid.errors.date, "Date error must be present for past date");
  assert.ok(resultInvalid.errors.time, "Time error must be present for non-service hour");
  assert.ok(resultInvalid.errors.email, "Email error must be present for invalid email format");
  assert.ok(resultInvalid.errors.general, "General error message must be present");

  // Test Google Calendar URL generation
  const calUrl = generateGoogleCalendarUrl({
    guests: 4,
    date: today,
    time: "20:00",
    zone: "terrace",
    name: "Amina",
    phone: "0612345678",
    preselectedDish: "Couscous Royal",
    locale: "fr",
    createdAt: new Date().toISOString()
  });

  assert.ok(calUrl.startsWith("https://calendar.google.com/calendar/render"));
  assert.ok(calUrl.includes("D%C3%AEner%20chez%20Couscous%20Babel"));
  assert.ok(calUrl.includes("Montauban"));
});
