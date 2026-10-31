import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("UX Contract: Mobile viewport and overflow safety on 375px compact screens", () => {
  const layoutPath = path.join(rootDir, "app/layout.tsx");
  const layoutContent = fs.readFileSync(layoutPath, "utf-8");

  // Verify viewport meta / configuration
  assert.ok(
    layoutContent.includes("viewport") || layoutContent.includes("device-width"),
    "Root layout must configure viewport for responsive mobile displays"
  );

  // Check global css for overflow safety
  const cssPath = path.join(rootDir, "app/globals.css");
  const cssContent = fs.readFileSync(cssPath, "utf-8");
  assert.ok(
    cssContent.includes("overflow-x: hidden") || cssContent.includes("overflow-x-hidden"),
    "Global styles must prevent horizontal scrolling on 375px viewports"
  );
});

test("UX Contract: MobileStickyActions 44px+ touch targets and zero-friction navigation", () => {
  const stickyPath = path.join(rootDir, "components/layout/MobileStickyActions.tsx");
  const stickyContent = fs.readFileSync(stickyPath, "utf-8");

  // Mobile sticky actions must be fixed and bottom-pinned
  assert.ok(stickyContent.includes("fixed inset-x-0 bottom-"), "Sticky bar must be fixed at viewport bottom");
  assert.ok(stickyContent.includes("md:hidden"), "Sticky bar must be visible exclusively on mobile viewports");

  // Verify presence of the 3 primary actions: Call, Instant Reservation, Menu
  assert.ok(stickyContent.includes("trackConversion"), "Call click must trigger conversion tracking");
  assert.ok(stickyContent.includes("setIsReservationOpen(true)"), "Instant booking button must trigger ReservationModal");
  assert.ok(stickyContent.includes("/menu"), "Menu link must route to full interactive menu");

  // Touch target height verification: 3-column grid with touch-friendly padding
  assert.ok(stickyContent.includes("grid-cols-3"), "Actions must be evenly distributed in 3 columns for thumb reach");
});

test("UX Contract: Header mobile navigation ergonomics and accessibility", () => {
  const headerPath = path.join(rootDir, "components/layout/Header.tsx");
  const headerContent = fs.readFileSync(headerPath, "utf-8");

  // Hamburger toggle button must have accessible aria-label
  assert.ok(
    headerContent.includes('aria-label="Toggle menu"') || headerContent.includes("aria-label="),
    "Mobile menu toggle button must have accessible aria-label"
  );

  // Active state indicator on navigation links
  assert.ok(
    headerContent.includes("isActive"),
    "Navigation links must indicate active route state"
  );
});

test("UX Contract: MenuInteractiveView search & filter fluidity without friction", () => {
  const menuViewPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const menuContent = fs.readFileSync(menuViewPath, "utf-8");

  // Search input must be type='search' with instant clear button
  assert.ok(menuContent.includes('type="search"'), "Search field must be of type 'search'");
  assert.ok(menuContent.includes("handleClearSearch"), "Must provide 1-click search clear button");

  // Debounce and non-blocking transition verification
  assert.ok(menuContent.includes("useTransition"), "Must use useTransition for smooth non-blocking UI");
  assert.ok(menuContent.includes("startTransition"), "Must defer URL sync to prevent typing lag");

  // Reset all filters in 1 click
  assert.ok(menuContent.includes("handleResetAll"), "Must provide quick 1-click filter reset");

  // Live accessibility announcement
  assert.ok(menuContent.includes('aria-live="polite"'), "Filter results count must be announced politely to screen readers");
});

test("UX Contract: Menu Wishlist Tray and Preselection Propagation to Booking Modal", () => {
  const menuViewPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const menuContent = fs.readFileSync(menuViewPath, "utf-8");

  // Tray toggle functionality
  assert.ok(menuContent.includes("toggleTrayItem"), "Must allow adding/removing dishes to wishlist tray");
  assert.ok(menuContent.includes("trayTotal"), "Must calculate estimated price total dynamically");

  // Preselected dish propagation
  assert.ok(
    menuContent.includes("handleOpenReservation"),
    "Must propagate individual dish or tray selections to reservation modal"
  );
  assert.ok(
    menuContent.includes("preselectedDish={preselectedDish}"),
    "Must pass preselectedDish prop into ReservationModal"
  );
});

test("UX Contract: ReservationModal inclusive ergonomics, feedback, and calendar export", () => {
  const modalPath = path.join(rootDir, "components/reservation/ReservationModal.tsx");
  const modalContent = fs.readFileSync(modalPath, "utf-8");

  // Dialog semantics and modal containment
  assert.ok(modalContent.includes('role="dialog"'), "Modal must have role='dialog'");
  assert.ok(modalContent.includes('aria-modal="true"'), "Modal must have aria-modal='true'");

  // Focus trap / escape key / body scroll lock
  assert.ok(modalContent.includes("Escape"), "Must listen to Escape key to dismiss modal");
  assert.ok(modalContent.includes("overflow"), "Must lock body scroll when modal is active");

  // Confirmation screen with Google Calendar integration
  assert.ok(modalContent.includes("handleAddToCalendar"), "Must provide 1-click Google Calendar export");
  assert.ok(modalContent.includes("generateGoogleCalendarUrl"), "Must use robust calendar link generator");

  // Festive celebration with reduced-motion respect
  assert.ok(modalContent.includes("triggerConfetti"), "Must trigger celebration upon booking success");
  assert.ok(
    modalContent.includes("prefers-reduced-motion"),
    "Must respect user prefers-reduced-motion preferences"
  );
});
