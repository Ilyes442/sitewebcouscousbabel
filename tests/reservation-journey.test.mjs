import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const jitiFactory = (await import("jiti")).default;
const jiti = jitiFactory(import.meta.url, { alias: { "@": rootDir } });

const {
  validateReservationForm,
  normalizePhone,
  isValidPhone,
  isValidReservationDate,
  generateGoogleCalendarUrl,
  ALLOWED_TIME_SLOTS,
  VALIDATION_MESSAGES
} = jiti("../components/reservation/reservation-validation.ts");
const { RESERVATION_RULES } = jiti("../types/island-contracts.ts");

const getToday = () => new Date().toISOString().split("T")[0];
const getFutureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split("T")[0];
};
const getPastDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
};

test("Phone validation and sanitization matrix", () => {
  // Valid French mobile and international formats
  const validPhones = [
    "0612345678",
    "07 12 34 56 78",
    "06.12.34.56.78",
    "06-12-34-56-78",
    "+33 6 12 34 56 78",
    "+33612345678",
    "0033612345678",
    "05 63 12 34 56", // Montauban regional landline
    "+212 612345678", // Morocco international
    "+213 551234567", // Algeria international
    "+44 7911 123456"  // UK international
  ];

  for (const phone of validPhones) {
    assert.equal(isValidPhone(phone), true, `Phone '${phone}' should be valid`);
  }

  // Invalid phone numbers
  const invalidPhones = [
    "",
    "   ",
    "123",
    "06123",
    "abcdefghij",
    "06 12 34 56 XX",
    "++33612345678",
    "+33 00",
    "+0000000000000000000" // Exceeds 15 digits
  ];

  for (const phone of invalidPhones) {
    assert.equal(isValidPhone(phone), false, `Phone '${phone}' should be invalid`);
  }

  // Normalization removes spaces, dots and dashes
  assert.equal(normalizePhone(" 06 12 34 56 78 "), "0612345678");
  assert.equal(normalizePhone("06.12.34.56.78"), "0612345678");
  assert.equal(normalizePhone("06-12-34-56-78"), "0612345678");
  assert.equal(normalizePhone("+33 6-12.34 56 78"), "+33612345678");
});

test("Date validation matrix: past, present, future, and malformed inputs", () => {
  const today = getToday();
  const tomorrow = getFutureDate(1);
  const nextMonth = getFutureDate(30);
  const yesterday = getPastDate(1);
  const lastYear = getPastDate(365);

  // Present and future dates are valid
  assert.deepEqual(isValidReservationDate(today), { valid: true, isPast: false });
  assert.deepEqual(isValidReservationDate(tomorrow), { valid: true, isPast: false });
  assert.deepEqual(isValidReservationDate(nextMonth), { valid: true, isPast: false });

  // Past dates are detected and rejected with isPast: true
  assert.deepEqual(isValidReservationDate(yesterday), { valid: false, isPast: true });
  assert.deepEqual(isValidReservationDate(lastYear), { valid: false, isPast: true });

  // Malformed date strings are invalid without being marked as past
  assert.deepEqual(isValidReservationDate(""), { valid: false, isPast: false });
  assert.deepEqual(isValidReservationDate("not-a-date"), { valid: false, isPast: false });
  assert.deepEqual(isValidReservationDate("2026/12/31"), { valid: false, isPast: false });
  assert.deepEqual(isValidReservationDate("31-12-2026"), { valid: false, isPast: false });
});

test("Time slots contract: service hours vs closed hours", () => {
  // All 10 configured service slots must be valid
  assert.equal(ALLOWED_TIME_SLOTS.length, 10);
  for (const slot of ALLOWED_TIME_SLOTS) {
    const res = validateReservationForm({
      guests: 2,
      date: getToday(),
      time: slot,
      zone: "dining",
      name: "Jean Dupont",
      phone: "06 12 34 56 78"
    });
    assert.equal(res.isValid, true, `Slot '${slot}' must be accepted`);
  }

  // Off-hours slots must be rejected
  const offHours = ["08:00", "11:00", "14:00", "15:30", "17:00", "18:30", "22:00", "23:00", "02:00"];
  for (const slot of offHours) {
    const res = validateReservationForm({
      guests: 2,
      date: getToday(),
      time: slot,
      zone: "dining",
      name: "Jean Dupont",
      phone: "06 12 34 56 78"
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.time, `Slot '${slot}' outside service hours must trigger a time error`);
  }
});

test("Guest capacity limits: min 1, default 2, max 20", () => {
  assert.equal(RESERVATION_RULES.MIN_GUESTS, 1);
  assert.equal(RESERVATION_RULES.DEFAULT_GUESTS, 2);
  assert.equal(RESERVATION_RULES.MAX_GUESTS, 20);

  const baseForm = {
    date: getToday(),
    time: "19:30",
    zone: "dining",
    name: "Amina Alami",
    phone: "06 12 34 56 78"
  };

  // Valid boundaries
  assert.equal(validateReservationForm({ ...baseForm, guests: 1 }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, guests: 2 }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, guests: 10 }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, guests: 20 }).isValid, true);

  // Invalid boundaries (0, negative, over 20, non-number)
  assert.equal(validateReservationForm({ ...baseForm, guests: 0 }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, guests: -1 }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, guests: 21 }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, guests: 100 }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, guests: "four" }).isValid, false);
});

test("Name and email validation requirements and edge cases", () => {
  const baseForm = {
    guests: 2,
    date: getToday(),
    time: "19:30",
    zone: "dining",
    phone: "06 12 34 56 78"
  };

  // Name edge cases
  assert.equal(validateReservationForm({ ...baseForm, name: "" }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, name: "   " }).isValid, false);
  assert.equal(validateReservationForm({ ...baseForm, name: "A" }).isValid, false); // < 2 characters
  assert.equal(validateReservationForm({ ...baseForm, name: "Al" }).isValid, true); // Exact min length 2
  assert.equal(validateReservationForm({ ...baseForm, name: "Dr. Jean-Pierre d'Artois" }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, name: "فاطمة الزهراء" }).isValid, true); // Arabic characters

  // Optional email edge cases
  // 1. Omitted or empty email is VALID
  assert.equal(validateReservationForm({ ...baseForm, name: "Valid Name" }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, name: "Valid Name", email: "" }).isValid, true);
  assert.equal(validateReservationForm({ ...baseForm, name: "Valid Name", email: "   " }).isValid, true);

  // 2. Valid email formats
  assert.equal(
    validateReservationForm({ ...baseForm, name: "Valid Name", email: "client@example.com" }).isValid,
    true
  );
  assert.equal(
    validateReservationForm({ ...baseForm, name: "Valid Name", email: "user.name+tag@domain.co.uk" }).isValid,
    true
  );

  // 3. Malformed email formats
  const invalidEmails = ["notanemail", "test@", "@domain.com", "test@domain", "user name@domain.com"];
  for (const email of invalidEmails) {
    const res = validateReservationForm({ ...baseForm, name: "Valid Name", email });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.email, `Email '${email}' must trigger an email validation error`);
  }
});

test("Multi-lingual localized error messages (fr, en, ar)", () => {
  const invalidForm = {
    guests: 0,
    date: getPastDate(5),
    time: "03:00",
    zone: "dining",
    name: "X",
    phone: "invalid",
    email: "bad-email"
  };

  // French localized errors
  const resFr = validateReservationForm(invalidForm, "fr");
  assert.equal(resFr.errors.name, VALIDATION_MESSAGES.fr.nameRequired);
  assert.equal(resFr.errors.phone, VALIDATION_MESSAGES.fr.phoneInvalid);
  assert.equal(resFr.errors.date, VALIDATION_MESSAGES.fr.datePast);
  assert.equal(resFr.errors.time, VALIDATION_MESSAGES.fr.timeRequired);
  assert.equal(resFr.errors.email, VALIDATION_MESSAGES.fr.emailInvalid);
  assert.equal(resFr.errors.general, VALIDATION_MESSAGES.fr.guestsInvalid);

  // English localized errors
  const resEn = validateReservationForm(invalidForm, "en");
  assert.equal(resEn.errors.name, VALIDATION_MESSAGES.en.nameRequired);
  assert.equal(resEn.errors.phone, VALIDATION_MESSAGES.en.phoneInvalid);
  assert.equal(resEn.errors.date, VALIDATION_MESSAGES.en.datePast);
  assert.equal(resEn.errors.time, VALIDATION_MESSAGES.en.timeRequired);
  assert.equal(resEn.errors.email, VALIDATION_MESSAGES.en.emailInvalid);
  assert.equal(resEn.errors.general, VALIDATION_MESSAGES.en.guestsInvalid);

  // Arabic localized errors
  const resAr = validateReservationForm(invalidForm, "ar");
  assert.equal(resAr.errors.name, VALIDATION_MESSAGES.ar.nameRequired);
  assert.equal(resAr.errors.phone, VALIDATION_MESSAGES.ar.phoneInvalid);
  assert.equal(resAr.errors.date, VALIDATION_MESSAGES.ar.datePast);
  assert.equal(resAr.errors.time, VALIDATION_MESSAGES.ar.timeRequired);
  assert.equal(resAr.errors.email, VALIDATION_MESSAGES.ar.emailInvalid);
  assert.equal(resAr.errors.general, VALIDATION_MESSAGES.ar.guestsInvalid);
});

test("Google Calendar URL structure, time window calculation, and parameter encoding", () => {
  const booking = {
    guests: 6,
    date: "2026-11-15",
    time: "20:00",
    zone: "terrace",
    name: "Yassine Mansour",
    phone: "06 12 34 56 78",
    email: "yassine@example.com",
    preselectedDish: "Couscous Royal x2, Tajine Poulet x1",
    notes: "Table près du chauffage extérieur",
    locale: "fr",
    createdAt: new Date().toISOString()
  };

  const calUrl = generateGoogleCalendarUrl(booking);

  // 1. Universal Google Calendar endpoint
  assert.ok(calUrl.startsWith("https://calendar.google.com/calendar/render?action=TEMPLATE"));

  // 2. Dates parameter: start 20:00 -> end 22:00 (+2 hours)
  assert.ok(
    calUrl.includes("dates=20261115T200000/20261115T220000") ||
    calUrl.includes("dates=20261115T200000%2F20261115T220000")
  );

  // 3. Title encoding
  assert.ok(calUrl.includes("text=D%C3%AEner%20chez%20Couscous%20Babel"));

  // 4. Location encoding (Montauban address)
  assert.ok(calUrl.includes("location=Couscous%20Babel%2C%20671%20Av.%20Jean%20Moulin%2C%2082000%20Montauban"));

  // 5. Details verification (guests, zone, client, dish, notes, phone)
  assert.ok(calUrl.includes("details="));
  assert.ok(calUrl.includes(encodeURIComponent("6 personne(s)")));
  assert.ok(calUrl.includes(encodeURIComponent("terrace")));
  assert.ok(calUrl.includes(encodeURIComponent("Yassine Mansour")));
  assert.ok(calUrl.includes(encodeURIComponent("Couscous Royal x2, Tajine Poulet x1")));
  assert.ok(calUrl.includes(encodeURIComponent("Table près du chauffage extérieur")));
  assert.ok(calUrl.includes(encodeURIComponent("01 42 08 20 20")));
});

test("Google Calendar URL calculation at latest service slot (21:30)", () => {
  const bookingLate = {
    guests: 2,
    date: "2026-12-25",
    time: "21:30",
    zone: "private",
    name: "Karima",
    phone: "0612345678",
    locale: "fr",
    createdAt: new Date().toISOString()
  };

  const calUrl = generateGoogleCalendarUrl(bookingLate);
  // 21:30 + 2h = 23:30 (Math.min caps at 23)
  assert.ok(
    calUrl.includes("dates=20261225T213000/20261225T233000") ||
    calUrl.includes("dates=20261225T213000%2F20261225T233000")
  );
});
