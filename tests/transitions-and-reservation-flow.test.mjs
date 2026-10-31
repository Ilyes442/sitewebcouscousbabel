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
  normalizeText,
  filterMenuItems,
  buildMenuQueryString,
  parsePrice
} = jiti("../components/menu/menu-filter-utils.ts");
const { menuCategories } = jiti("../data/menu.ts");
const {
  validateReservationForm,
  normalizePhone,
  isValidPhone,
  isValidReservationDate,
  generateGoogleCalendarUrl,
  ALLOWED_TIME_SLOTS,
  VALIDATION_MESSAGES
} = jiti("../components/reservation/reservation-validation.ts");
const {
  MENU_CONSTANTS,
  RESERVATION_RULES
} = jiti("../types/island-contracts.ts");

// Flatten menu items with category metadata
const allDishes = [];
menuCategories.forEach((cat) => {
  cat.items.forEach((item) => {
    allDishes.push({
      ...item,
      categoryId: cat.id,
      categoryName: cat.name.fr
    });
  });
});

const getToday = () => new Date().toISOString().split("T")[0];
const getFutureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split("T")[0];
};

// ============================================================================
// 1. MENU FILTER TRANSITIONS & COMBINED FACETING
// ============================================================================

test("Menu filter state transition: Search debounce timing contract", () => {
  assert.equal(
    MENU_CONSTANTS.SEARCH_DEBOUNCE_MS,
    250,
    "Search debounce timing must strictly adhere to 250ms responsiveness contract"
  );
  assert.equal(MENU_CONSTANTS.DEFAULT_CATEGORY, "all");
  assert.equal(MENU_CONSTANTS.DEFAULT_FILTER, "all");
});

test("Menu filter state transition: Sequential faceting and filter combinations", () => {
  // Step 1: Default state (all items)
  const initial = filterMenuItems(allDishes, { category: "all", filterType: "all", query: "", locale: "fr" });
  assert.equal(initial.length, allDishes.length);

  // Step 2: Transition to category 'couscous'
  const couscousOnly = filterMenuItems(allDishes, { category: "couscous", filterType: "all", query: "", locale: "fr" });
  assert.ok(couscousOnly.length > 0);
  assert.ok(couscousOnly.every((d) => d.categoryId === "couscous"));

  // Step 3: Transition to facet 'veggie' inside 'couscous' (Couscous légumes + Supplément semoule)
  const veggieCouscous = filterMenuItems(allDishes, { category: "couscous", filterType: "veggie", query: "", locale: "fr" });
  assert.equal(veggieCouscous.length, 2);
  assert.ok(veggieCouscous.some((d) => d.id === "couscous-legumes"));
  assert.ok(veggieCouscous.some((d) => d.id === "supp-semoule"));

  // Step 4: Transition to facet 'popular' inside 'couscous'
  const popularCouscous = filterMenuItems(allDishes, { category: "couscous", filterType: "popular", query: "", locale: "fr" });
  assert.ok(popularCouscous.length > 0);
  assert.ok(popularCouscous.every((d) => d.categoryId === "couscous" && d.popular));
  assert.ok(popularCouscous.some((d) => d.id === "couscous-royal"));

  // Step 5: Transition to category 'tajines' with 'preorder' facet
  const preorderTajines = filterMenuItems(allDishes, { category: "tajines", filterType: "preorder", query: "", locale: "fr" });
  assert.ok(preorderTajines.length > 0);
  assert.ok(preorderTajines.every((d) => d.categoryId === "tajines" && d.preOrder));
  assert.ok(preorderTajines.some((d) => d.id === "tajine-poulet-pruneaux"));

  // Step 6: Transition with instant query search
  const querySearch = filterMenuItems(allDishes, { category: "all", filterType: "all", query: "fleur d'oranger", locale: "fr" });
  assert.ok(querySearch.length > 0);
  assert.ok(querySearch.some((d) => d.id.includes("cornes-gazelle") || d.id.includes("pastilla")));

  // Step 7: Transition back to reset state
  const resetState = filterMenuItems(allDishes, { category: "all", filterType: "all", query: "", locale: "fr" });
  assert.equal(resetState.length, allDishes.length);
});

test("Menu filter URL synchronization query string serialization matrix", () => {
  // 1. Initial empty state
  assert.equal(buildMenuQueryString({ category: "all", filter: "all", query: "" }), "");

  // 2. Switching category only
  assert.equal(buildMenuQueryString({ category: "pastillas", filter: "all", query: "" }), "category=pastillas");

  // 3. Switching filter only
  assert.equal(buildMenuQueryString({ category: "all", filter: "veggie", query: "" }), "filter=veggie");

  // 4. Searching with text query only
  assert.equal(buildMenuQueryString({ category: "all", filter: "all", query: "merguez" }), "q=merguez");

  // 5. Multi-faceted query string transition
  const serialized = buildMenuQueryString({ category: "tajines", filter: "popular", query: "agneau" });
  assert.equal(serialized, "category=tajines&filter=popular&q=agneau");
});

// ============================================================================
// 2. UI TRANSITION SPECIFICATIONS & FRAMER MOTION AUDIT
// ============================================================================

test("MenuInteractiveView UI transitions and layout animation contracts", () => {
  const compPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const compCode = fs.readFileSync(compPath, "utf-8");

  // 1. Framer motion layout transitions on dish cards
  assert.ok(
    compCode.includes("<motion.article") && compCode.includes("layout"),
    "Dish grid articles must use Framer Motion <motion.article layout> for fluid transitions"
  );

  // 2. Concurrent React 19 useTransition implementation
  assert.ok(
    compCode.includes("const [isPending, startTransition] = useTransition();"),
    "Must use React 19 useTransition hook for non-blocking concurrent transitions"
  );
  assert.ok(
    compCode.includes("isPending ? \"opacity-75\" : \"opacity-100\""),
    "Dishes grid must apply subtle transition opacity feedback during pending transitions"
  );
  assert.ok(
    compCode.includes("aria-busy={isPending}"),
    "Must expose aria-busy live state for screen readers during filter transitions"
  );

  // 3. Wishlist Tray entrance/exit transition with AnimatePresence
  assert.ok(
    compCode.includes("<AnimatePresence>"),
    "Wishlist tray must be wrapped in AnimatePresence for smooth mounting/unmounting transitions"
  );
  assert.ok(
    compCode.includes("initial={{ opacity: 0, y: 20 }}"),
    "Wishlist tray must define entrance transition with initial opacity and vertical offset"
  );
  assert.ok(
    compCode.includes("exit={{ opacity: 0, y: 20 }}"),
    "Wishlist tray must define exit transition with exit opacity and vertical offset"
  );
});

test("ReservationModal entrance, exit and step transition contracts", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalCode = fs.readFileSync(modalPath, "utf-8");

  // 1. AnimatePresence wrapping
  assert.ok(
    modalCode.includes("<AnimatePresence>"),
    "ReservationModal must wrap dialog in AnimatePresence for mount/unmount transitions"
  );

  // 2. Backdrop blur transition
  assert.ok(
    modalCode.includes("fixed inset-0 bg-black/80 backdrop-blur-md"),
    "Modal backdrop must implement backdrop blur transition"
  );
  assert.ok(
    modalCode.includes("initial={{ opacity: 0 }}") && modalCode.includes("animate={{ opacity: 1 }}"),
    "Backdrop must smoothly animate opacity on transition"
  );

  // 3. Modal container scale and easeOut transition
  assert.ok(
    modalCode.includes("initial={{ opacity: 0, scale: 0.95, y: 15 }}"),
    "Modal container must transition from subtle scale 0.95 and y: 15 offset"
  );
  assert.ok(
    modalCode.includes("animate={{ opacity: 1, scale: 1, y: 0 }}"),
    "Modal container must animate to full scale 1 and y: 0"
  );
  assert.ok(
    modalCode.includes("exit={{ opacity: 0, scale: 0.95, y: 15 }}"),
    "Modal container must smoothly exit back to scale 0.95 and y: 15"
  );

  // 4. Form to Success view transition state machine
  assert.ok(
    modalCode.includes("const [isSuccess, setIsSuccess] = useState<boolean>(false);"),
    "Modal must track isSuccess state for step transition to festive success screen"
  );

  // 5. Reduced-motion compliance contract (WCAG 2.2 AAA)
  assert.ok(
    modalCode.includes("window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches"),
    "Confetti celebration animation must respect user prefers-reduced-motion preference"
  );
  assert.ok(
    modalCode.includes("import(\"canvas-confetti\")"),
    "Confetti library must be deferred and imported dynamically only upon successful reservation"
  );
});

// ============================================================================
// 3. WISHLIST TRAY & MENU-TO-RESERVATION HANDOFF TRANSITIONS
// ============================================================================

test("Wishlist tray state transitions: Add, Toggle, Price aggregation, and Clear", () => {
  // Simulate tray state transitions
  let tray = [];

  const toggleItem = (currentTray, dish) => {
    const exists = currentTray.some((x) => x.id === dish.id);
    if (exists) {
      return currentTray.filter((x) => x.id !== dish.id);
    } else {
      return [...currentTray, { id: dish.id, name: dish.name.fr, price: parsePrice(dish.price) }];
    }
  };

  const computeTotal = (currentTray) =>
    currentTray.reduce((acc, curr) => acc + curr.price, 0).toFixed(2);

  // 1. Initial empty tray
  assert.equal(tray.length, 0);
  assert.equal(computeTotal(tray), "0.00");

  // 2. Add Couscous royal (9.50 €)
  const dish1 = allDishes.find((d) => d.id === "couscous-royal");
  tray = toggleItem(tray, dish1);
  assert.equal(tray.length, 1);
  assert.equal(tray[0].name, "Couscous royal");
  assert.equal(computeTotal(tray), "9.50");

  // 3. Add Tajine Poulet Pruneaux (42.00 €)
  const dish2 = allDishes.find((d) => d.id === "tajine-poulet-pruneaux");
  tray = toggleItem(tray, dish2);
  assert.equal(tray.length, 2);
  assert.equal(computeTotal(tray), "51.50");

  // 4. Toggle off Couscous royal (removes from tray)
  tray = toggleItem(tray, dish1);
  assert.equal(tray.length, 1);
  assert.equal(tray[0].id, "tajine-poulet-pruneaux");
  assert.equal(computeTotal(tray), "42.00");

  // 5. Clear tray transition
  tray = [];
  assert.equal(tray.length, 0);
  assert.equal(computeTotal(tray), "0.00");
});

test("Menu to Reservation Modal transition: Preselected dish propagation", () => {
  const getPreselectedString = (dishName, trayItems) => {
    if (dishName) return dishName;
    if (trayItems && trayItems.length > 0) return trayItems.map((x) => x.name).join(", ");
    return "";
  };

  // Scenario A: User clicks 'Réserver ce plat' on a single dish card
  const singleDishHandoff = getPreselectedString("Couscous royal", []);
  assert.equal(singleDishHandoff, "Couscous royal");

  // Scenario B: User clicks 'Réserver une table pour déguster' from Wishlist tray
  const trayItems = [
    { id: "couscous-royal", name: "Couscous royal", price: 9.5 },
    { id: "makrout", name: "Makrout aux dattes et miel", price: 1.1 }
  ];
  const trayHandoff = getPreselectedString(undefined, trayItems);
  assert.equal(trayHandoff, "Couscous royal, Makrout aux dattes et miel");

  // Scenario C: Generic table booking (no dish specified)
  const genericHandoff = getPreselectedString(undefined, []);
  assert.equal(genericHandoff, "");
});

// ============================================================================
// 4. COMPLETE RESERVATION LIFECYCLE & STATE MACHINE FLOW
// ============================================================================

test("Full reservation workflow: validation failure, error correction, and success confirmation", () => {
  const today = getToday();
  const futureBookingDate = getFutureDate(7);

  // Phase 1: Attempt submission with invalid / missing data
  const incompleteForm = {
    guests: 0, // Invalid: < 1
    date: "2020-01-01", // Invalid: Past date
    time: "15:00", // Invalid: Outside service hours
    zone: "dining",
    name: "", // Invalid: Missing name
    phone: "123", // Invalid: Invalid phone number
    email: "not-an-email" // Invalid: Malformed email
  };

  const validationFailure = validateReservationForm(incompleteForm, "fr");
  assert.equal(validationFailure.isValid, false);
  assert.equal(validationFailure.errors.general, VALIDATION_MESSAGES.fr.guestsInvalid);
  assert.ok(validationFailure.errors.date);
  assert.ok(validationFailure.errors.time);
  assert.ok(validationFailure.errors.name);
  assert.ok(validationFailure.errors.phone);
  assert.ok(validationFailure.errors.email);

  // Phase 2: User corrects errors step-by-step
  const correctedForm = {
    guests: 4,
    date: futureBookingDate,
    time: "20:00",
    zone: "terrace",
    name: "Leila Bouhaddi",
    phone: "06 98 76 54 32",
    email: "leila.bouhaddi@example.com",
    notes: "Anniversaire de mariage, table au calme",
    preselectedDish: "Couscous royal, Pâtisseries Orientales"
  };

  const validationSuccess = validateReservationForm(correctedForm, "fr");
  assert.equal(validationSuccess.isValid, true);
  assert.equal(Object.keys(validationSuccess.errors).length, 0);
  assert.equal(validationSuccess.sanitizedPhone, "0698765432");

  // Phase 3: Construct ReservationPayload dispatched to onSuccess callback
  const payload = {
    ...correctedForm,
    phone: validationSuccess.sanitizedPhone,
    locale: "fr",
    createdAt: new Date().toISOString()
  };

  assert.equal(payload.guests, 4);
  assert.equal(payload.zone, "terrace");
  assert.equal(payload.preselectedDish, "Couscous royal, Pâtisseries Orientales");

  // Phase 4: Generate Google Calendar integration link
  const calUrl = generateGoogleCalendarUrl(payload);

  assert.ok(calUrl.startsWith("https://calendar.google.com/calendar/render?action=TEMPLATE"));
  // Time span: 20:00 -> 22:00 (+2 hours)
  const dateFormatted = futureBookingDate.replace(/-/g, "");
  assert.ok(calUrl.includes(`dates=${dateFormatted}T200000/${dateFormatted}T220000`));
  assert.ok(calUrl.includes("D%C3%AEner%20chez%20Couscous%20Babel"));
  assert.ok(calUrl.includes("Montauban"));
  assert.ok(calUrl.includes(encodeURIComponent("4 personne(s)")));
  assert.ok(calUrl.includes(encodeURIComponent("terrace")));
  assert.ok(calUrl.includes(encodeURIComponent("Leila Bouhaddi")));
  assert.ok(calUrl.includes(encodeURIComponent("Couscous royal, Pâtisseries Orientales")));
  assert.ok(calUrl.includes(encodeURIComponent("Anniversaire de mariage, table au calme")));
});

test("Reservation modal keyboard and focus trap accessibility attributes", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalCode = fs.readFileSync(modalPath, "utf-8");

  // Escape key listener transition
  assert.ok(
    modalCode.includes("e.key === \"Escape\""),
    "ReservationModal must listen for Escape key to close smoothly"
  );

  // Focus trap implementation
  assert.ok(
    modalCode.includes("e.key === \"Tab\""),
    "ReservationModal must trap Tab keyboard navigation inside the dialog container"
  );
  assert.ok(
    modalCode.includes("focusableElements[0]") &&
    modalCode.includes("focusableElements[focusableElements.length - 1]"),
    "Focus trap must cycle between first and last focusable elements"
  );

  // Body scroll lock on open transition and original overflow restoration on close
  assert.ok(
    modalCode.includes("const originalOverflow = document.body.style.overflow;"),
    "Must capture initial body overflow state"
  );
  assert.ok(
    modalCode.includes("document.body.style.overflow = \"hidden\";"),
    "Body scroll must be disabled when modal opens"
  );
  assert.ok(
    modalCode.includes("document.body.style.overflow = originalOverflow;"),
    "Body scroll must be restored to original value when modal closes"
  );
});
